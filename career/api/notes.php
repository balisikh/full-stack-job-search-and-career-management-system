<?php

declare(strict_types=1);

require dirname(__DIR__) . '/includes/bootstrap.php';

header('Content-Type: application/json');
$user = require_login_json();
require_csrf_json();

$note = add_note($user['id'], (int) ($_POST['application_id'] ?? 0), (string) ($_POST['body'] ?? ''));
if (!$note) {
    http_response_code(422);
    echo json_encode(['error' => 'Note could not be saved.']);
    exit;
}

echo json_encode([
    'body' => $note['body'],
    'created_at' => fmt_dt($note['created_at']),
]);
