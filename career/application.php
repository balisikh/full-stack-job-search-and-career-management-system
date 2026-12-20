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
$interviews = all_rows('SELECT * FROM interviews WHERE application_id = ? ORDER BY scheduled_at', [$applicationId]);
$notes = all_rows('SELECT * FROM notes WHERE application_id = ? AND user_id = ? ORDER BY created_at DESC', [$applicationId, $user['id']]);
$documents = all_rows('SELECT * FROM documents WHERE application_id = ? AND user_id = ? ORDER BY uploaded_at DESC', [$applicationId, $user['id']]);
$contacts = all_rows('SELECT * FROM contacts WHERE user_id = ? AND company_id = ? ORDER BY name', [$user['id'], $application['company_id']]);

render_header($application['title'], 'applications');
?>
<div class="page-head">
    <div>
        <p class="eyebrow"><?= e($application['company_name']) ?></p>
        <h1><?= e($application['title']) ?></h1>
        <span class="badge <?= stage_class($application['stage']) ?>"><?= e(stages()[$application['stage']]) ?></span>
    </div>
    <div class="d-flex gap-2">
        <a class="btn btn-outline-dark" href="prep.php?id=<?= $applicationId ?>">Interview prep</a>
        <form method="post" onsubmit="return confirm('Remove this application?');">
            <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="application_id" value="<?= $applicationId ?>">
            <button class="btn btn-outline-danger" type="submit">Delete</button>
        </form>
    </div>
</div>

<section class="card-panel mb-4">
    <h2 class="h5">Stage</h2>
    <div class="d-flex flex-wrap gap-2" id="stage-buttons" data-application="<?= $applicationId ?>">
        <?php foreach (stages() as $key => $label): ?>
            <button class="btn btn-sm <?= $application['stage'] === $key ? 'btn-dark' : 'btn-outline-dark' ?>" type="button" data-stage="<?= e($key) ?>"><?= e($label) ?></button>
        <?php endforeach; ?>
    </div>
</section>

<div class="row g-4">
    <div class="col-lg-7">
        <section class="card-panel">
            <h2 class="h5">Salary, follow-up, assessment, and preparation</h2>
            <form id="details-form" method="post" class="row g-3" data-application="<?= $applicationId ?>">
                <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="action" value="details">
                <input type="hidden" name="application_id" value="<?= $applicationId ?>">
                <div class="col-md-4">
                    <label class="form-label" for="salary_expected">Expected (£)</label>
                    <input class="form-control" id="salary_expected" name="salary_expected" type="number" min="0" step="1" value="<?= e($application['salary_expected']) ?>">
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="salary_offered">Offered (£)</label>
                    <input class="form-control" id="salary_offered" name="salary_offered" type="number" min="0" step="1" value="<?= e($application['salary_offered']) ?>">
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="salary_currency">Currency</label>
                    <input class="form-control" id="salary_currency" name="salary_currency" maxlength="3" value="<?= e($application['salary_currency']) ?>">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="follow_up_at">Follow-up</label>
                    <input class="form-control" id="follow_up_at" name="follow_up_at" type="datetime-local" value="<?= e(dt_local($application['follow_up_at'])) ?>">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="assessment_deadline">Assessment deadline</label>
                    <input class="form-control" id="assessment_deadline" name="assessment_deadline" type="datetime-local" value="<?= e(dt_local($application['assessment_deadline'])) ?>">
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="employment_type">Employment type</label>
                    <select class="form-select" id="employment_type" name="employment_type">
                        <option value="">Not set</option>
                        <?php foreach (employment_types() as $key => $label): ?>
                            <option value="<?= e($key) ?>" <?= ($application['employment_type'] ?? '') === $key ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="workplace">Workplace</label>
                    <select class="form-select" id="workplace" name="workplace">
                        <option value="">Not set</option>
                        <?php foreach (workplaces() as $key => $label): ?>
                            <option value="<?= e($key) ?>" <?= ($application['workplace'] ?? '') === $key ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="notice_period">Notice period</label>
                    <input class="form-control" id="notice_period" name="notice_period" value="<?= e($application['notice_period'] ?? '') ?>" placeholder="e.g. 1 month">
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="sponsorship">Sponsorship</label>
                    <select class="form-select" id="sponsorship" name="sponsorship">
                        <option value="">Not set</option>
                        <?php foreach (sponsorship_options() as $key => $label): ?>
                            <option value="<?= e($key) ?>" <?= ($application['sponsorship'] ?? '') === $key ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="right_to_work">Right to work in the UK</label>
                    <select class="form-select" id="right_to_work" name="right_to_work">
                        <option value="">Not set</option>
                        <option value="1" <?= (string) ($application['right_to_work'] ?? '') === '1' ? 'selected' : '' ?>>Confirmed</option>
                        <option value="0" <?= (string) ($application['right_to_work'] ?? '') === '0' ? 'selected' : '' ?>>Not confirmed</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="commute">Commute</label>
                    <input class="form-control" id="commute" name="commute" value="<?= e($application['commute'] ?? '') ?>" placeholder="e.g. 35 minutes">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="offer_deadline">Offer deadline</label>
                    <input class="form-control" id="offer_deadline" name="offer_deadline" type="datetime-local" value="<?= e(dt_local($application['offer_deadline'] ?? null)) ?>">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="offer_notes">Offer notes</label>
                    <input class="form-control" id="offer_notes" name="offer_notes" value="<?= e($application['offer_notes'] ?? '') ?>">
                </div>
                <div class="col-12">
                    <label class="form-label" for="interview_prep">Interview preparation</label>
                    <textarea class="form-control" id="interview_prep" name="interview_prep" rows="5"><?= e($application['interview_prep']) ?></textarea>
                </div>
                <div class="col-12">
                    <p class="text-secondary mb-2">Posted range: <?= e(money($application['salary_min'], $application['vacancy_currency'])) ?> – <?= e(money($application['salary_max'], $application['vacancy_currency'])) ?></p>
                    <?php if ($application['job_url']): ?><a href="<?= e($application['job_url']) ?>" target="_blank" rel="noreferrer">Open vacancy</a><?php endif; ?>
                    <button class="btn btn-dark float-end" type="submit">Save details</button>
                </div>
            </form>
            <p id="details-status" class="text-success mb-0"></p>
        </section>
    </div>
    <div class="col-lg-5">
        <section class="card-panel mb-4">
            <h2 class="h5">HR and contacts</h2>
            <?php if (!$contacts): ?><p class="text-secondary">No contacts at this company yet.</p><?php endif; ?>
            <?php foreach ($contacts as $contact): ?>
                <p class="mb-2"><strong><?= e($contact['name']) ?></strong><br>
                    <span class="text-secondary"><?= e($contact['role_title'] ?: 'Contact') ?><?= $contact['email'] ? ' · ' . e($contact['email']) : '' ?></span></p>
            <?php endforeach; ?>
            <a href="contacts.php?company_id=<?= (int) $application['company_id'] ?>">Add a contact</a>
        </section>
        <section class="card-panel">
            <h2 class="h5">Documents</h2>
            <ul id="document-list" class="list-unstyled">
                <?php foreach ($documents as $document): ?>
                    <li><a href="download.php?id=<?= (int) $document['id'] ?>"><?= e($document['original_name']) ?></a></li>
                <?php endforeach; ?>
            </ul>
            <form id="document-form" method="post" enctype="multipart/form-data">
                <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="action" value="document">
                <input type="hidden" name="application_id" value="<?= $applicationId ?>">
                <input class="form-control mb-2" type="file" name="document" required>
                <button class="btn btn-outline-dark btn-sm" type="submit">Upload</button>
            </form>
        </section>
    </div>
