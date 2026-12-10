<?php
// Every core route of the old api/[...path].ts, same paths, same JSON.
declare(strict_types=1);

/* ---------------- public ---------------- */
on('GET', '/courses', function () {
  $rows = q('SELECT id,slug,title,subject,description,grade_level,duration,fee,highlights,syllabus FROM courses WHERE active=1 ORDER BY sort');
  foreach ($rows as &$r) { $r['highlights'] = json_decode($r['highlights'], true); $r['syllabus'] = json_decode($r['syllabus'], true); }
  json_out($rows, 200, ['Cache-Control' => 'public, s-maxage=300, stale-while-revalidate=86400']);
});

on('POST', '/demo', function () {
  $b = body();
  if (!empty($b['website'])) throw new HttpError(400, 'Please check the form');
  $parent = str_field($b, 'parent_name', 80, 2, 'Please add your name');
  $student = str_field($b, 'student_name', 80, 1, "Please add the student's name");
  $phone = str_field($b, 'phone', 20, 1, 'Please add a phone number we can call');
  if (!preg_match('/^[+\d][\d\s-]{6,18}$/', $phone)) throw new HttpError(400, 'Please add a phone number we can call');
  $email = trim((string) ($b['email'] ?? ''));
  if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 120)) throw new HttpError(400, 'That email does not look right');
  q('INSERT INTO demo_bookings (parent_name,student_name,student_grade,subject,phone,email,preferred_date,preferred_time_slot,message) VALUES (?,?,?,?,?,?,?,?,?)', [
    $parent, $student, str_field($b, 'student_grade', 40, 0, 'Please check the form', true), str_field($b, 'subject', 60, 0, 'Please check the form', true),
    $phone, $email ?: null, str_field($b, 'preferred_date', 20, 0, 'Please check the form', true), str_field($b, 'preferred_time_slot', 40, 0, 'Please check the form', true),
    str_field($b, 'message', 600, 0, 'Please check the form', true),
  ]);
  json_out(['ok' => true], 201);
});

/* ---------------- auth (Google OAuth code flow) ---------------- */
const OAUTH_COOKIE = 'rv_oauth';
function redirect_uri(): string { return origin_url() . '/api/auth/google/callback'; }

on('GET', '/auth/google/start', function () {
  $connect = in_array(qs('connect'), ['student', 'teacher'], true) ? qs('connect') : '';
  $next = preg_replace('/[^\w\/?=&#-]/', '', qs('next') ?: '/portal');
  $nonce = b64url(random_bytes(16));
  $state = "$nonce.$connect." . b64url($next);
  redirect(auth_url(redirect_uri(), "$state." . sign($state), $connect ?: null), [set_cookie(OAUTH_COOKIE, $nonce, 600)]);
});

on('GET', '/auth/google/callback', function () {
  $back = fn(string $to, ?string $msg = null) => redirect($msg ? $to . (str_contains($to, '?') ? '&' : '?') . 'error=' . rawurlencode($msg) : $to);
  if (qs('error')) $back('/portal', qs('error') === 'access_denied' ? 'Sign-in was cancelled.' : 'Google said: ' . qs('error'));
  $parts = explode('.', qs('state'));
  if (count($parts) !== 4) $back('/portal', 'Sign-in expired. Please try again.');
  [$nonce, $connect, $nextB64, $sig] = $parts;
  $state = "$nonce.$connect.$nextB64";
  if (!hash_equals(sign($state), $sig) || cookie(OAUTH_COOKIE) !== $nonce) $back('/portal', 'Sign-in expired. Please try again.');
  $next = b64url_dec($nextB64) ?: '/portal';
  $tokens = exchange_code(qs('code'), redirect_uri());
  if (empty($tokens['id_token'])) $back('/portal', 'Google did not return an identity.');
  $p = id_token_payload($tokens['id_token']);
  if (empty($p['email_verified'])) $back('/portal', 'Your Google email is not verified.');
  $email = strtolower($p['email']);
  $role = is_admin_email($email) ? 'admin' : 'student';
  q("INSERT INTO users (email,name,role,google_sub,avatar_url) VALUES (?,?,?,?,?)
     ON DUPLICATE KEY UPDATE name=VALUES(name), google_sub=VALUES(google_sub), avatar_url=VALUES(avatar_url), role=IF(VALUES(role)='admin','admin',role)",
    [$email, $p['name'] ?? explode('@', $email)[0], $role, $p['sub'], $p['picture'] ?? null]);
  $user = cast_user(q1('SELECT id,email,name,role,avatar_url,grade FROM users WHERE email=?', [$email]));
  if ($connect || !empty($tokens['refresh_token'])) store_tokens($user['id'], $tokens);
  redirect($next, [session_cookie($user['id'])]);
});

function password_field(array $b, string $k = 'password'): string {
  $v = $b[$k] ?? '';
  if (!is_string($v) || strlen($v) < 8) throw new HttpError(400, 'Use at least 8 characters');
  if (strlen($v) > 200) throw new HttpError(400, 'Please check the form');
  return $v;
}

on('POST', '/auth/register', function () {
  $b = body();
  $name = str_field($b, 'name', 80, 2, 'Please add your name');
  $email = email_field($b);
  $password = password_field($b);
  $existing = q1('SELECT id,password_hash FROM users WHERE email=?', [$email]);
  if ($existing && $existing['password_hash']) throw new HttpError(409, 'An account with this email already exists. Sign in instead.');
  $role = is_admin_email($email) ? 'admin' : 'student';
  if ($existing) q("UPDATE users SET password_hash=?, name=COALESCE(NULLIF(name,''),?) WHERE id=?", [hash_password($password), $name, $existing['id']]);
  else q('INSERT INTO users (email,name,role,password_hash) VALUES (?,?,?,?)', [$email, $name, $role, hash_password($password)]);
  $user = cast_user(q1('SELECT id,email,name,role,avatar_url,grade FROM users WHERE email=?', [$email]));
  json_out(['user' => $user], 201, ['Set-Cookie' => session_cookie($user['id'])]);
});

