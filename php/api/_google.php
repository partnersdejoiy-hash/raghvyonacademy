<?php
// Google OAuth (authorization code flow), Classroom and Calendar.
declare(strict_types=1);

const CLASSROOM_S = 'https://www.googleapis.com/auth/classroom.';
const CAL_S = 'https://www.googleapis.com/auth/calendar.';
function g_scopes(string $as): array {
  return $as === 'teacher'
    ? [CLASSROOM_S . 'courses', CLASSROOM_S . 'coursework.students', CLASSROOM_S . 'rosters', CLASSROOM_S . 'announcements', CLASSROOM_S . 'profile.emails', CAL_S . 'events']
    : [CLASSROOM_S . 'courses.readonly', CLASSROOM_S . 'coursework.me.readonly', CLASSROOM_S . 'announcements.readonly', CAL_S . 'events.readonly'];
}
function auth_url(string $redirect, string $state, ?string $connect): string {
  $scope = implode(' ', array_merge(['openid', 'email', 'profile'], $connect ? g_scopes($connect) : []));
  return 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query([
    'client_id' => need('GOOGLE_CLIENT_ID'), 'redirect_uri' => $redirect, 'response_type' => 'code', 'scope' => $scope, 'state' => $state,
    'access_type' => 'offline', 'include_granted_scopes' => 'true', 'prompt' => $connect ? 'consent' : 'select_account',
  ]);
}
function token_request(array $params): array {
  [$status, $b] = http_json('POST', 'https://oauth2.googleapis.com/token', [], array_merge(['client_id' => need('GOOGLE_CLIENT_ID'), 'client_secret' => need('GOOGLE_CLIENT_SECRET')], $params), true);
  if ($status >= 400 || !empty($b['error'])) throw new HttpError(401, 'Google: ' . ($b['error_description'] ?? $b['error'] ?? $status));
  return $b;
}
function exchange_code(string $code, string $redirect): array { return token_request(['code' => $code, 'redirect_uri' => $redirect, 'grant_type' => 'authorization_code']); }
/** The id_token came straight from Google's token endpoint over TLS, so its payload can be read without re-verifying. */
function id_token_payload(string $t): array { return json_decode(b64url_dec(explode('.', $t)[1] ?? ''), true) ?: []; }
function store_tokens(int $userId, array $t): void {
  $exp = (int) (microtime(true) * 1000) + ((int) $t['expires_in'] - 60) * 1000;
  if (!empty($t['refresh_token'])) {
    q('INSERT INTO google_tokens (user_id,refresh_token_enc,access_token,expires_at,scopes,updated_at) VALUES (?,?,?,?,?,NOW())
       ON DUPLICATE KEY UPDATE refresh_token_enc=VALUES(refresh_token_enc), access_token=VALUES(access_token), expires_at=VALUES(expires_at), scopes=VALUES(scopes), updated_at=NOW()',
      [$userId, encrypt_text($t['refresh_token']), $t['access_token'], $exp, $t['scope'] ?? '']);
  } else {
    q('UPDATE google_tokens SET access_token=?, expires_at=?, scopes=?, updated_at=NOW() WHERE user_id=?', [$t['access_token'], $exp, $t['scope'] ?? '', $userId]);
  }
}
function granted_scopes(int $userId): array {
  $r = q1('SELECT scopes FROM google_tokens WHERE user_id=?', [$userId]);
  return $r ? array_values(array_filter(explode(' ', (string) $r['scopes']))) : [];
}
function has_classroom(array $scopes, string $as): bool { return !array_diff(g_scopes($as), $scopes); }
function role_to_scope(string $role): string { return in_array($role, ['teacher', 'admin'], true) ? 'teacher' : 'student'; }
function g_access_token(int $userId): string {
  $row = q1('SELECT refresh_token_enc,access_token,expires_at,scopes FROM google_tokens WHERE user_id=?', [$userId]);
  if (!$row) throw new HttpError(428, 'Google Classroom is not connected yet');
  if ($row['access_token'] && (int) $row['expires_at'] > microtime(true) * 1000) return $row['access_token'];
  try { $refresh = decrypt_text((string) $row['refresh_token_enc']); } catch (Throwable) { throw new HttpError(428, 'Google Classroom needs to be reconnected'); }
  try { $t = token_request(['refresh_token' => $refresh, 'grant_type' => 'refresh_token']); }
  catch (HttpError $e) { throw new HttpError(428, 'Google Classroom needs to be reconnected (' . $e->getMessage() . ')'); }
  $t['scope'] = $t['scope'] ?? $row['scopes'];
  store_tokens($userId, $t);
  return $t['access_token'];
}
function gapi(int $userId, string $url, string $method = 'GET', $body = null): array {
  [$status, $b] = http_json($method, $url, ['Authorization' => 'Bearer ' . g_access_token($userId)], $body);
  if ($status >= 400) {
    $msg = $b['error']['message'] ?? "HTTP $status";
    if ($status === 403 && preg_match('/insufficient|scope/i', $msg)) throw new HttpError(428, 'Google needs more permissions for this. Reconnect Google from your dashboard.');
    if ($status === 403 && preg_match('/not been used|is disabled/i', $msg)) throw new HttpError(502, 'This Google API is not enabled for the project yet.');
    if (preg_match('/ClassroomDisabled/i', $msg)) throw new HttpError(451, 'Google Classroom is turned off for this Google account. If it is a school or company (Workspace) account, ask its admin to switch Classroom on, or sign in with a personal Gmail account.');
    throw new HttpError($status === 404 ? 404 : 502, "Google: $msg");
  }
  return $b;
}
function classroom(int $userId, string $path, string $method = 'GET', $body = null): array { return gapi($userId, "https://classroom.googleapis.com/v1/$path", $method, $body); }
function calendar(int $userId, string $path, string $method = 'GET', $body = null): array { return gapi($userId, "https://www.googleapis.com/calendar/v3/$path", $method, $body); }
