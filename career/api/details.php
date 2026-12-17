<?php

declare(strict_types=1);

require dirname(__DIR__) . '/includes/bootstrap.php';

header('Content-Type: application/json');
$user = require_login_json();
require_csrf_json();

$id = (int) ($_POST['application_id'] ?? 0);
if (!save_application_details($user['id'], $id, $_POST)) {
    http_response_code(422);
    echo json_encode(['error' => 'Could not save those details.']);
    exit;
}

echo json_encode(['ok' => true]);