on('POST', '/auth/login', function () {
  $b = body();
  $email = email_field($b);
  $pw = $b['password'] ?? '';
  if (!is_string($pw) || $pw === '') throw new HttpError(400, 'Enter your password');
  $row = q1('SELECT id,email,name,role,avatar_url,grade,password_hash FROM users WHERE email=?', [$email]);
  if (!$row || !$row['password_hash']) throw new HttpError(401, $row ? 'This account signs in with Google. Use "Continue with Google".' : 'No account with this email. Create one first.');
  if (!str_starts_with($row['password_hash'], '$2')) ini_set('memory_limit', '512M'); // the one-time check of an old Node hash
  if (!check_password($pw, $row['password_hash'])) throw new HttpError(401, 'Wrong password.');
  if (needs_rehash($row['password_hash'])) q('UPDATE users SET password_hash=? WHERE id=?', [hash_password($pw), $row['id']]);
  unset($row['password_hash']);
  $user = cast_user($row);
  json_out(['user' => $user], 200, ['Set-Cookie' => session_cookie($user['id'])]);
});

on('POST', '/auth/password', function () {
  $user = require_user();
  $b = body();
  $next = password_field($b, 'next');
  $current = is_string($b['current'] ?? null) ? $b['current'] : '';
  $row = q1('SELECT password_hash FROM users WHERE id=?', [$user['id']]);
  if ($row && $row['password_hash']) {
    if (!str_starts_with($row['password_hash'], '$2')) ini_set('memory_limit', '512M');
    if (!check_password($current, $row['password_hash'])) throw new HttpError(401, 'Your current password is wrong.');
  }
  if ($current !== '' && $current === $next) throw new HttpError(400, 'Pick a password different from the temporary one.');
  q('UPDATE users SET password_hash=?, must_reset=0 WHERE id=?', [hash_password($next), $user['id']]);
  json_out(['ok' => true]);
});

on('POST', '/auth/logout', fn() => json_out(['ok' => true], 200, ['Set-Cookie' => clear_session_cookie()]));

