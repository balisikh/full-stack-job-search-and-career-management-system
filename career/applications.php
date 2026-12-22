<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $action = (string) ($_POST['action'] ?? '');
    try {
        if ($action === 'quick') {
            $vacancyId = create_vacancy($user['id'], $_POST);
            $stage = valid_stage((string) ($_POST['stage'] ?? '')) ? (string) $_POST['stage'] : 'saved';
            $applicationId = start_application($user['id'], $vacancyId, $stage);
            save_application_details($user['id'], $applicationId, $_POST);
            flash('success', 'Application tracked.');
            redirect('application.php?id=' . $applicationId);
        }
        if ($action === 'start') {
            $applicationId = start_application($user['id'], (int) $_POST['vacancy_id']);
            redirect('application.php?id=' . $applicationId);
        }
    } catch (RuntimeException $exception) {
        flash('danger', $exception->getMessage());
        redirect('applications.php');
    }
}

$filters = [
    'q' => trim((string) ($_GET['q'] ?? '')),
    'stage' => (string) ($_GET['stage'] ?? ''),
    'company_id' => (int) ($_GET['company_id'] ?? 0),
];
$applications = fetch_applications($user['id'], $filters);
$companies = all_rows('SELECT id, name FROM companies WHERE user_id = ? ORDER BY name', [$user['id']]);

if (isset($_GET['partial'])) {
    render_application_results($applications);
    exit;
}

render_page('Applications', 'applications', 'applications', [
    'filters' => $filters,
    'applications' => $applications,
    'companies' => $companies,
]);
