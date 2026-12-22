<?php

declare(strict_types=1);

date_default_timezone_set('Europe/London');

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('MYSQL_HOST') ?: '127.0.0.1';
    $port = getenv('MYSQL_PORT') ?: '3306';
    $name = getenv('CAREER_DB_NAME') ?: 'career_app';
    $user = getenv('CAREER_DB_USER') ?: 'career';
    $pass = getenv('CAREER_DB_PASSWORD') ?: 'career';

    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    return $pdo;
}

function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function stages(): array
{
    return [
        'saved' => 'Saved',
        'applied' => 'Applied',
        'screening' => 'Screening',
        'interview' => 'Interview',
        'assessment' => 'Assessment',
        'offer' => 'Offer',
        'accepted' => 'Accepted',
        'rejected' => 'Rejected',
        'withdrawn' => 'Withdrawn',
    ];
}

function valid_stage(string $stage): bool
{
    return isset(stages()[$stage]);
}

function current_user(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    return [
        'id' => (int) $_SESSION['user_id'],
        'name' => (string) ($_SESSION['user_name'] ?? ''),
        'email' => (string) ($_SESSION['user_email'] ?? ''),
    ];
}

function require_login(): array
{
    $user = current_user();
    if ($user === null) {
        header('Location: login.php');
        exit;
    }

    try {
        db();
    } catch (PDOException) {
        http_response_code(500);
        exit('MySQL is not ready. Start the database, then run php career/setup.php.');
    }

    return $user;
}

function require_login_json(): array
{
    $user = current_user();
    if ($user === null) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Sign in required.']);
        exit;
    }

    return $user;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }

    return $_SESSION['csrf'];
}

function csrf_valid(): bool
{
    $token = $_POST['csrf'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    return is_string($token) && isset($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $token);
}

function require_csrf(): void
{
    if (!csrf_valid()) {
        http_response_code(419);
        exit('Invalid session token. Reload the page and try again.');
    }
}

function require_csrf_json(): void
{
    if (!csrf_valid()) {
        http_response_code(419);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Invalid session token. Reload the page and try again.']);
        exit;
    }
}

function flash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function take_flashes(): array
{
    $flashes = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $flashes;
}

function redirect(string $path): void
{
    header('Location: ' . $path);
    exit;
}

function all_rows(string $sql, array $params = []): array
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement->fetchAll();
}

function one_row(string $sql, array $params = []): ?array
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    $row = $statement->fetch();
    return $row === false ? null : $row;
}

function money(?string $amount, string $currency = 'GBP'): string
{
    if ($amount === null || $amount === '') {
        return '—';
    }

    $formatted = number_format((float) $amount, 0);
    return match (strtoupper($currency)) {
        'GBP' => '£' . $formatted,
        'EUR' => '€' . $formatted,
        'USD' => '$' . $formatted,
        default => strtoupper($currency) . ' ' . $formatted,
    };
}

function fmt_dt(?string $value): string
{
    if ($value === null || $value === '') {
        return '—';
    }

    $time = strtotime($value);
    return $time === false ? '—' : date('j M Y, H:i', $time);
}

function dt_local(?string $value): string
{
    if ($value === null || $value === '') {
        return '';
    }

    $time = strtotime($value);
    return $time === false ? '' : date('Y-m-d\TH:i', $time);
}

function parse_dt(?string $value): ?string
{
    $value = trim((string) $value);
    if ($value === '') {
        return null;
    }

    $time = strtotime($value);
    return $time === false ? null : date('Y-m-d H:i:s', $time);
}

function nullable_decimal(?string $value): ?string
{
    $value = trim((string) $value);
    if ($value === '' || !is_numeric($value)) {
        return null;
    }

    return number_format((float) $value, 2, '.', '');
}

require __DIR__ . '/actions.php';
require __DIR__ . '/features.php';
require __DIR__ . '/jobs.php';
require __DIR__ . '/pages.php';
require __DIR__ . '/view.php';
require __DIR__ . '/layout.php';
require __DIR__ . '/calendar.php';

if (PHP_SAPI !== 'cli') {
    try {
        db();
        ensure_feature_schema();
    } catch (PDOException) {
        // Login and setup pages already explain that MySQL is not ready.
    }
}
