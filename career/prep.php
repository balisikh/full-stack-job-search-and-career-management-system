<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$applicationId = (int) ($_GET['id'] ?? $_POST['application_id'] ?? 0);
$application = application_for_user($user['id'], $applicationId);
if (!$application) {
    http_response_code(404);
    exit('Application not found.');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    save_prep_notes($user['id'], $applicationId, $_POST);
    flash('success', 'Prep notes saved.');
    redirect('prep.php?id=' . $applicationId);
}

$answers = [];
foreach (all_rows('SELECT prompt_key, body FROM prep_notes WHERE application_id = ? AND user_id = ?', [$applicationId, $user['id']]) as $note) {
    $answers[$note['prompt_key']] = $note['body'];
}
$company = one_row('SELECT notes FROM companies WHERE id = ? AND user_id = ?', [$application['company_id'], $user['id']]);

render_page('Interview prep', 'applications', 'prep', [
    'application' => $application,
    'applicationId' => $applicationId,
    'interviews' => all_rows('SELECT * FROM interviews WHERE application_id = ? ORDER BY scheduled_at', [$applicationId]),
    'contacts' => all_rows('SELECT * FROM contacts WHERE user_id = ? AND company_id = ? ORDER BY name', [$user['id'], $application['company_id']]),
    'companyNotes' => $company['notes'] ?? 'No company notes yet.',
    'answers' => $answers,
]);
