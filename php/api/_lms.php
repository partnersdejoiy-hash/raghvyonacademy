<?php
// Online learning: courses and test series, sold through DEJOIY Pay payment links or given free.
// Settings: DEJOIY_KEY_ID, DEJOIY_KEY_SECRET, DEJOIY_WEBHOOK_SECRET (webhook /api/lms/dejoiy-webhook).
declare(strict_types=1);

function is_manager(?array $u): bool { return $u !== null && in_array('lms.manage', effective_perms($u), true); }
function lms_manager(): array { $u = require_user(); if (!is_manager($u)) throw new HttpError(403, 'Only the academy can do this.'); return $u; }
function owns(int $uid, int $cid): bool { return (bool) q1('SELECT 1 AS x FROM lms_access WHERE user_id=? AND course_id=? AND (expires_at IS NULL OR expires_at >= CURDATE())', [$uid, $cid]); }
function grant_access(int $uid, array $c, string $source): void {
  q('INSERT INTO lms_access (user_id,course_id,source,expires_at) VALUES (?,?,?, IF(?>0, CURDATE() + INTERVAL ? DAY, NULL))
     ON DUPLICATE KEY UPDATE source=VALUES(source), expires_at=VALUES(expires_at)', [$uid, $c['id'], $source, (int) $c['validity_days'], (int) $c['validity_days']]);
}
function can_open(array $u, array $item): bool { return (bool) $item['free_preview'] || owns($u['id'], (int) $item['course_id']) || is_manager($u); }
function load_item(int $id): array { $i = q1('SELECT * FROM lms_items WHERE id=?', [$id]); if (!$i) throw new HttpError(404, 'Lesson not found'); return $i; }

function dejoiy(string $path, string $method = 'GET', $body = null, ?string $idem = null): array {
  $id = cfg('DEJOIY_KEY_ID'); $secret = cfg('DEJOIY_KEY_SECRET');
  if (!$id || !$secret) throw new HttpError(503, 'Online payment is not switched on yet. Please contact the academy on WhatsApp to buy this course.');
  $h = ['Authorization' => 'Basic ' . base64_encode("$id:$secret")];
  if ($idem) $h['Idempotency-Key'] = $idem;
  [$status, $data] = http_json($method, rtrim(cfg('DEJOIY_API_BASE', 'https://pay.dejoiy.com/api/v1'), '/') . "/$path", $h, $body);
  if ($status < 200 || $status >= 300) {
    error_log('dejoiy ' . explode('?', $path)[0] . " $status " . substr(json_encode($data), 0, 300));
    throw new HttpError(502, !empty($data['error']['description']) ? 'DEJOIY Pay: ' . $data['error']['description'] : 'The payment service is not reachable right now. Please try again.');
  }
  return $data;
}
function mark_paid(int $orderId, ?string $ref): void {
  $o = q1('SELECT id,user_id,course_id,status FROM lms_orders WHERE id=?', [$orderId]);
  if (!$o || $o['status'] === 'paid') return;
  $c = q1('SELECT * FROM lms_courses WHERE id=?', [$o['course_id']]);
  q("UPDATE lms_orders SET status='paid', paid_at=NOW(), pay_ref=? WHERE id=? AND status<>'paid'", [$ref, $o['id']]);
  if ($c) grant_access((int) $o['user_id'], $c, 'paid');
}
function course_pub(array $c): array {
  return ['id' => (int) $c['id'], 'slug' => $c['slug'], 'kind' => $c['kind'], 'title' => $c['title'], 'tagline' => $c['tagline'], 'description' => $c['description'], 'grade' => $c['grade'], 'subject' => $c['subject'],
    'price_paise' => (int) $c['price_paise'], 'mrp_paise' => (int) $c['mrp_paise'], 'validity_days' => (int) $c['validity_days'], 'cover_url' => $c['cover_url']];
}
function outline(array $i): array { return ['id' => (int) $i['id'], 'kind' => $i['kind'], 'title' => $i['title'], 'duration_min' => (int) $i['duration_min'], 'free_preview' => (bool) $i['free_preview']]; }

/* catalogue (public) */
on('GET', '/lms/catalog', function () {
  $rows = q("SELECT c.*, (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id AND i.kind<>'test') AS lessons, (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id AND i.kind='test') AS tests
             FROM lms_courses c WHERE c.published=1 ORDER BY c.sort, c.id");
  json_out(array_map(fn($c) => course_pub($c) + ['lessons' => (int) $c['lessons'], 'tests' => (int) $c['tests']], $rows), 200, ['Cache-Control' => 'public, s-maxage=60']);
});

on('GET', '/lms/courses/:slug', function ($p) {
  $user = current_user();
  $mgr = is_manager($user);
  $c = q1('SELECT * FROM lms_courses WHERE slug=?', [$p['slug']]);
  if (!$c || (!$c['published'] && !$mgr)) throw new HttpError(404, 'Course not found');
  $items = q('SELECT * FROM lms_items WHERE course_id=? ORDER BY position, id', [$c['id']]);
  $owned = $user && owns($user['id'], (int) $c['id']);
  $done = $user ? array_map(fn($r) => (int) $r['item_id'], q('SELECT p.item_id FROM lms_progress p JOIN lms_items i ON i.id=p.item_id WHERE p.user_id=? AND i.course_id=?', [$user['id'], $c['id']])) : [];
  $acc = $user ? q1('SELECT expires_at FROM lms_access WHERE user_id=? AND course_id=?', [$user['id'], $c['id']]) : null;
  json_out(['course' => course_pub($c) + ['published' => (bool) $c['published']], 'items' => array_map('outline', $items), 'owned' => $owned, 'manager' => $mgr, 'done' => $done, 'expires_at' => $acc['expires_at'] ?? null]);
});

/* learner */
on('GET', '/lms/mine', function () {
  $user = require_user();
  $rows = q('SELECT c.*, a.expires_at, (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id) AS total,
              (SELECT COUNT(*) FROM lms_progress p JOIN lms_items i ON i.id=p.item_id WHERE i.course_id=c.id AND p.user_id=a.user_id) AS done
             FROM lms_access a JOIN lms_courses c ON c.id=a.course_id WHERE a.user_id=? AND (a.expires_at IS NULL OR a.expires_at >= CURDATE()) ORDER BY a.created_at DESC', [$user['id']]);
  json_out(array_map(fn($c) => course_pub($c) + ['total' => (int) $c['total'], 'done' => (int) $c['done'], 'expires_at' => $c['expires_at']], $rows));
});

on('GET', '/lms/items/:id', function ($p) {
  $user = require_user();
  $item = load_item((int) $p['id']);
  if (!can_open($user, $item)) throw new HttpError(403, 'Buy this course to open this lesson.');
  $out = outline($item) + ['course_id' => (int) $item['course_id'], 'video_url' => $item['video_url'], 'body' => $item['body']];
  if ($item['kind'] === 'test') {
    $out['questions'] = (int) q1('SELECT COUNT(*) AS n FROM lms_questions WHERE item_id=?', [$item['id']])['n'];
    $out['attempts'] = q('SELECT id,score,total,started_at,submitted_at FROM lms_attempts WHERE user_id=? AND item_id=? AND submitted_at IS NOT NULL ORDER BY id DESC LIMIT 10', [$user['id'], $item['id']]);
  }
  json_out($out);
});

on('POST', '/lms/items/:id/done', function ($p) {
  $user = require_user();
  $item = load_item((int) $p['id']);
  if (!can_open($user, $item)) throw new HttpError(403, 'Buy this course to open this lesson.');
  q('INSERT IGNORE INTO lms_progress (user_id,item_id) VALUES (?,?)', [$user['id'], $item['id']]);
  json_out(['ok' => true]);
});

/* tests: start hands out questions without answers; submit grades on the server */
on('POST', '/lms/tests/:id/start', function ($p) {
  $user = require_user();
  $item = load_item((int) $p['id']);
  if ($item['kind'] !== 'test') throw new HttpError(400, 'This is not a test.');
  if (!can_open($user, $item)) throw new HttpError(403, 'Buy this course to take this test.');
  $qs = q('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [$item['id']]);
  if (!$qs) throw new HttpError(400, 'This test has no questions yet.');
  $att = q('INSERT INTO lms_attempts (user_id,item_id,total) VALUES (?,?,?)', [$user['id'], $item['id'], count($qs)]);
  json_out(['attempt' => $att[0]['id'], 'duration_min' => (int) $item['duration_min'], 'questions' => array_map(fn($x) => ['id' => (int) $x['id'], 'prompt' => $x['prompt'], 'options' => json_decode($x['options'], true)], $qs)]);
});

function attempt_load(int $id, array $user): array {
  $a = q1('SELECT * FROM lms_attempts WHERE id=?', [$id]);
  if (!$a || ((int) $a['user_id'] !== $user['id'] && !is_manager($user))) throw new HttpError(404, 'Attempt not found');
  $qs = q('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [$a['item_id']]);
  return [$a, $qs, $a['answers'] ? (json_decode($a['answers'], true) ?: []) : []];
}
function review(int $id, array $user): never {
  [$a, $qs, $mine] = attempt_load($id, $user);
  if (!$a['submitted_at']) throw new HttpError(400, 'This attempt is still running.');
  json_out(['id' => (int) $a['id'], 'item_id' => (int) $a['item_id'], 'score' => $a['score'] === null ? null : (int) $a['score'], 'total' => (int) $a['total'], 'started_at' => $a['started_at'], 'submitted_at' => $a['submitted_at'],
    'questions' => array_map(fn($x) => ['id' => (int) $x['id'], 'prompt' => $x['prompt'], 'options' => json_decode($x['options'], true), 'answer' => (int) $x['answer'], 'chosen' => $mine[$x['id']] ?? null, 'explanation' => $x['explanation']], $qs)]);
}
on('POST', '/lms/attempts/:id/submit', function ($p) {
  $user = require_user();
  $answers = body()['answers'] ?? null;
  if (!is_array($answers)) throw new HttpError(400, 'Please check the form');
  foreach ($answers as $v) if (!is_int($v) || $v < 0 || $v > 9) throw new HttpError(400, 'Please check the form');
  [$a, $qs] = attempt_load((int) $p['id'], $user);
  if ((int) $a['user_id'] !== $user['id']) throw new HttpError(403, 'Not your attempt.');
  if (!$a['submitted_at']) {
    $score = count(array_filter($qs, fn($x) => ($answers[$x['id']] ?? null) === (int) $x['answer']));
    q('UPDATE lms_attempts SET answers=?, score=?, submitted_at=NOW() WHERE id=? AND submitted_at IS NULL', [json_encode((object) $answers), $score, $a['id']]);
    q('INSERT IGNORE INTO lms_progress (user_id,item_id) VALUES (?,?)', [$user['id'], $a['item_id']]);
  }
  review((int) $a['id'], $user);
});
on('GET', '/lms/attempts/:id', fn($p) => review((int) $p['id'], require_user()));

/* checkout */
on('POST', '/lms/checkout', function () {
  $user = require_user();
  $cid = int_field(body(), 'course_id', 1, PHP_INT_MAX);
  $c = q1('SELECT * FROM lms_courses WHERE id=? AND published=1', [$cid]);
  if (!$c) throw new HttpError(404, 'Course not found');
  if (owns($user['id'], (int) $c['id'])) json_out(['owned' => true]);
  if ((int) $c['price_paise'] <= 0) { grant_access($user['id'], $c, 'free'); json_out(['owned' => true]); }
  // Reuse an unpaid order from the last day so a double click does not make two links.
  $o = q1("SELECT id,pay_link_url FROM lms_orders WHERE user_id=? AND course_id=? AND status='created' AND amount_paise=? AND created_at > NOW() - INTERVAL 1 DAY ORDER BY id DESC LIMIT 1", [$user['id'], $c['id'], $c['price_paise']]);
  if ($o && $o['pay_link_url']) json_out(['url' => $o['pay_link_url'], 'order' => (int) $o['id']]);
  $oid = $o ? (int) $o['id'] : q('INSERT INTO lms_orders (user_id,course_id,amount_paise) VALUES (?,?,?)', [$user['id'], $c['id'], $c['price_paise']])[0]['id'];
  $link = dejoiy('payment_links', 'POST', [
    'amount' => (int) $c['price_paise'], 'title' => mb_substr("Raghvyon Academy · {$c['title']}", 0, 100),
    'description' => ($c['kind'] === 'tests' ? 'Test series' : 'Online course') . ((int) $c['validity_days'] ? " · {$c['validity_days']} days access" : ''),
    'customer' => ['name' => $user['name'], 'email' => $user['email']], 'accept_partial' => false, 'notify' => ['email' => true, 'sms' => false],
    'notes' => ['lms_order_id' => (string) $oid, 'return_url' => origin_url() . "/portal?paid=$oid"],
  ], "rv-lms-$oid");
  $url = $link['short_url'] ?? $link['url'] ?? '';
  q('UPDATE lms_orders SET pay_link_id=?, pay_link_url=? WHERE id=?', [$link['id'], $url, $oid]);
  json_out(['url' => $url, 'order' => $oid]);
});

/** Coming back from DEJOIY Pay: ask DEJOIY whether the link is paid, then open the course. */
on('POST', '/lms/orders/:id/verify', function ($p) {
  $user = require_user();
  $o = q1('SELECT * FROM lms_orders WHERE id=?', [(int) $p['id']]);
  if (!$o || (int) $o['user_id'] !== $user['id']) throw new HttpError(404, 'Order not found');
  $c = q1('SELECT slug,title FROM lms_courses WHERE id=?', [$o['course_id']]);
  if ($o['status'] !== 'paid' && $o['pay_link_id']) {
    $link = dejoiy('payment_links/' . rawurlencode($o['pay_link_id']));
    if (($link['status'] ?? '') === 'paid' || (int) ($link['amount_paid'] ?? 0) >= (int) $o['amount_paise']) mark_paid((int) $o['id'], $link['payments'][0]['id'] ?? null);
  }
  $now = q1('SELECT status FROM lms_orders WHERE id=?', [$o['id']]);
  json_out(['paid' => $now['status'] === 'paid', 'slug' => $c['slug'] ?? null, 'title' => $c['title'] ?? null]);
});

on('POST', '/lms/dejoiy-webhook', function () {
  $secret = cfg('DEJOIY_WEBHOOK_SECRET');
  if (!$secret) json_out(['ok' => false, 'reason' => 'not configured'], 503);
  $raw = (string) file_get_contents('php://input');
  if (!hash_equals(hash_hmac('sha256', $raw, $secret), (string) ($_SERVER['HTTP_X_DEJOIY_SIGNATURE'] ?? ''))) json_out(['ok' => false], 401);
  $ev = json_decode($raw, true) ?: [];
  if (in_array($ev['event'] ?? '', ['payment.captured', 'payment_link.paid', 'order.paid'], true)) {
    $p = $ev['payload'] ?? [];
    $linkId = $p['payment_link_id'] ?? $p['link_id'] ?? (($ev['entity'] ?? '') === 'payment_link' ? ($p['id'] ?? null) : null);
    $o = !empty($p['notes']['lms_order_id']) ? q1('SELECT id,amount_paise FROM lms_orders WHERE id=?', [(int) $p['notes']['lms_order_id']])
      : ($linkId ? q1('SELECT id,amount_paise FROM lms_orders WHERE pay_link_id=?', [$linkId]) : null);
    // Only a full payment opens the course (amounts are in paise).
    if ($o && !(isset($p['amount']) && (int) $p['amount'] < (int) $o['amount_paise'])) mark_paid((int) $o['id'], (!empty($p['id']) && $p['id'] !== $linkId) ? $p['id'] : ($ev['id'] ?? null));
  }
  json_out(['ok' => true]);
});

/* ---------------- academy: course builder ---------------- */
on('GET', '/lms/admin', function () {
  lms_manager();
  $courses = q('SELECT * FROM lms_courses ORDER BY sort, id');
  $items = q('SELECT i.*, (SELECT COUNT(*) FROM lms_questions x WHERE x.item_id=i.id) AS questions FROM lms_items i ORDER BY course_id, position, id');
  $orders = q('SELECT o.id,o.amount_paise,o.status,o.created_at,o.paid_at,o.pay_ref,u.name,u.email,c.title FROM lms_orders o JOIN users u ON u.id=o.user_id JOIN lms_courses c ON c.id=o.course_id ORDER BY o.id DESC LIMIT 200');
  $n = []; foreach (q('SELECT course_id, COUNT(*) AS n FROM lms_access GROUP BY course_id') as $s) $n[$s['course_id']] = (int) $s['n'];
  json_out(['courses' => array_map(fn($c) => array_merge($c, ['published' => (bool) $c['published'], 'learners' => $n[$c['id']] ?? 0,
    'items' => array_values(array_map(fn($i) => array_merge($i, ['free_preview' => (bool) $i['free_preview'], 'questions' => (int) $i['questions']]), array_filter($items, fn($i) => (int) $i['course_id'] === (int) $c['id'])))]), $courses), 'orders' => $orders]);
});

function url_or_empty(array $b, string $k, string $msg): string {
  $v = trim((string) ($b[$k] ?? ''));
  if ($v !== '' && (!filter_var($v, FILTER_VALIDATE_URL) || strlen($v) > 500)) throw new HttpError(400, $msg);
  return $v;
}
function money_field(array $b, string $k): float {
  $v = $b[$k] ?? null;
  if (!is_numeric($v) || $v < 0 || $v > 500000) throw new HttpError(400, 'Please check the form');
  return (float) $v;
}
on('POST', '/lms/admin/courses', function () {
  lms_manager();
  $b = body();
  $slug = (string) ($b['slug'] ?? '');
  if ($slug !== '' && (!preg_match('/^[a-z0-9-]*$/', $slug) || strlen($slug) > 120)) throw new HttpError(400, 'Web address: small letters, numbers and dashes only');
  $kind = (string) ($b['kind'] ?? '');
  if (!in_array($kind, ['course', 'tests'], true)) throw new HttpError(400, 'Please check the form');
  $title = str_field($b, 'title', 160, 3, 'Add a title');
  $slug = $slug ?: substr(trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($title)), '-'), 0, 100);
  $vals = [$slug, $kind, $title, str_field($b, 'tagline', 240), str_field($b, 'description', 5000), str_field($b, 'grade', 40), str_field($b, 'subject', 60),
    (int) round(money_field($b, 'price') * 100), (int) round(money_field($b, 'mrp') * 100), int_field($b, 'validity_days', 0, 3650),
    url_or_empty($b, 'cover_url', 'Cover must be a full https:// link') ?: null, !empty($b['published']) ? 1 : 0, int_field($b, 'sort', 0, 9999)];
  try {
    if (!empty($b['id'])) { $id = int_field($b, 'id', 1, PHP_INT_MAX); q('UPDATE lms_courses SET slug=?,kind=?,title=?,tagline=?,description=?,grade=?,subject=?,price_paise=?,mrp_paise=?,validity_days=?,cover_url=?,published=?,sort=? WHERE id=?', array_merge($vals, [$id])); json_out(['id' => $id, 'slug' => $slug]); }
    $r = q('INSERT INTO lms_courses (slug,kind,title,tagline,description,grade,subject,price_paise,mrp_paise,validity_days,cover_url,published,sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', $vals);
    json_out(['id' => $r[0]['id'], 'slug' => $slug]);
  } catch (PDOException $e) {
    if (($e->errorInfo[1] ?? 0) === 1062) throw new HttpError(409, 'Another course already uses this web address. Change the title or address.');
    throw $e;
  }
});

on('DELETE', '/lms/admin/courses/:id', function ($p) {
  lms_manager();
  if ((int) q1("SELECT COUNT(*) AS n FROM lms_orders WHERE course_id=? AND status='paid'", [(int) $p['id']])['n']) throw new HttpError(409, 'Students have paid for this course, so it cannot be deleted. Hide it instead (untick "Show on site").');
  q('DELETE FROM lms_courses WHERE id=?', [(int) $p['id']]);
  json_out(['ok' => true]);
});

on('POST', '/lms/admin/items', function () {
  lms_manager();
  $b = body();
  $cid = int_field($b, 'course_id', 1, PHP_INT_MAX);
  $kind = (string) ($b['kind'] ?? '');
  if (!in_array($kind, ['video', 'note', 'test'], true)) throw new HttpError(400, 'Please check the form');
  $title = str_field($b, 'title', 200, 2, 'Add a title');
  $video = url_or_empty($b, 'video_url', 'Video must be a full https:// link');
  $text = $b['body'] ?? '';
  if (!is_string($text) || strlen($text) > 200000) throw new HttpError(400, 'Please check the form');
  $dur = int_field($b, 'duration_min', 0, 600);
  $free = !empty($b['free_preview']) ? 1 : 0;
  if ($kind === 'video' && $video === '') throw new HttpError(400, 'Paste the video link (YouTube, Vimeo or an .mp4 link).');
  if ($kind === 'test' && !$dur) throw new HttpError(400, 'Set how many minutes the test lasts.');
  if (!empty($b['id'])) q('UPDATE lms_items SET kind=?,title=?,video_url=?,body=?,duration_min=?,free_preview=? WHERE id=? AND course_id=?', [$kind, $title, $video ?: null, $text, $dur, $free, (int) $b['id'], $cid]);
  else q('INSERT INTO lms_items (course_id,position,kind,title,video_url,body,duration_min,free_preview) SELECT ?, COALESCE(MAX(position),0)+1, ?,?,?,?,?,? FROM lms_items WHERE course_id=?', [$cid, $kind, $title, $video ?: null, $text, $dur, $free, $cid]);
  json_out(['ok' => true]);
});

on('POST', '/lms/admin/items/:id/move', function ($p) {
  lms_manager();
  $dir = (body()['dir'] ?? 1) === -1 ? -1 : 1;
  $item = load_item((int) $p['id']);
  $list = array_map(fn($r) => (int) $r['id'], q('SELECT id FROM lms_items WHERE course_id=? ORDER BY position, id', [$item['course_id']]));
  $at = array_search((int) $item['id'], $list, true); $to = $at + $dir;
  if ($to >= 0 && $to < count($list)) [$list[$at], $list[$to]] = [$list[$to], $list[$at]];
  foreach ($list as $pos => $id) q('UPDATE lms_items SET position=? WHERE id=?', [$pos + 1, $id]);
  json_out(['ok' => true]);
});

on('DELETE', '/lms/admin/items/:id', function ($p) { lms_manager(); q('DELETE FROM lms_items WHERE id=?', [(int) $p['id']]); json_out(['ok' => true]); });

on('GET', '/lms/admin/items/:id/questions', function ($p) {
  lms_manager();
  json_out(array_map(fn($x) => ['prompt' => $x['prompt'], 'options' => json_decode($x['options'], true), 'answer' => (int) $x['answer'], 'explanation' => $x['explanation'] ?? ''], q('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [(int) $p['id']])));
});

/** Saves the whole question list of a test at once (order = position). */
on('POST', '/lms/admin/items/:id/questions', function ($p) {
  lms_manager();
  $list = body()['questions'] ?? null;
  if (!is_array($list) || count($list) > 300) throw new HttpError(400, 'Please check the form');
  $clean = [];
  foreach (array_values($list) as $n => $x) {
    $prompt = trim((string) ($x['prompt'] ?? ''));
    if (mb_strlen($prompt) < 2 || mb_strlen($prompt) > 4000) throw new HttpError(400, 'Every question needs its text');
    $opts = is_array($x['options'] ?? null) ? array_map(fn($o) => trim((string) $o), array_values($x['options'])) : [];
    if (count($opts) < 2) throw new HttpError(400, 'Each question needs at least 2 options');
    if (count($opts) > 6) throw new HttpError(400, 'Please check the form');
    foreach ($opts as $o) if ($o === '' || mb_strlen($o) > 1000) throw new HttpError(400, 'Fill every option or remove it');
    $ans = $x['answer'] ?? null;
    if (!is_int($ans) || $ans < 0) throw new HttpError(400, 'Please check the form');
    if ($ans >= count($opts)) throw new HttpError(400, 'Question ' . ($n + 1) . ': pick the correct option.');
    $clean[] = [$prompt, $opts, $ans, mb_substr(trim((string) ($x['explanation'] ?? '')), 0, 4000)];
  }
  $item = load_item((int) $p['id']);
  if ($item['kind'] !== 'test') throw new HttpError(400, 'Questions go on a test.');
  q('DELETE FROM lms_questions WHERE item_id=?', [$item['id']]);
  foreach ($clean as $n => [$prompt, $opts, $ans, $exp]) q('INSERT INTO lms_questions (item_id,position,prompt,options,answer,explanation) VALUES (?,?,?,?,?,?)', [$item['id'], $n + 1, $prompt, json_encode($opts, JSON_UNESCAPED_UNICODE), $ans, $exp ?: null]);
  json_out(['ok' => true, 'saved' => count($clean)]);
});

on('POST', '/lms/admin/grant', function () {
  lms_manager();
  $b = body();
  $email = email_field($b);
  $cid = int_field($b, 'course_id', 1, PHP_INT_MAX);
  $u = q1('SELECT id FROM users WHERE email=?', [$email]);
  if (!$u) throw new HttpError(404, 'No account with this email. Ask the student to create one at /portal first.');
  $c = q1('SELECT * FROM lms_courses WHERE id=?', [$cid]);
  if (!$c) throw new HttpError(404, 'Course not found');
  if (!empty($b['revoke'])) q('DELETE FROM lms_access WHERE user_id=? AND course_id=?', [$u['id'], $c['id']]);
  else grant_access((int) $u['id'], $c, 'granted');
  json_out(['ok' => true]);
});
