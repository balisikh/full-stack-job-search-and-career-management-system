<?php

declare(strict_types=1);

require dirname(__DIR__) . '/includes/bootstrap.php';

header('Content-Type: application/json');
$user = require_login_json();
require_csrf_json();

$document = store_document(
    $user['id'],
    (int) ($_POST['application_id'] ?? 0),
    $_FILES['document'] ?? []
);
if (!$document) {
    http_response_code(422);
    echo json_encode(['error' => 'Upload a PDF, Word, text, or image file under 5 MB.']);
    exit;
}

echo json_encode([
    'id' => (int) $document['id'],
    'name' => $document['original_name'],
]);
