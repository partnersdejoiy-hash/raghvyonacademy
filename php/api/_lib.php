<?php
// Raghvyon Academy API on plain PHP (Hostinger). Shared helpers: config, MySQL, JSON, sessions, crypto.
declare(strict_types=1);

final class HttpError extends Exception {
  public int $status;
  public function __construct(int $status, string $message) { parent::__construct($message); $this->status = $status; }
}

/** Secrets live outside public_html in php-config.json. On the first run they are copied from the old Node app's .env. */
function cfg(string $k, string $default = ''): string {
  static $c = null;
  if ($c === null) {
    $home = dirname(rtrim($_SERVER['DOCUMENT_ROOT'] ?? __DIR__ . '/../..', '/'));
    $file = getenv('RV_CONFIG') ?: "$home/php-config.json";
    if (!is_file($file)) {
      $found = [];
      foreach (array_merge(["$home/hbuilds/current/nodejs/.env"], glob("$home/hbuilds/*/nodejs/.env") ?: [], glob("$home/hbuilds/.env") ?: []) as $env) {
        if (!is_readable($env)) continue;
        foreach (file($env, FILE_IGNORE_NEW_LINES) as $line) {
          if (preg_match('/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/', $line, $m)) $found[$m[1]] = trim(trim($m[2]), "\"'");
        }
        if ($found) break;
      }
      if ($found) { @file_put_contents($file, json_encode($found)); @chmod($file, 0600); }
    }
    $c = is_file($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [];
  }
  $v = trim((string) ($c[$k] ?? getenv($k) ?: ''));
  return $v !== '' ? $v : $default;
}
function need(string $k): string { $v = cfg($k); if ($v === '') throw new RuntimeException("Missing setting $k"); return $v; }

function db(): PDO {
  static $pdo = null;
  return $pdo ??= new PDO(
    sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', cfg('DB_HOST', '127.0.0.1'), cfg('DB_PORT', '3306'), need('DB_NAME')),
    need('DB_USER'), need('DB_PASSWORD'),
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_STRINGIFY_FETCHES => false],
  );
}
/** SELECT → rows. INSERT/UPDATE/DELETE → [['id' => insertId, 'affected' => n]], like the Node version. */
function q(string $sql, array $params = []): array {
  $st = db()->prepare($sql);
  $st->execute(array_values($params));
  if ($st->columnCount() > 0) return $st->fetchAll();
  return [['id' => (int) db()->lastInsertId(), 'affected' => $st->rowCount()]];
}
function q1(string $sql, array $params = []): ?array { return q($sql, $params)[0] ?? null; }

/* ---------------- request / response ---------------- */
function body(): array {
  static $b = null;
  if ($b === null) { $b = json_decode((string) file_get_contents('php://input'), true); if (!is_array($b)) $b = []; }
  return $b;
}
function json_out($data, int $status = 200, array $headers = []): never {
  http_response_code($status);
  header('Content-Type: application/json');
  foreach ($headers as $k => $v) header("$k: $v", false);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function redirect(string $to, array $cookies = []): never {
  foreach ($cookies as $c) header("Set-Cookie: $c", false);
  header("Location: $to", true, 302);
  exit;
}
function origin_url(): string {
  $host = explode(',', $_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? 'localhost')[0];
  return (str_starts_with($host, 'localhost') ? 'http' : 'https') . '://' . trim($host);
}
function qs(string $k): string { return isset($_GET[$k]) && is_string($_GET[$k]) ? $_GET[$k] : ''; }

/* ---------------- validation (what zod did) ---------------- */
function str_field(array $b, string $k, int $max, int $min = 0, string $msg = 'Please check the form', bool $optional = false): ?string {
  $v = $b[$k] ?? null;
  if ($v === null || $v === '') { if ($optional) return null; if ($min > 0) throw new HttpError(400, $msg); return ''; }
  if (!is_string($v)) throw new HttpError(400, $msg);
  $v = trim($v);
  if (mb_strlen($v) > $max || mb_strlen($v) < $min) throw new HttpError(400, $msg);
  return $v;
}
function int_field(array $b, string $k, int $min, int $max, string $msg = 'Please check the form'): int {
  $v = $b[$k] ?? null;
  if (!is_int($v) && !(is_float($v) && floor($v) == $v)) throw new HttpError(400, $msg);
  $v = (int) $v;
  if ($v < $min || $v > $max) throw new HttpError(400, $msg);
  return $v;
}
function email_field(array $b, string $k = 'email'): string {
  $v = strtolower(trim((string) ($b[$k] ?? '')));
  if (!filter_var($v, FILTER_VALIDATE_EMAIL) || strlen($v) > 120) throw new HttpError(400, 'That email does not look right');
  return $v;
}
function is_date($d): bool { return is_string($d) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && strtotime($d) !== false; }
function today_ist(): string { return gmdate('Y-m-d', time() + 19800); }

/* ---------------- cookies & sessions ---------------- */
const SESSION = 'rv_session';
const SESSION_AGE = 2592000;
function b64url(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64url_dec(string $s): string { return (string) base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4)); }
function sign(string $payload, ?string $secret = null): string { return b64url(hash_hmac('sha256', $payload, $secret ?? need('SESSION_SECRET'), true)); }
function set_cookie(string $name, string $value, int $maxAge): string { return "$name=$value; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=$maxAge"; }
function cookie(string $name): string { return isset($_COOKIE[$name]) && is_string($_COOKIE[$name]) ? $_COOKIE[$name] : ''; }
function session_cookie(int $userId): string {
  $payload = $userId . '.' . ((int) (microtime(true) * 1000) + SESSION_AGE * 1000);
  return set_cookie(SESSION, "$payload." . sign($payload), SESSION_AGE);
}
function clear_session_cookie(): string { return set_cookie(SESSION, '', 0); }
function read_token(string $token): ?int {
  $p = explode('.', $token);
  if (count($p) !== 3 || !$p[0] || !$p[1] || !$p[2]) return null;
  if (!hash_equals(sign("$p[0].$p[1]"), $p[2])) return null;
  if ((float) $p[1] < microtime(true) * 1000) return null;
  return (int) $p[0] ?: null;
}
function current_user(): ?array {
  $id = read_token(cookie(SESSION));
  if (!$id) return null;
  $u = q1('SELECT id,email,name,role,avatar_url,grade,must_reset FROM users WHERE id=?', [$id]);
  return $u ? cast_user($u) : null;
}
function cast_user(array $u): array { $u['id'] = (int) $u['id']; if (isset($u['must_reset'])) $u['must_reset'] = (int) $u['must_reset']; return $u; }
function require_user(?array $roles = null): array {
  $u = current_user();
  if (!$u) throw new HttpError(401, 'Not signed in');
  if ($roles && !in_array($u['role'], $roles, true)) throw new HttpError(403, 'You do not have access to this');
  return $u;
}
function is_admin_email(string $email): bool {
  $list = array_filter(array_map(fn($e) => strtolower(trim($e)), explode(',', cfg('ADMIN_EMAIL'))));
  return in_array(strtolower(trim($email)), $list, true);
}

