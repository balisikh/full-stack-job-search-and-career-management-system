<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$document = one_row(
    'SELECT * FROM documents WHERE id = ? AND user_id = ?',
    [(int) ($_GET['id'] ?? 0), $user['id']]
);
if (!$document) {
    http_response_code(404);
    exit('Document not found.');
}

$path = dirname(__DIR__) . '/storage/uploads/' . $user['id'] . '/' . basename($document['stored_name']);
if (!is_file($path)) {
    http_response_code(404);
    exit('File is missing.');
}

header('Content-Type: ' . ($document['mime_type'] ?: 'application/octet-stream'));
header('Content-Disposition: attachment; filename="' . rawurlencode($document['original_name']) . '"');
header('Content-Length: ' . (string) filesize($path));
readfile($path);
exit;
