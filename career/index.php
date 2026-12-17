<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$id = $user['id'];

$counts = all_rows(
    'SELECT stage, COUNT(*) AS total FROM applications WHERE user_id = ? GROUP BY stage',
    [$id]
);
$byStage = [];
foreach ($counts as $row) {
    $byStage[$row['stage']] = (int) $row['total'];
}
$active = 0;
foreach (['saved', 'applied', 'screening', 'interview', 'assessment', 'offer'] as $stage) {
    $active += $byStage[$stage] ?? 0;
}

$salary = one_row(
    'SELECT AVG(salary_offered) AS avg_offered, MAX(salary_offered) AS max_offered
     FROM applications WHERE user_id = ? AND salary_offered IS NOT NULL',
    [$id]
);
$interviews = all_rows(
    'SELECT i.scheduled_at, i.interview_type, v.title, c.name AS company_name, a.id
     FROM interviews i
     JOIN applications a ON a.id = i.application_id
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND i.scheduled_at >= NOW()
     ORDER BY i.scheduled_at ASC LIMIT 6',
    [$id]
);
$followUps = all_rows(
    'SELECT a.id, a.follow_up_at, v.title, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND a.follow_up_at IS NOT NULL
       AND a.stage NOT IN ("accepted", "rejected", "withdrawn")
     ORDER BY a.follow_up_at ASC LIMIT 6',
    [$id]
);
$assessments = all_rows(
    'SELECT a.id, a.assessment_deadline, v.title, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND a.assessment_deadline IS NOT NULL
       AND a.stage NOT IN ("accepted", "rejected", "withdrawn")
     ORDER BY a.assessment_deadline ASC LIMIT 6',
    [$id]
);
$total = array_sum($byStage);

render_header('Dashboard', 'dashboard');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Candidate workspace</p>
        <h1>Your search, in one pipeline</h1>
    </div>
    <a class="btn btn-dark" href="applications.php">Track a job</a>
</div>

<section class="stat-grid">
    <article><span>Active applications</span><strong><?= $active ?></strong></article>
    <article><span>Interviews ahead</span><strong><?= count($interviews) ?></strong></article>
    <article><span>Offers</span><strong><?= (int) ($byStage['offer'] ?? 0) + (int) ($byStage['accepted'] ?? 0) ?></strong></article>
    <article><span>Average offer</span><strong><?= e($salary['avg_offered'] ? money((string) $salary['avg_offered']) : '—') ?></strong></article>
</section>

<section class="card-panel mt-4">
    <h2 class="h5">Application statistics</h2>
    <?php if ($total === 0): ?>
        <p class="text-secondary mb-0">Stages will appear here after you track a vacancy.</p>
    <?php else: ?>
        <?php foreach (stages() as $key => $label): ?>
            <?php $count = $byStage[$key] ?? 0; ?>
            <div class="stage-row">
                <span><?= e($label) ?></span>
                <div class="stage-bar"><span style="width: <?= $total ? (int) round($count / $total * 100) : 0 ?>%"></span></div>
                <strong><?= $count ?></strong>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</section>

<div class="row g-4 mt-1">
    <div class="col-lg-4">
        <section class="card-panel h-100">
            <h2 class="h5">Interview dates</h2>
            <?php if (!$interviews): ?><p class="text-secondary mb-0">Nothing scheduled.</p><?php endif; ?>
            <?php foreach ($interviews as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e($item['company_name']) ?> · <?= e(fmt_dt($item['scheduled_at'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-4">
        <section class="card-panel h-100">
            <h2 class="h5">Follow-ups</h2>
            <?php if (!$followUps): ?><p class="text-secondary mb-0">No follow-ups yet.</p><?php endif; ?>
            <?php foreach ($followUps as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e(fmt_dt($item['follow_up_at'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-4">
        <section class="card-panel h-100">
            <h2 class="h5">Assessment deadlines</h2>
            <?php if (!$assessments): ?><p class="text-secondary mb-0">No assessments due.</p><?php endif; ?>
            <?php foreach ($assessments as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e(fmt_dt($item['assessment_deadline'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
</div>
<?php
render_footer();