/* ---------------- passwords ---------------- */
// New hashes are bcrypt. Hashes made by the old Node app ("scrypt$salt$hash", N=16384 r=8 p=1) are still accepted
// and replaced with bcrypt the first time the person signs in.
function hash_password(string $pw): string { return password_hash($pw, PASSWORD_BCRYPT); }
function check_password(string $pw, ?string $stored): bool {
  $stored = (string) $stored;
  if (str_starts_with($stored, '$2')) return password_verify($pw, $stored);
  $p = explode('$', $stored);
  if (count($p) !== 3 || $p[0] !== 'scrypt' || !$p[1] || !$p[2]) return false;
  return hash_equals(b64url_dec($p[2]), scrypt($pw, $p[1], 16384, 8, 1, 64));
}
function needs_rehash(?string $stored): bool { return !str_starts_with((string) $stored, '$2'); }

/** Plain-PHP scrypt (RFC 7914), only used to read the old Node hashes once. */
function scrypt(string $pw, string $salt, int $N, int $r, int $p, int $len): string {
  $B = hash_pbkdf2('sha256', $pw, $salt, 1, $p * 128 * $r, true);
  $out = '';
  for ($i = 0; $i < $p; $i++) $out .= scrypt_romix(substr($B, $i * 128 * $r, 128 * $r), $N, $r);
  return hash_pbkdf2('sha256', $pw, $out, 1, $len, true);
}
function scrypt_romix(string $B, int $N, int $r): string {
  $X = array_values(unpack('V*', $B));
  $n = 32 * $r;
  $V = [];
  for ($i = 0; $i < $N; $i++) { $V[$i] = $X; $X = scrypt_blockmix($X, $r); }
  for ($i = 0; $i < $N; $i++) {
    $j = $X[$n - 16] & ($N - 1);
    $Vj = $V[$j];
    for ($k = 0; $k < $n; $k++) $X[$k] ^= $Vj[$k];
    $X = scrypt_blockmix($X, $r);
  }
  return pack('V*', ...$X);
}
function scrypt_blockmix(array $B, int $r): array {
  $X = array_slice($B, (2 * $r - 1) * 16, 16);
  $even = []; $odd = [];
  for ($i = 0; $i < 2 * $r; $i++) {
    for ($k = 0; $k < 16; $k++) $X[$k] ^= $B[$i * 16 + $k];
    $X = salsa208($X);
    if ($i % 2 === 0) array_push($even, ...$X); else array_push($odd, ...$X);
  }
  return array_merge($even, $odd);
}
function salsa208(array $in): array {
  [$x0,$x1,$x2,$x3,$x4,$x5,$x6,$x7,$x8,$x9,$x10,$x11,$x12,$x13,$x14,$x15] = $in;
  for ($i = 0; $i < 8; $i += 2) {
    $t=($x0+$x12)&0xffffffff; $x4^=(($t<<7)|($t>>25))&0xffffffff;  $t=($x4+$x0)&0xffffffff; $x8^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x8+$x4)&0xffffffff; $x12^=(($t<<13)|($t>>19))&0xffffffff; $t=($x12+$x8)&0xffffffff; $x0^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x5+$x1)&0xffffffff; $x9^=(($t<<7)|($t>>25))&0xffffffff;  $t=($x9+$x5)&0xffffffff; $x13^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x13+$x9)&0xffffffff; $x1^=(($t<<13)|($t>>19))&0xffffffff; $t=($x1+$x13)&0xffffffff; $x5^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x10+$x6)&0xffffffff; $x14^=(($t<<7)|($t>>25))&0xffffffff; $t=($x14+$x10)&0xffffffff; $x2^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x2+$x14)&0xffffffff; $x6^=(($t<<13)|($t>>19))&0xffffffff; $t=($x6+$x2)&0xffffffff; $x10^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x15+$x11)&0xffffffff; $x3^=(($t<<7)|($t>>25))&0xffffffff; $t=($x3+$x15)&0xffffffff; $x7^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x7+$x3)&0xffffffff; $x11^=(($t<<13)|($t>>19))&0xffffffff; $t=($x11+$x7)&0xffffffff; $x15^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x0+$x3)&0xffffffff; $x1^=(($t<<7)|($t>>25))&0xffffffff;  $t=($x1+$x0)&0xffffffff; $x2^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x2+$x1)&0xffffffff; $x3^=(($t<<13)|($t>>19))&0xffffffff; $t=($x3+$x2)&0xffffffff; $x0^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x5+$x4)&0xffffffff; $x6^=(($t<<7)|($t>>25))&0xffffffff;  $t=($x6+$x5)&0xffffffff; $x7^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x7+$x6)&0xffffffff; $x4^=(($t<<13)|($t>>19))&0xffffffff; $t=($x4+$x7)&0xffffffff; $x5^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x10+$x9)&0xffffffff; $x11^=(($t<<7)|($t>>25))&0xffffffff; $t=($x11+$x10)&0xffffffff; $x8^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x8+$x11)&0xffffffff; $x9^=(($t<<13)|($t>>19))&0xffffffff; $t=($x9+$x8)&0xffffffff; $x10^=(($t<<18)|($t>>14))&0xffffffff;
    $t=($x15+$x14)&0xffffffff; $x12^=(($t<<7)|($t>>25))&0xffffffff; $t=($x12+$x15)&0xffffffff; $x13^=(($t<<9)|($t>>23))&0xffffffff;
    $t=($x13+$x12)&0xffffffff; $x14^=(($t<<13)|($t>>19))&0xffffffff; $t=($x14+$x13)&0xffffffff; $x15^=(($t<<18)|($t>>14))&0xffffffff;
  }
  $o = [$x0,$x1,$x2,$x3,$x4,$x5,$x6,$x7,$x8,$x9,$x10,$x11,$x12,$x13,$x14,$x15];
  for ($i = 0; $i < 16; $i++) $o[$i] = ($o[$i] + $in[$i]) & 0xffffffff;
  return $o;
}

