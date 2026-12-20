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

$interviews = all_rows('SELECT * FROM interviews WHERE application_id = ? ORDER BY scheduled_at', [$applicationId]);
$contacts = all_rows('SELECT * FROM contacts WHERE user_id = ? AND company_id = ? ORDER BY name', [$user['id'], $application['company_id']]);
$company = one_row('SELECT notes FROM companies WHERE id = ? AND user_id = ?', [$application['company_id'], $user['id']]);
$answers = [];
foreach (all_rows('SELECT prompt_key, body FROM prep_notes WHERE application_id = ? AND user_id = ?', [$applicationId, $user['id']]) as $note) {
    $answers[$note['prompt_key']] = $note['body'];
}

render_header('Interview prep', 'applications');
?>
<div class="page-head">
    <div>
        <p class="eyebrow"><?= e($application['company_name']) ?></p>
        <h1>Prep: <?= e($application['title']) ?></h1>
    </div>
    <a class="btn btn-outline-dark" href="application.php?id=<?= $applicationId ?>">Back to application</a>
</div>
<div class="row g-4">
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Interviews</h2>
            <?php if (!$interviews): ?><p class="text-secondary mb-0">No interviews scheduled yet.</p><?php endif; ?>
            <?php foreach ($interviews as $interview): ?>
                <p class="mb-2"><?= e(fmt_dt($interview['scheduled_at'])) ?><?= $interview['interview_type'] ? ' · ' . e($interview['interview_type']) : '' ?></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Company and contacts</h2>
            <p class="text-secondary"><?= e($company['notes'] ?? 'No company notes yet.') ?></p>
            <?php if (!$contacts): ?><p class="text-secondary mb-0">No contacts linked to this company.</p><?php endif; ?>
            <?php foreach ($contacts as $contact): ?>
                <p class="mb-1"><?= e($contact['name']) ?><?= $contact['role_title'] ? ' · ' . e($contact['role_title']) : '' ?><?= $contact['email'] ? ' · ' . e($contact['email']) : '' ?></p>
            <?php endforeach; ?>
        </section>
    </div>
</div>
<section class="card-panel mt-4">
    <h2 class="h5">STAR prompts</h2>
    <form method="post" class="row g-3">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="application_id" value="<?= $applicationId ?>">
        <?php foreach (prep_prompts() as $key => [$label, $hint]): ?>
            <div class="col-12">
                <label class="form-label" for="<?= e($key) ?>"><?= e($label) ?></label>
                <p class="text-secondary small mb-1"><?= e($hint) ?></p>
                <textarea class="form-control" id="<?= e($key) ?>" name="<?= e($key) ?>" rows="4"><?= e($answers[$key] ?? '') ?></textarea>
            </div>
        <?php endforeach; ?>
        <div class="col-12">
            <button class="btn btn-dark" type="submit">Save prep notes</button>
        </div>
    </form>
</section>
<?php
render_footer();
