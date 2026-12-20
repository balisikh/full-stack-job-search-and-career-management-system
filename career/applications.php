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

render_header('Applications', 'applications');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Pipeline</p>
        <h1>Applications</h1>
    </div>
    <div class="d-flex gap-2">
        <a class="btn btn-outline-dark" href="export.php">Export CSV</a>
        <button class="btn btn-dark" type="button" data-bs-toggle="collapse" data-bs-target="#track-job">Track a job</button>
    </div>
</div>

<div class="collapse card-panel mb-4" id="track-job">
    <form method="post" class="row g-3">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="action" value="quick">
        <div class="col-md-4">
            <label class="form-label" for="title">Job title</label>
            <input class="form-control" id="title" name="title" required>
        </div>
        <div class="col-md-4">
            <label class="form-label" for="company_name">Company</label>
            <input class="form-control" id="company_name" name="company_name" required>
        </div>
        <div class="col-md-4">
            <label class="form-label" for="stage">Stage</label>
            <select class="form-select" id="stage" name="stage">
                <?php foreach (stages() as $key => $label): ?>
                    <option value="<?= e($key) ?>"><?= e($label) ?></option>
                <?php endforeach; ?>
            </select>
        </div>
        <div class="col-md-3">
            <label class="form-label" for="location">Location</label>
            <input class="form-control" id="location" name="location" placeholder="London">
        </div>
        <div class="col-md-3">
            <label class="form-label" for="salary_expected">Expected salary (£)</label>
            <input class="form-control" id="salary_expected" name="salary_expected" type="number" min="0" step="1">
        </div>
        <div class="col-md-3">
            <label class="form-label" for="follow_up_at">Follow-up</label>
            <input class="form-control" id="follow_up_at" name="follow_up_at" type="datetime-local">
        </div>
        <div class="col-md-3">
            <label class="form-label" for="assessment_deadline">Assessment deadline</label>
            <input class="form-control" id="assessment_deadline" name="assessment_deadline" type="datetime-local">
        </div>
        <div class="col-12">
            <button class="btn btn-dark" type="submit">Save application</button>
        </div>
    </form>
</div>

<form id="filters" class="row g-2 mb-3" method="get" action="applications.php" data-live-filter="#results">
    <div class="col-md-5">
        <input class="form-control" name="q" value="<?= e($filters['q']) ?>" placeholder="Search role, company, or location">
    </div>
    <div class="col-md-3">
        <select class="form-select" name="stage">
            <option value="">All stages</option>
            <?php foreach (stages() as $key => $label): ?>
                <option value="<?= e($key) ?>" <?= $filters['stage'] === $key ? 'selected' : '' ?>><?= e($label) ?></option>
            <?php endforeach; ?>
        </select>
    </div>
    <div class="col-md-3">
        <select class="form-select" name="company_id">
            <option value="0">All companies</option>
            <?php foreach ($companies as $company): ?>
                <option value="<?= (int) $company['id'] ?>" <?= $filters['company_id'] === (int) $company['id'] ? 'selected' : '' ?>><?= e($company['name']) ?></option>
            <?php endforeach; ?>
        </select>
    </div>
</form>

<ul class="nav nav-tabs">
    <li class="nav-item"><button class="nav-link active" data-bs-toggle="tab" data-bs-target="#kanban-pane" type="button">Kanban</button></li>
    <li class="nav-item"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#list-pane" type="button">List</button></li>
</ul>
<div id="results">
    <?php render_application_results($applications); ?>
</div>
<p class="text-secondary mt-3 mb-0">Drag a card to another stage. The move is saved with AJAX.</p>
<?php
render_footer();
