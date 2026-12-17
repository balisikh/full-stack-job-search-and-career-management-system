<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$host = getenv('MYSQL_HOST') ?: '127.0.0.1';
$port = getenv('MYSQL_PORT') ?: '3306';
$db = getenv('MYSQL_DATABASE') ?: 'career_tools';
$user = getenv('MYSQL_USER') ?: 'career';
$pass = getenv('MYSQL_PASSWORD') ?: 'career';

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4",
        $user,
        $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $exception) {
    http_response_code(503);
    echo json_encode(['error' => 'MySQL is not available.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rows = $pdo
        ->query('SELECT id, name, category FROM tools ORDER BY id')
        ->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['source' => 'mysql', 'tools' => $rows]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = json_decode(file_get_contents('php://input') ?: '', true);
    $name = trim((string) ($body['name'] ?? ''));
    $category = trim((string) ($body['category'] ?? 'Other'));

    if ($name === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Name is required.']);
        exit;
    }

    $stmt = $pdo->prepare('INSERT INTO tools (name, category) VALUES (?, ?)');
    try {
        $stmt->execute([$name, $category === '' ? 'Other' : $category]);
    } catch (PDOException $exception) {
        http_response_code(409);
        echo json_encode(['error' => 'That tool is already listed.']);
        exit;
    }

    echo json_encode([
        'id' => (int) $pdo->lastInsertId(),
        'name' => $name,
        'category' => $category === '' ? 'Other' : $category,
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
