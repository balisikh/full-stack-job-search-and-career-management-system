<?php

declare(strict_types=1);

require dirname(__DIR__) . '/includes/bootstrap.php';

header('Content-Type: application/json');
$user = require_login_json();
require_csrf_json();

$payload = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($payload)) {
    $payload = $_POST;
}

$ok = change_stage($user['id'], (int) ($payload['id'] ?? 0), (string) ($payload['stage'] ?? ''));
if (!$ok) {
    http_response_code(422);
    echo json_encode(['error' => 'Could not change that stage.']);
    exit;
}

echo json_encode(['ok' => true]);
