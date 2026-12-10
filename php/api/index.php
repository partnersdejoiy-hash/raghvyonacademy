<?php
// RAGHVYON Academy API (PHP). Every /api/* request lands here (see /.htaccess).
declare(strict_types=1);
require __DIR__ . '/_lib.php';
require __DIR__ . '/_perms.php';
require __DIR__ . '/_google.php';

$ROUTES = [];
function on(string $method, string $pattern, callable $fn): void {
  global $ROUTES;
  $keys = [];
  $re = '#^' . preg_replace_callback('/:(\w+)/', function ($m) use (&$keys) { $keys[] = $m[1]; return '([^/]+)'; }, $pattern) . '/?$#';
  $ROUTES[] = [$method, $re, $keys, $fn];
}

header('Cache-Control: no-store');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = preg_replace('#^/api#', '', parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/') ?: '/';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// CORS allow-list (as the Node server had it)
$allowed = ['https://raghvyon.co.in', 'https://www.raghvyon.co.in', 'https://lms.raghvyon.co.in', 'https://raghvyonacademy.com', 'https://www.raghvyonacademy.com', rtrim(cfg('APP_URL'), '/')];
if ($origin && in_array($origin, $allowed, true)) {
  header("Access-Control-Allow-Origin: $origin");
  header('Vary: Origin');
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type');
}
if ($method === 'OPTIONS') { http_response_code(204); exit; }
// Cookie-authenticated writes must come from this site (the webhook carries no Origin).
if (!in_array($method, ['GET', 'HEAD'], true) && $origin && $origin !== origin_url() && !in_array($origin, $allowed, true)) json_out(['error' => 'This request origin is not allowed.'], 403);

try {
  require __DIR__ . '/_setup.php';
  ensure_setup();
  require __DIR__ . '/routes.php';
  require __DIR__ . '/_lms.php';
  foreach ($ROUTES as [$m, $re, $keys, $fn]) {
    if ($m !== $method || !preg_match($re, $path, $mm)) continue;
    $params = [];
    foreach ($keys as $i => $k) $params[$k] = rawurldecode($mm[$i + 1]);
    $fn($params);
    exit;
  }
  json_out(['error' => 'Not found'], 404);
} catch (HttpError $e) {
  json_out(['error' => $e->getMessage()], $e->status);
} catch (Throwable $e) {
  error_log('[api] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
  json_out(['error' => 'Something went wrong. Please try again.'], 500);
}
