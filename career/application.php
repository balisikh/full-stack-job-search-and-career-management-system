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
    $action = (string) ($_POST['action'] ?? '');
    if ($action === 'details') {
        save_application_details($user['id'], $applicationId, $_POST);
        if (valid_stage((string) ($_POST['stage'] ?? ''))) {
            change_stage($user['id'], $applicationId, (string) $_POST['stage']);
        }
        flash('success', 'Application updated.');
    } elseif ($action === 'interview') {
        add_interview($user['id'], $applicationId, $_POST);
    } elseif ($action === 'note') {
        add_note($user['id'], $applicationId, (string) ($_POST['body'] ?? ''));
    } elseif ($action === 'document' && isset($_FILES['document'])) {
        $saved = store_document($user['id'], $applicationId, $_FILES['document']);
        flash($saved ? 'success' : 'danger', $saved ? 'Document saved.' : 'Upload a PDF, Word, text, or image file under 5 MB.');
    } elseif ($action === 'delete') {
        db()->prepare('DELETE FROM applications WHERE id = ? AND user_id = ?')->execute([$applicationId, $user['id']]);
        flash('success', 'Application removed.');
        redirect('applications.php');
    }
    redirect('application.php?id=' . $applicationId);
}

$application = application_for_user($user['id'], $applicationId);
render_page($application['title'], 'applications', 'application', [
    'application' => $application,
    'applicationId' => $applicationId,
    'interviews' => all_rows('SELECT * FROM interviews WHERE application_id = ? ORDER BY scheduled_at', [$applicationId]),
    'notes' => all_rows('SELECT * FROM notes WHERE application_id = ? AND user_id = ? ORDER BY created_at DESC', [$applicationId, $user['id']]),
    'documents' => all_rows('SELECT * FROM documents WHERE application_id = ? AND user_id = ? ORDER BY uploaded_at DESC', [$applicationId, $user['id']]),
    'contacts' => all_rows('SELECT * FROM contacts WHERE user_id = ? AND company_id = ? ORDER BY name', [$user['id'], $application['company_id']]),
]);