/* ---------------- AES-256-GCM for stored Google refresh tokens (same format as Node) ---------------- */
function enc_key(): string { return hash('sha256', need('SESSION_SECRET'), true); }
function encrypt_text(string $text): string {
  $iv = random_bytes(12); $tag = '';
  $enc = openssl_encrypt($text, 'aes-256-gcm', enc_key(), OPENSSL_RAW_DATA, $iv, $tag);
  return b64url($iv . $tag . $enc);
}
function decrypt_text(string $b64): string {
  $buf = b64url_dec($b64);
  $out = openssl_decrypt(substr($buf, 28), 'aes-256-gcm', enc_key(), OPENSSL_RAW_DATA, substr($buf, 0, 12), substr($buf, 12, 16));
  if ($out === false) throw new RuntimeException('decrypt failed');
  return $out;
}

/** Outbound HTTPS with JSON. Returns [status, decoded body]. */
function http_json(string $method, string $url, array $headers = [], $body = null, bool $form = false): array {
  $ch = curl_init($url);
  $h = [];
  foreach ($headers as $k => $v) $h[] = "$k: $v";
  if ($body !== null) { $h[] = 'Content-Type: ' . ($form ? 'application/x-www-form-urlencoded' : 'application/json'); }
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => $h, CURLOPT_TIMEOUT => 25,
    CURLOPT_POSTFIELDS => $body === null ? null : ($form ? http_build_query($body) : json_encode($body, JSON_UNESCAPED_SLASHES))]);
  $raw = curl_exec($ch);
  $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  curl_close($ch);
  return [$status, is_string($raw) ? (json_decode($raw, true) ?? []) : []];
}

/** SUM()/COUNT() can come back as strings; turn the named columns into numbers like the Node driver did. */
function nums(array $rows, array $cols): array {
  foreach ($rows as &$r) foreach ($cols as $c) if (array_key_exists($c, $r) && $r[$c] !== null) $r[$c] = +$r[$c];
  return $rows;
}
