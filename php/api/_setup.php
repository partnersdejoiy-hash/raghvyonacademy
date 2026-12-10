<?php
// Schema and bundled content, applied once per deploy (the data/ files' hash is remembered in app_meta).
declare(strict_types=1);

function ensure_setup(): void {
  $dir = dirname(__DIR__) . '/data';
  $version = md5((string) @filemtime("$dir/notes.json") . (string) @filemtime("$dir/schema.sql"));
  try {
    $done = q1('SELECT v FROM app_meta WHERE k=?', ['php_setup']);
    if ($done && $done['v'] === $version) return;
  } catch (PDOException) { /* fresh database: app_meta does not exist yet */ }
  $lock = q1("SELECT GET_LOCK('rv_setup', 30) AS ok");
  try {
    foreach (preg_split('/;\s*$/m', (string) file_get_contents("$dir/schema.sql")) as $stmt) {
      $stmt = trim(preg_replace('/^--[^\n]*$/m', '', $stmt));
      if ($stmt !== '') db()->exec($stmt);
    }
    try { db()->exec('ALTER TABLE users ADD COLUMN must_reset TINYINT NOT NULL DEFAULT 0'); } catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) !== 1060) throw $e; }
    // First super admin: created once with a temporary password that must be changed at first sign-in.
    $first = strtolower(trim(explode(',', cfg('ADMIN_EMAIL'))[0] ?? ''));
    $temp = cfg('INITIAL_ADMIN_PASSWORD');
    if ($first && $temp && !q1('SELECT id FROM users WHERE email=?', [$first])) {
      q("INSERT INTO users (email,name,role,password_hash,must_reset) VALUES (?,?,'admin',?,1)", [$first, cfg('INITIAL_ADMIN_NAME', explode('@', $first)[0]), hash_password($temp)]);
    }
    // Bundled chapter notes. A note the academy has edited (created_by set) is never overwritten.
    foreach (json_decode((string) file_get_contents("$dir/notes.json"), true) ?: [] as $n) {
      q('INSERT INTO resources (slug,grade,subject,book,chapter,title,body) VALUES (?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE title=IF(created_by IS NULL, VALUES(title), title), body=IF(created_by IS NULL, VALUES(body), body), book=IF(created_by IS NULL, VALUES(book), book)',
        [$n['slug'], $n['grade'], $n['subject'], $n['book'], $n['chapter'], $n['title'], $n['body']]);
    }
    // Free starter test series, created once (if the academy deletes it, it is not recreated).
    if (!q1('SELECT v FROM app_meta WHERE k=?', ['lms_starter'])) {
      $s = json_decode((string) file_get_contents("$dir/lms-starter.json"), true);
      $c = q('INSERT IGNORE INTO lms_courses (slug,kind,title,tagline,description,grade,subject,price_paise,validity_days,published,sort) VALUES (?,?,?,?,?,?,?,0,0,1,0)', [$s['slug'], $s['kind'], $s['title'], $s['tagline'], $s['description'], $s['grade'], $s['subject']]);
      if ($c[0]['affected']) foreach ($s['tests'] as $i => $t) {
        $it = q("INSERT INTO lms_items (course_id,position,kind,title,body,duration_min,free_preview) VALUES (?,?,'test',?,?,?,1)", [$c[0]['id'], $i + 1, $t['title'], $t['body'], $t['duration_min']]);
        foreach ($t['questions'] as $k => [$prompt, $options, $answer, $explanation])
          q('INSERT INTO lms_questions (item_id,position,prompt,options,answer,explanation) VALUES (?,?,?,?,?,?)', [$it[0]['id'], $k + 1, $prompt, json_encode($options, JSON_UNESCAPED_UNICODE), $answer, $explanation]);
      }
      q('INSERT IGNORE INTO app_meta (k,v) VALUES (?,NOW())', ['lms_starter']);
    }
    // Course catalogue on a fresh database (no-op when rows exist).
    db()->exec(rtrim(trim(str_replace('INSERT OR IGNORE', 'INSERT IGNORE', (string) file_get_contents("$dir/seed.sql"))), ';'));
    q('INSERT INTO app_meta (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', ['php_setup', $version]);
  } finally {
    q("SELECT RELEASE_LOCK('rv_setup') AS ok");
  }
}