/* ---------------- me & enrolments ---------------- */
on('GET', '/me', function () {
  $user = current_user();
  if (!$user) throw new HttpError(401, 'Not signed in');
  $scopes = granted_scopes($user['id']);
  $enrollments = q('SELECT course_id FROM enrollments WHERE student_user_id=?', [$user['id']]);
  $children = $user['role'] === 'parent'
    ? q('SELECT u.id,u.name,u.email,u.avatar_url, EXISTS(SELECT 1 FROM google_tokens t WHERE t.user_id=u.id) AS connected
         FROM parent_links l JOIN users u ON u.id=l.student_user_id WHERE l.parent_user_id=? ORDER BY u.name', [$user['id']])
    : [];
  $parents = $user['role'] === 'student'
    ? q('SELECT u.id,u.name,u.email FROM parent_links l JOIN users u ON u.id=l.parent_user_id WHERE l.student_user_id=?', [$user['id']])
    : [];
  json_out([
    'parents' => $parents,
    'user' => $user,
    'perms' => effective_perms($user),
    'superAdmin' => is_super_admin($user),
    'courseIds' => array_map(fn($e) => (int) $e['course_id'], $enrollments),
    'classroom' => ['connected' => has_classroom($scopes, role_to_scope($user['role'])), 'as' => role_to_scope($user['role'])],
    'children' => array_map(fn($c) => array_merge($c, ['connected' => (bool) $c['connected']]), $children),
  ]);
});

$enroll = function (bool $add) {
  return function () use ($add) {
    [$user] = allowed('academy.enroll');
    $cid = body()['course_id'] ?? null;
    if (!is_int($cid)) throw new HttpError(400, 'Pick a course');
    if ($add) q('INSERT IGNORE INTO enrollments (student_user_id,course_id) SELECT ?,id FROM courses WHERE id=? AND active=1', [$user['id'], $cid]);
    else q('DELETE FROM enrollments WHERE student_user_id=? AND course_id=?', [$user['id'], $cid]);
    json_out(['ok' => true]);
  };
};
on('POST', '/enroll', $enroll(true));
on('DELETE', '/enroll', $enroll(false));

/* ---------------- Classroom ---------------- */
/** Whose Classroom are we reading? Students their own; parents a linked child; teachers/admins their own. */
function classroom_subject(): array {
  [$user] = allowed('classroom.view');
  if ($user['role'] === 'parent') {
    $sid = (int) qs('student');
    if (!$sid) throw new HttpError(400, 'Choose a child first');
    if (!q1('SELECT 1 AS x FROM parent_links WHERE parent_user_id=? AND student_user_id=?', [$user['id'], $sid])) throw new HttpError(403, 'This student is not linked to you');
    return [$user, $sid, 'student'];
  }
  return [$user, $user['id'], role_to_scope($user['role'])];
}

on('GET', '/classroom/courses', function () {
  [, $sid, $as] = classroom_subject();
  $who = $as === 'teacher' ? 'teacherId=me' : 'studentId=me';
  $data = classroom($sid, "courses?$who&courseStates=ACTIVE&pageSize=50");
  json_out(array_map(fn($c) => ['id' => $c['id'], 'name' => $c['name'], 'section' => $c['section'] ?? null, 'descriptionHeading' => $c['descriptionHeading'] ?? null, 'alternateLink' => $c['alternateLink']], $data['courses'] ?? []));
});

on('GET', '/classroom/courses/:id/work', function ($p) {
  [, $sid, $as] = classroom_subject();
  $cid = rawurlencode($p['id']);
  $work = classroom($sid, "courses/$cid/courseWork?courseWorkStates=PUBLISHED&orderBy=dueDate%20desc&pageSize=50");
  $subs = classroom($sid, "courses/$cid/courseWork/-/studentSubmissions?" . ($as === 'student' ? 'userId=me&' : '') . 'pageSize=200');
  $anns = classroom($sid, "courses/$cid/announcements?announcementStates=PUBLISHED&orderBy=updateTime%20desc&pageSize=5");
  $roster = $as === 'teacher' ? classroom($sid, "courses/$cid/students?pageSize=100") : ['students' => []];
  $by = [];
  foreach ($subs['studentSubmissions'] ?? [] as $s) $by[$s['courseWorkId']][] = $s;
  $items = [];
  foreach ($work['courseWork'] ?? [] as $w) {
    $mine = $by[$w['id']] ?? [];
    $due = null;
    if (!empty($w['dueDate'])) $due = gmdate('Y-m-d\TH:i:s.000\Z', gmmktime($w['dueTime']['hours'] ?? 23, $w['dueTime']['minutes'] ?? 59, 0, $w['dueDate']['month'], $w['dueDate']['day'], $w['dueDate']['year']));
    $item = ['id' => $w['id'], 'title' => $w['title'], 'description' => $w['description'] ?? '', 'due' => $due, 'maxPoints' => $w['maxPoints'] ?? null, 'link' => $w['alternateLink'], 'type' => $w['workType']];
    if ($as === 'student') $item['submission'] = $mine ? ['state' => $mine[0]['state'], 'late' => !empty($mine[0]['late']), 'grade' => $mine[0]['assignedGrade'] ?? null, 'link' => $mine[0]['alternateLink']] : null;
    if ($as === 'teacher') $item['counts'] = ['total' => count($mine), 'turnedIn' => count(array_filter($mine, fn($s) => in_array($s['state'], ['TURNED_IN', 'RETURNED'], true))), 'graded' => count(array_filter($mine, fn($s) => isset($s['assignedGrade'])))];
    $items[] = $item;
  }
  json_out([
    'work' => $items,
    'announcements' => array_map(fn($a) => ['id' => $a['id'], 'text' => $a['text'], 'at' => $a['creationTime'], 'link' => $a['alternateLink']], $anns['announcements'] ?? []),
    'students' => array_map(fn($s) => ['id' => $s['userId'], 'name' => $s['profile']['name']['fullName'], 'email' => $s['profile']['emailAddress'] ?? '', 'photo' => $s['profile']['photoUrl'] ?? null], $roster['students'] ?? []),
  ]);
});

function teacher_user(): array { return allowed('classroom.manage')[0]; }

on('POST', '/classroom/courses', function () {
  $user = teacher_user();
  $b = body();
  $name = trim((string) ($b['name'] ?? ''));
  if ($name === '') throw new HttpError(400, 'Give the class a name');
  $c = classroom($user['id'], 'courses', 'POST', array_filter([
    'name' => mb_substr($name, 0, 120), 'section' => mb_substr(trim((string) ($b['section'] ?? '')), 0, 80) ?: null,
    'descriptionHeading' => mb_substr(trim((string) ($b['description'] ?? '')), 0, 300) ?: null, 'ownerId' => 'me', 'courseState' => 'ACTIVE',
  ], fn($v) => $v !== null));
  json_out(['id' => $c['id'], 'name' => $c['name'], 'section' => $c['section'] ?? null, 'alternateLink' => $c['alternateLink']], 201);
});

on('POST', '/classroom/courses/:id/work', function ($p) {
  $user = teacher_user();
  $b = body();
  $title = trim((string) ($b['title'] ?? ''));
  if ($title === '') throw new HttpError(400, 'Give the assignment a title');
  $w = ['title' => mb_substr($title, 0, 200), 'workType' => 'ASSIGNMENT', 'state' => 'PUBLISHED'];
  $desc = mb_substr(trim((string) ($b['description'] ?? '')), 0, 2000);
  if ($desc !== '') $w['description'] = $desc;
  if (!empty($b['due']) && is_date($b['due'])) {
    [$y, $m, $d] = array_map('intval', explode('-', $b['due']));
    [$hh, $mm] = array_map('intval', explode(':', (string) ($b['dueTime'] ?? '23:59')) + [0, 0]);
    $utc = gmmktime($hh, $mm, 0, $m, $d, $y) - 19800; // the form is filled in India time; Classroom wants UTC
    $w['dueDate'] = ['year' => (int) gmdate('Y', $utc), 'month' => (int) gmdate('n', $utc), 'day' => (int) gmdate('j', $utc)];
    $w['dueTime'] = ['hours' => (int) gmdate('G', $utc), 'minutes' => (int) gmdate('i', $utc)];
  }
  if (!empty($b['maxPoints']) && (float) $b['maxPoints'] > 0) $w['maxPoints'] = (float) $b['maxPoints'];
  $r = classroom($user['id'], 'courses/' . rawurlencode($p['id']) . '/courseWork', 'POST', $w);
  json_out(['id' => $r['id'], 'title' => $r['title'], 'link' => $r['alternateLink']], 201);
});

on('POST', '/classroom/courses/:id/invite', function ($p) {
  $user = teacher_user();
  $email = trim((string) (body()['email'] ?? ''));
  if (!preg_match('/^[^@\s]+@[^@\s]+\.[^@\s]+$/', $email)) throw new HttpError(400, "Enter the student's Google email");
  classroom($user['id'], 'invitations', 'POST', ['courseId' => $p['id'], 'userId' => strtolower($email), 'role' => 'STUDENT']);
  json_out(['ok' => true], 201);
});

on('POST', '/classroom/courses/:id/announce', function ($p) {
  $user = teacher_user();
  $t = trim((string) (body()['text'] ?? ''));
  if ($t === '') throw new HttpError(400, 'Write the announcement first');
  $a = classroom($user['id'], 'courses/' . rawurlencode($p['id']) . '/announcements', 'POST', ['text' => mb_substr($t, 0, 4000), 'state' => 'PUBLISHED']);
  json_out(['id' => $a['id'], 'link' => $a['alternateLink']], 201);
});

/* ---------------- Calendar + Meet ---------------- */
function event_out(array $e): array {
  return ['id' => $e['id'], 'title' => $e['summary'] ?? '(no title)', 'description' => $e['description'] ?? '', 'start' => $e['start']['dateTime'] ?? $e['start']['date'] ?? null,
    'end' => $e['end']['dateTime'] ?? $e['end']['date'] ?? null, 'allDay' => empty($e['start']['dateTime']), 'meet' => $e['hangoutLink'] ?? null, 'link' => $e['htmlLink'],
    'organizer' => $e['organizer']['displayName'] ?? $e['organizer']['email'] ?? '', 'attendees' => count($e['attendees'] ?? [])];
}
on('GET', '/calendar/upcoming', function () {
  [$user] = allowed('calendar.view');
  $sid = $user['id'];
  $want = (int) qs('student');
  if ($user['role'] === 'parent' && $want) {
    if (!q1('SELECT 1 AS x FROM parent_links WHERE parent_user_id=? AND student_user_id=?', [$user['id'], $want])) throw new HttpError(403, 'This student is not linked to you');
    $sid = $want;
  }
  $p = http_build_query(['timeMin' => gmdate('Y-m-d\TH:i:s\Z'), 'timeMax' => gmdate('Y-m-d\TH:i:s\Z', time() + 14 * 86400), 'singleEvents' => 'true', 'orderBy' => 'startTime', 'maxResults' => '30']);
  $data = calendar($sid, "calendars/primary/events?$p");
  json_out(array_values(array_map('event_out', array_filter($data['items'] ?? [], fn($e) => !empty($e['start']['dateTime'])))));
});

on('POST', '/calendar/class', function () {
  [$user] = allowed('calendar.manage');
  $b = body();
  $title = trim((string) ($b['title'] ?? ''));
  if ($title === '' || empty($b['date']) || empty($b['time'])) throw new HttpError(400, 'Give the class a title, a date and a time');
  [$h, $m] = array_map('intval', explode(':', (string) $b['time']) + [0, 0]);
  $mins = min(max((int) ($b['minutes'] ?? 60) ?: 60, 15), 240);
  $endTs = gmmktime($h, $m + $mins, 0, 1, 1, 2000);
  $attendees = array_slice(array_values(array_filter(array_map(fn($e) => strtolower(trim((string) $e)), is_array($b['attendees'] ?? null) ? $b['attendees'] : []), fn($e) => preg_match('/^[^@\s]+@[^@\s]+\.[^@\s]+$/', $e))), 0, 100);
  $ev = [
    'summary' => mb_substr($title, 0, 200),
    'start' => ['dateTime' => "{$b['date']}T{$b['time']}:00", 'timeZone' => 'Asia/Kolkata'],
    'end' => ['dateTime' => $b['date'] . 'T' . gmdate('H:i', $endTs) . ':00', 'timeZone' => 'Asia/Kolkata'],
    'attendees' => array_map(fn($e) => ['email' => $e], $attendees),
    'conferenceData' => ['createRequest' => ['requestId' => bin2hex(random_bytes(16)), 'conferenceSolutionKey' => ['type' => 'hangoutsMeet']]],
    'reminders' => ['useDefault' => false, 'overrides' => [['method' => 'popup', 'minutes' => 10], ['method' => 'email', 'minutes' => 60]]],
  ];
  $desc = mb_substr(trim((string) ($b['description'] ?? '')), 0, 2000);
  if ($desc !== '') $ev['description'] = $desc;
  if (!empty($b['weekly'])) $ev['recurrence'] = ['RRULE:FREQ=WEEKLY;COUNT=' . min(max((int) ($b['weeks'] ?? 12) ?: 12, 1), 52)];
  $e = calendar($user['id'], 'calendars/primary/events?conferenceDataVersion=1&sendUpdates=' . ($attendees ? 'all' : 'none'), 'POST', $ev);
  json_out(event_out($e), 201);
});

/* ---------------- attendance ---------------- */
const STATUSES_ATT = ['present', 'absent', 'late', 'leave'];
function attendance_subject(): array {
  [$user] = allowed('attendance.view');
  if ($user['role'] === 'parent') {
    $child = q1('SELECT u.id,u.email,u.name FROM parent_links l JOIN users u ON u.id=l.student_user_id WHERE l.parent_user_id=? AND l.student_user_id=?', [$user['id'], (int) qs('student')]);
    if (!$child) throw new HttpError(403, 'Choose one of your linked children');
    return $child;
  }
  return ['id' => $user['id'], 'email' => $user['email'], 'name' => $user['name']];
}

on('GET', '/attendance/me', function () {
  $s = attendance_subject();
  $month = preg_match('/^\d{4}-\d{2}$/', qs('month')) ? qs('month') : substr(today_ist(), 0, 7);
  $email = strtolower($s['email']);
  $records = q('SELECT date,status,course_name FROM attendance WHERE student_email=? AND substr(date,1,7)=? ORDER BY date', [$email, $month]);
  $leaves = q("SELECT id,start_date,end_date,reason,course_name,status FROM leaves WHERE student_user_id=? AND status IN ('approved','pending') AND start_date<=? AND end_date>=? ORDER BY start_date", [$s['id'], "$month-31", "$month-01"]);
  $total = nums([q1("SELECT COUNT(*) AS total, SUM(status='present') AS present, SUM(status='absent') AS absent, SUM(status='late') AS late, SUM(status='leave') AS `leave` FROM attendance WHERE student_email=?", [$email])], ['total', 'present', 'absent', 'late', 'leave'])[0];
  json_out(['student' => ['id' => (int) $s['id'], 'name' => $s['name']], 'month' => $month, 'records' => $records, 'leaves' => $leaves, 'overall' => $total]);
});

on('GET', '/attendance/course/:id', function ($p) {
  [$user] = allowed('attendance.mark');
  $date = is_date(qs('date')) ? qs('date') : today_ist();
  $roster = classroom($user['id'], 'courses/' . rawurlencode($p['id']) . '/students?pageSize=200');
  $students = array_map(fn($s) => ['id' => $s['userId'], 'name' => $s['profile']['name']['fullName'], 'email' => strtolower($s['profile']['emailAddress'] ?? ''), 'photo' => $s['profile']['photoUrl'] ?? null], $roster['students'] ?? []);
  $emails = array_values(array_filter(array_column($students, 'email')));
  $marks = q('SELECT student_email,status FROM attendance WHERE course_id=? AND date=?', [$p['id'], $date]);
  $onLeave = $emails ? q("SELECT u.email, l.status, l.reason FROM leaves l JOIN users u ON u.id=l.student_user_id
      WHERE l.status IN ('approved','pending') AND l.start_date<=? AND l.end_date>=? AND (l.course_id IS NULL OR l.course_id=?) AND u.email IN (" . implode(',', array_fill(0, count($emails), '?')) . ')',
      array_merge([$date, $date, $p['id']], $emails)) : [];
  $m = []; foreach ($marks as $x) $m[$x['student_email']] = $x['status'];
  $l = []; foreach ($onLeave as $x) $l[$x['email']] = ['status' => $x['status'], 'reason' => $x['reason']];
  json_out(['date' => $date, 'students' => $students, 'marks' => (object) $m, 'leaves' => (object) $l]);
});

on('PUT', '/attendance/course/:id', function ($p) {
  [$user] = allowed('attendance.mark');
  $b = body();
  if (!is_date($b['date'] ?? null)) throw new HttpError(400, 'Pick a date');
  if ($b['date'] > today_ist()) throw new HttpError(400, 'You cannot mark attendance for a future date');
  $marks = array_slice(array_values(array_filter(is_array($b['marks'] ?? null) ? $b['marks'] : [], fn($m) => is_array($m) && preg_match('/^[^@\s]+@[^@\s]+$/', (string) ($m['email'] ?? '')) && in_array($m['status'] ?? '', STATUSES_ATT, true))), 0, 300);
  if (!$marks) throw new HttpError(400, 'Mark at least one student');
  foreach (array_chunk($marks, 12) as $chunk) {
    $vals = [];
    foreach ($chunk as $m) array_push($vals, $p['id'], mb_substr((string) ($b['course_name'] ?? ''), 0, 120), strtolower($m['email']), mb_substr((string) ($m['name'] ?? ''), 0, 120), $b['date'], $m['status'], $user['id']);
    q('INSERT INTO attendance (course_id,course_name,student_email,student_name,date,status,marked_by) VALUES ' . implode(',', array_fill(0, count($chunk), '(?,?,?,?,?,?,?)')) .
      ' ON DUPLICATE KEY UPDATE status=VALUES(status), student_name=VALUES(student_name), course_name=VALUES(course_name), marked_by=VALUES(marked_by), updated_at=NOW()', $vals);
  }
  json_out(['ok' => true, 'saved' => count($marks)]);
});

on('GET', '/attendance/course/:id/summary', function ($p) {
  allowed('attendance.mark');
  $to = is_date(qs('to')) ? qs('to') : today_ist();
  $from = is_date(qs('from')) ? qs('from') : gmdate('Y-m-d', strtotime("$to UTC") - 29 * 86400);
  $rows = nums(q("SELECT student_email AS email, MAX(student_name) AS name, COUNT(*) AS total, SUM(status='present') AS present, SUM(status='absent') AS absent, SUM(status='late') AS late, SUM(status='leave') AS `leave`
     FROM attendance WHERE course_id=? AND date BETWEEN ? AND ? GROUP BY student_email ORDER BY name", [$p['id'], $from, $to]), ['total', 'present', 'absent', 'late', 'leave']);
  $days = nums(q("SELECT date, SUM(status IN ('present','late')) AS present, COUNT(*) AS total FROM attendance WHERE course_id=? AND date BETWEEN ? AND ? GROUP BY date ORDER BY date", [$p['id'], $from, $to]), ['present', 'total']);
  json_out(['from' => $from, 'to' => $to, 'students' => $rows, 'days' => $days]);
});

/* ---------------- leaves ---------------- */
const LEAVE_SELECT = 'SELECT l.id,l.student_user_id,s.name AS student_name,s.email AS student_email,l.start_date,l.end_date,l.reason,l.course_name,l.status,l.parent_note,d.name AS decided_by_name,l.decided_at,l.created_at
  FROM leaves l JOIN users s ON s.id=l.student_user_id LEFT JOIN users d ON d.id=l.decided_by';

on('GET', '/leaves', function () {
  $user = require_user();
  $perms = effective_perms($user);
  if ($user['role'] === 'parent' && in_array('leave.approve', $perms, true))
    json_out(q(LEAVE_SELECT . " WHERE l.student_user_id IN (SELECT student_user_id FROM parent_links WHERE parent_user_id=?) ORDER BY (l.status='pending') DESC, l.start_date DESC LIMIT 200", [$user['id']]));
  if (in_array('leave.view', $perms, true))
    json_out(q(LEAVE_SELECT . " WHERE l.status IN ('approved','pending') AND l.end_date>=CURDATE() - INTERVAL 30 DAY ORDER BY l.start_date LIMIT 300"));
  if (in_array('leave.apply', $perms, true)) json_out(q(LEAVE_SELECT . ' WHERE l.student_user_id=? ORDER BY l.created_at DESC LIMIT 100', [$user['id']]));
  throw new HttpError(403, 'Your role does not have access to leaves');
});

on('POST', '/leaves', function () {
  [$user] = allowed('leave.apply');
  $b = body();
  if (!is_date($b['start_date'] ?? null) || !is_date($b['end_date'] ?? null)) throw new HttpError(400, 'Pick the start and end dates');
  if ($b['end_date'] < $b['start_date']) throw new HttpError(400, 'The end date is before the start date');
  if ((strtotime($b['end_date']) - strtotime($b['start_date'])) / 86400 > 30) throw new HttpError(400, 'One request can cover at most 31 days');
  if ($b['start_date'] < gmdate('Y-m-d', strtotime(today_ist() . ' UTC') - 7 * 86400)) throw new HttpError(400, 'Leave can be applied at most 7 days after the fact');
  $reason = trim((string) ($b['reason'] ?? ''));
  if (mb_strlen($reason) < 3) throw new HttpError(400, 'Write a short reason');
  if (!q1('SELECT 1 AS x FROM parent_links WHERE student_user_id=?', [$user['id']])) throw new HttpError(409, 'Your parent is not linked to your account yet, so nobody can approve this. Ask the academy to link your parent first.');
  $cid = !empty($b['course_id']) ? (string) $b['course_id'] : null;
  $r = q('INSERT INTO leaves (student_user_id,start_date,end_date,reason,course_id,course_name) VALUES (?,?,?,?,?,?)',
    [$user['id'], $b['start_date'], $b['end_date'], mb_substr($reason, 0, 500), $cid, $cid ? mb_substr((string) ($b['course_name'] ?? ''), 0, 120) : null]);
  json_out(['id' => $r[0]['id']], 201);
});

on('PATCH', '/leaves/:id', function ($p) {
  $user = require_user();
  $id = (int) $p['id'];
  $b = body();
  $decision = (string) ($b['decision'] ?? '');
  $leave = q1('SELECT student_user_id,status FROM leaves WHERE id=?', [$id]);
  if (!$leave) throw new HttpError(404, 'Leave not found');
  if ($decision === 'cancelled') {
    if ((int) $leave['student_user_id'] !== $user['id']) throw new HttpError(403, 'Only the student can cancel this request');
    if ($leave['status'] !== 'pending') throw new HttpError(400, 'Only a pending request can be cancelled');
  } elseif ($decision === 'approved' || $decision === 'rejected') {
    allowed('leave.approve');
    if (!q1('SELECT 1 AS x FROM parent_links WHERE parent_user_id=? AND student_user_id=?', [$user['id'], $leave['student_user_id']])) throw new HttpError(403, "Only the student's linked parent can decide this leave");
    if ($leave['status'] !== 'pending') throw new HttpError(400, 'This request has already been decided');
  } else throw new HttpError(400, 'Unknown decision');
  $note = mb_substr(trim((string) ($b['note'] ?? '')), 0, 300);
  q('UPDATE leaves SET status=?, parent_note=?, decided_by=?, decided_at=NOW() WHERE id=?', [$decision, $note ?: null, $user['id'], $id]);
  json_out(['ok' => true]);
});

/* ---------------- admin ---------------- */
on('GET', '/admin', function () {
  $user = require_user();
  $perms = effective_perms($user);
  if (!in_array('desk.demos', $perms, true) && !in_array('desk.people', $perms, true)) throw new HttpError(403, 'Your role does not have desk access.');
  $demos = q('SELECT * FROM demo_bookings ORDER BY created_at DESC LIMIT 200');
  $people = q("SELECT u.id,u.name,u.email,u.role,u.avatar_url,u.created_at,
      EXISTS(SELECT 1 FROM google_tokens t WHERE t.user_id=u.id) AS connected,
      (SELECT GROUP_CONCAT(c.subject SEPARATOR ', ') FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_user_id=u.id) AS courses
    FROM users u ORDER BY u.created_at DESC LIMIT 500");
  $links = q('SELECT parent_user_id,student_user_id FROM parent_links');
  json_out(['demos' => $demos, 'people' => $people, 'links' => $links]);
});

on('PATCH', '/admin', function () {
  $b = body();
  $kind = (string) ($b['kind'] ?? ''); $id = $b['id'] ?? null; $value = (string) ($b['value'] ?? '');
  if (!is_int($id) || $value === '') throw new HttpError(400, 'Nothing to change');
  if ($kind === 'demo' && in_array($value, ['pending', 'confirmed', 'completed'], true)) {
    allowed('desk.demos');
    q('UPDATE demo_bookings SET status=? WHERE id=?', [$value, $id]);
  } elseif ($kind === 'role' && in_array($value, ROLES, true)) {
    [$me] = allowed('desk.people');
    $target = q1('SELECT email FROM users WHERE id=?', [$id]);
    if ($target && is_admin_email($target['email']) && $value !== 'admin') throw new HttpError(400, 'The super admin stays admin');
    if ($id === $me['id'] && $value !== 'admin') throw new HttpError(400, 'You cannot remove your own admin role');
    q('UPDATE users SET role=? WHERE id=?', [$value, $id]);
  } else throw new HttpError(400, 'Unknown change');
  json_out(['ok' => true]);
});

on('GET', '/admin/permissions', function () {
  require_user(['admin']);
  json_out(['catalog' => PERMISSIONS, 'roles' => all_perms()]);
});

on('PUT', '/admin/permissions', function () {
  $user = require_user();
  if (!is_super_admin($user)) throw new HttpError(403, 'Only the super admin can change permissions');
  $b = body();
  $role = (string) ($b['role'] ?? '');
  if (!in_array($role, ROLES, true) || !is_array($b['perms'] ?? null)) throw new HttpError(400, 'Pick a role and its permissions');
  $clean = array_values(array_intersect($b['perms'], perm_ids()));
  q('INSERT INTO role_permissions (role,perms,updated_at) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE perms=VALUES(perms), updated_at=NOW()', [$role, json_encode($clean)]);
  json_out(['ok' => true, 'perms' => $clean]);
});

on('POST', '/admin/link', function () {
  allowed('desk.people');
  $b = body();
  if (!is_int($b['parent_id'] ?? null) || !is_int($b['student_id'] ?? null) || $b['parent_id'] === $b['student_id']) throw new HttpError(400, 'Pick a parent and a student');
  q('INSERT IGNORE INTO parent_links (parent_user_id,student_user_id) VALUES (?,?)', [$b['parent_id'], $b['student_id']]);
  json_out(['ok' => true], 201);
});

on('DELETE', '/admin/link', function () {
  allowed('desk.people');
  $b = body();
  q('DELETE FROM parent_links WHERE parent_user_id=? AND student_user_id=?', [(int) ($b['parent_id'] ?? 0), (int) ($b['student_id'] ?? 0)]);
  json_out(['ok' => true]);
});

function temp_password(): string { return str_replace(['-', '_'], 'x', b64url(random_bytes(9))) . '9a'; }

on('POST', '/admin/accounts', function () {
  [$me] = allowed('desk.people');
  $b = body();
  $name = str_field($b, 'name', 80, 2, 'Add a name');
  $email = email_field($b);
  $role = (string) ($b['role'] ?? '');
  if (!in_array($role, ROLES, true)) throw new HttpError(400, 'Please check the form');
  $grade = str_field($b, 'grade', 40, 0, 'Please check the form', true);
  if ($role === 'admin' && !is_super_admin($me)) throw new HttpError(403, 'Only the super admin can create admins');
  if (q1('SELECT id FROM users WHERE email=?', [$email])) throw new HttpError(409, 'An account with this email already exists. Change its role under People.');
  $password = temp_password();
  q('INSERT INTO users (email,name,role,grade,password_hash,must_reset) VALUES (?,?,?,?,?,1)', [$email, $name, $role, $grade, hash_password($password)]);
  json_out(['ok' => true, 'email' => $email, 'password' => $password], 201);
});

on('POST', '/admin/accounts/:id/reset', function ($p) {
  [$me] = allowed('desk.people');
  $t = q1('SELECT id,email,role FROM users WHERE id=?', [(int) $p['id']]);
  if (!$t) throw new HttpError(404, 'No such person');
  if (($t['role'] === 'admin' || is_admin_email($t['email'])) && !is_super_admin($me)) throw new HttpError(403, 'Only the super admin can reset an admin');
  $password = temp_password();
  q('UPDATE users SET password_hash=?, must_reset=1 WHERE id=?', [hash_password($password), $t['id']]);
  json_out(['ok' => true, 'email' => $t['email'], 'password' => $password]);
});

/* ---------------- courses (desk) ---------------- */
on('GET', '/admin/courses', function () {
  allowed('desk.courses');
  $rows = q('SELECT * FROM courses ORDER BY sort,id');
  foreach ($rows as &$r) { $r['highlights'] = json_decode($r['highlights'], true); $r['syllabus'] = json_decode($r['syllabus'], true); }
  json_out($rows);
});

function lines_field(array $b, string $k): array {
  $v = $b[$k] ?? null;
  if (!is_array($v) || count($v) > 20) throw new HttpError(400, 'Please check the form');
  return array_map(function ($s) { $s = trim((string) $s); if ($s === '' || mb_strlen($s) > 200) throw new HttpError(400, 'Please check the form'); return $s; }, array_values($v));
}
on('POST', '/admin/courses', function () {
  allowed('desk.courses');
  $b = body();
  $cols = [str_field($b, 'title', 160, 3, 'Add a title'), str_field($b, 'subject', 60, 2, 'Add a subject'), str_field($b, 'description', 600, 10, 'Add a description'),
    str_field($b, 'grade_level', 60, 2), str_field($b, 'duration', 60, 1), str_field($b, 'fee', 100, 1),
    json_encode(lines_field($b, 'highlights'), JSON_UNESCAPED_UNICODE), json_encode(lines_field($b, 'syllabus'), JSON_UNESCAPED_UNICODE), !empty($b['active']) ? 1 : 0, int_field($b, 'sort', 0, 999)];
  if (!empty($b['id'])) { $cols[] = int_field($b, 'id', 1, PHP_INT_MAX); q('UPDATE courses SET title=?,subject=?,description=?,grade_level=?,duration=?,fee=?,highlights=?,syllabus=?,active=?,sort=? WHERE id=?', $cols); }
  else {
    $cols[] = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($cols[1] . '-' . bin2hex(random_bytes(2)))), '-');
    q('INSERT INTO courses (title,subject,description,grade_level,duration,fee,highlights,syllabus,active,sort,slug) VALUES (?,?,?,?,?,?,?,?,?,?,?)', $cols);
  }
  json_out(['ok' => true]);
});

/* ---------------- fees ---------------- */
const INVOICE_SQL = 'SELECT f.*, u.name AS student_name FROM fee_invoices f JOIN users u ON u.id=f.student_user_id';
/** Students see their own, parents their linked children, the desk everyone. */
function visible_students(array $user, array $perms, string $deskPerm) {
  if (in_array($deskPerm, $perms, true) || in_array($user['role'], ['teacher', 'admin'], true)) return 'all';
  if ($user['role'] === 'parent') return array_map(fn($r) => (int) $r['id'], q('SELECT student_user_id AS id FROM parent_links WHERE parent_user_id=?', [$user['id']]));
  return [$user['id']];
}
function in_list(array $ids): string { return implode(',', array_fill(0, count($ids), '?')); }

on('GET', '/fees', function () {
  [$user, $perms] = allowed('fees.view');
  $ids = visible_students($user, $perms, 'desk.fees');
  if ($ids !== 'all' && !$ids) json_out([]);
  json_out($ids === 'all'
    ? q(INVOICE_SQL . " ORDER BY f.status='due' DESC, f.due_date DESC LIMIT 500")
    : q(INVOICE_SQL . ' WHERE f.student_user_id IN (' . in_list($ids) . ") ORDER BY f.status='due' DESC, f.due_date DESC", $ids));
});

on('POST', '/admin/fees', function () {
  allowed('desk.fees');
  $b = body();
  $sid = int_field($b, 'student_user_id', 1, PHP_INT_MAX, 'Pick a student');
  $title = str_field($b, 'title', 120, 2, 'Add what the fee is for');
  $amount = $b['amount'] ?? null;
  if (!is_numeric($amount) || $amount <= 0 || $amount > 10000000) throw new HttpError(400, 'Add an amount');
  if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($b['due_date'] ?? ''))) throw new HttpError(400, 'Pick a due date');
  if (!q1("SELECT id FROM users WHERE id=? AND role='student'", [$sid])) throw new HttpError(400, 'Pick a student');
  q('INSERT INTO fee_invoices (student_user_id,title,amount_paise,due_date,note) VALUES (?,?,?,?,?)', [$sid, $title, (int) round($amount * 100), $b['due_date'], str_field($b, 'note', 300, 0, 'Please check the form', true)]);
  json_out(['ok' => true], 201);
});

on('PATCH', '/admin/fees/:id', function ($p) {
  allowed('desk.fees');
  $id = (int) $p['id'];
  match ((string) (body()['status'] ?? '')) {
    'paid' => q("UPDATE fee_invoices SET status='paid', paid_at=NOW() WHERE id=?", [$id]),
    'due' => q("UPDATE fee_invoices SET status='due', paid_at=NULL WHERE id=?", [$id]),
    'delete' => q("DELETE FROM fee_invoices WHERE id=? AND status='due'", [$id]),
    default => throw new HttpError(400, 'Unknown change'),
  };
  json_out(['ok' => true]);
});

/* ---------------- progress notes ---------------- */
on('GET', '/notes', function () {
  [$user, $perms] = allowed('notes.view');
  $ids = visible_students($user, $perms, 'notes.write');
  $want = (int) qs('student') ?: null;
  if ($want && $ids !== 'all' && !in_array($want, $ids, true)) throw new HttpError(403, 'You cannot see this student');
  $list = $want ? [$want] : $ids;
  if ($list !== 'all' && !$list) json_out([]);
  $base = 'SELECT n.id,n.student_user_id,n.body,n.created_at,s.name AS student_name,a.name AS author_name FROM progress_notes n JOIN users s ON s.id=n.student_user_id LEFT JOIN users a ON a.id=n.author_id';
  json_out($list === 'all' ? q("$base ORDER BY n.created_at DESC LIMIT 300") : q("$base WHERE n.student_user_id IN (" . in_list($list) . ') ORDER BY n.created_at DESC LIMIT 300', $list));
});

on('POST', '/notes', function () {
  [$user] = allowed('notes.write');
  $b = body();
  $sid = int_field($b, 'student_user_id', 1, PHP_INT_MAX);
  $text = str_field($b, 'body', 2000, 3, 'Write the note');
  if (!q1("SELECT id FROM users WHERE id=? AND role='student'", [$sid])) throw new HttpError(400, 'Pick a student');
  q('INSERT INTO progress_notes (student_user_id,author_id,body) VALUES (?,?,?)', [$sid, $user['id'], $text]);
  json_out(['ok' => true], 201);
});

/* ---------------- resources center (chapter notes) ---------------- */
on('GET', '/resources', function () {
  [, $perms] = allowed('resources.view');
  $grade = (int) qs('grade') ?: null;
  $all = in_array('resources.manage', $perms, true);
  $where = ($all ? '1=1' : 'published=1') . ' AND ' . ($grade ? 'grade=?' : '1=1');
  $rows = q("SELECT id,slug,grade,subject,book,chapter,title,published,updated_at FROM resources WHERE $where ORDER BY grade,subject,book,chapter,id", $grade ? [$grade] : []);
  $grades = nums(q('SELECT grade, COUNT(*) AS n FROM resources WHERE ' . ($all ? '1=1' : 'published=1') . ' GROUP BY grade ORDER BY grade'), ['n']);
  json_out(['items' => $rows, 'grades' => $grades]);
});

on('GET', '/resources/:id', function ($p) {
  [, $perms] = allowed('resources.view');
  $row = q1('SELECT * FROM resources WHERE id=?', [(int) $p['id']]);
  if (!$row || (!$row['published'] && !in_array('resources.manage', $perms, true))) throw new HttpError(404, 'Note not found');
  json_out($row);
});

on('POST', '/resources', function () {
  [$user] = allowed('resources.manage');
  $b = body();
  $grade = int_field($b, 'grade', 1, 12);
  $subject = str_field($b, 'subject', 60, 2, 'Add a subject');
  $book = str_field($b, 'book', 160, 2, 'Add the book');
  $chapter = int_field($b, 'chapter', 0, 99);
  $title = str_field($b, 'title', 200, 2, 'Add a title');
  $text = $b['body'] ?? '';
  if (!is_string($text) || strlen($text) < 10 || strlen($text) > 200000) throw new HttpError(400, 'Write the note');
  $pub = !empty($b['published']) ? 1 : 0;
  // created_by marks the academy's own edit, so later deploys never overwrite it with the bundled version.
  if (!empty($b['id'])) q('UPDATE resources SET grade=?,subject=?,book=?,chapter=?,title=?,body=?,published=?,created_by=COALESCE(created_by,?),updated_at=NOW() WHERE id=?', [$grade, $subject, $book, $chapter, $title, $text, $pub, $user['id'], (int) $b['id']]);
  else q('INSERT INTO resources (slug,grade,subject,book,chapter,title,body,published,created_by) VALUES (?,?,?,?,?,?,?,?,?)',
    [trim(preg_replace('/[^a-z0-9]+/', '-', strtolower("u-$grade-$subject-$chapter-" . bin2hex(random_bytes(3)))), '-'), $grade, $subject, $book, $chapter, $title, $text, $pub, $user['id']]);
  json_out(['ok' => true]);
});

on('DELETE', '/resources/:id', function ($p) {
  allowed('resources.manage');
  q('DELETE FROM resources WHERE id=?', [(int) $p['id']]);
  json_out(['ok' => true]);
});
