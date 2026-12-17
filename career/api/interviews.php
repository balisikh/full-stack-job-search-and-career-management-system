<?php

declare(strict_types=1);

require dirname(__DIR__) . '/includes/bootstrap.php';

header('Content-Type: application/json');
$user = require_login_json();
require_csrf_json();

$interview = add_interview($user['id'], (int) ($_POST['application_id'] ?? 0), $_POST);
if (!$interview) {
    http_response_code(422);
    echo json_encode(['error' => 'Interview needs a date on one of your applications.']);
    exit;
}

echo json_encode([
    'scheduled_at' => fmt_dt($interview['scheduled_at']),
    'interview_type' => $interview['interview_type'],
    'prep_notes' => $interview['prep_notes'],
]);