</div>

<div class="row g-4 mt-1">
    <div class="col-lg-6">
        <section class="card-panel">
            <h2 class="h5">Interview dates</h2>
            <ul id="interview-list" class="list-unstyled">
                <?php foreach ($interviews as $interview): ?>
                    <li class="mb-2"><strong><?= e(fmt_dt($interview['scheduled_at'])) ?></strong>
                        <?= $interview['interview_type'] ? ' · ' . e($interview['interview_type']) : '' ?>
                        <?php if ($interview['prep_notes']): ?><br><?= e($interview['prep_notes']) ?><?php endif; ?>
                    </li>
                <?php endforeach; ?>
            </ul>
            <form id="interview-form" method="post" class="row g-2">
                <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="action" value="interview">
                <input type="hidden" name="application_id" value="<?= $applicationId ?>">
                <div class="col-md-6"><input class="form-control" type="datetime-local" name="scheduled_at" required></div>
                <div class="col-md-6"><input class="form-control" name="interview_type" placeholder="Phone, technical, onsite"></div>
                <div class="col-12"><textarea class="form-control" name="prep_notes" rows="2" placeholder="Preparation notes"></textarea></div>
                <div class="col-12"><button class="btn btn-dark btn-sm" type="submit">Add interview</button></div>
            </form>
        </section>
    </div>
    <div class="col-lg-6">
        <section class="card-panel">
            <h2 class="h5">Notes</h2>
            <ul id="note-list" class="list-unstyled">
                <?php foreach ($notes as $note): ?>
                    <li class="mb-2"><?= e($note['body']) ?><br><span class="text-secondary"><?= e(fmt_dt($note['created_at'])) ?></span></li>
                <?php endforeach; ?>
            </ul>
            <form id="note-form" method="post">
                <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="action" value="note">
                <input type="hidden" name="application_id" value="<?= $applicationId ?>">
                <textarea class="form-control mb-2" name="body" rows="3" required></textarea>
                <button class="btn btn-dark btn-sm" type="submit">Add note</button>
            </form>
        </section>
    </div>
</div>
<?php
render_footer();
