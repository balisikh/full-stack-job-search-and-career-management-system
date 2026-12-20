<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$id = $user['id'];

$overdue = all_rows(
    'SELECT a.id, a.follow_up_at, v.title, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND a.follow_up_at IS NOT NULL AND a.follow_up_at < NOW()
       AND a.stage NOT IN ("accepted", "rejected", "withdrawn")
     ORDER BY a.follow_up_at ASC',
    [$id]
);
$interviews = all_rows(
    'SELECT a.id, i.scheduled_at, v.title, c.name AS company_name
     FROM interviews i
     JOIN applications a ON a.id = i.application_id
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND i.scheduled_at BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 48 HOUR)
     ORDER BY i.scheduled_at ASC',
    [$id]
);
$dueToday = all_rows(
    'SELECT a.id, a.assessment_deadline, v.title, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND a.assessment_deadline IS NOT NULL
       AND (a.assessment_deadline < NOW() OR DATE(a.assessment_deadline) = CURDATE())
       AND a.stage NOT IN ("accepted", "rejected", "withdrawn")
     ORDER BY a.assessment_deadline ASC',
    [$id]
);
$quiet = all_rows(
    'SELECT a.id, a.updated_at, a.stage, v.title, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ? AND a.stage IN ("applied", "screening", "interview")
       AND a.updated_at < DATE_SUB(NOW(), INTERVAL 14 DAY)
     ORDER BY a.updated_at ASC',
    [$id]
);

render_header('Today', 'today');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Daily list</p>
        <h1>Today</h1>
        <p class="text-secondary mb-0">Overdue follow-ups, interviews in the next 48 hours, assessments due today, and quiet applications.</p>
    </div>
</div>
<div class="row g-4">
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Overdue follow-ups</h2>
            <?php if (!$overdue): ?><p class="text-secondary mb-0">No overdue follow-ups.</p><?php endif; ?>
            <?php foreach ($overdue as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e($item['company_name']) ?> · <?= e(fmt_dt($item['follow_up_at'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Interviews in the next 48 hours</h2>
            <?php if (!$interviews): ?><p class="text-secondary mb-0">No interviews in the next 48 hours.</p><?php endif; ?>
            <?php foreach ($interviews as $item): ?>
                <p class="mb-2"><a href="prep.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e($item['company_name']) ?> · <?= e(fmt_dt($item['scheduled_at'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Assessments due today</h2>
            <?php if (!$dueToday): ?><p class="text-secondary mb-0">No assessments due today.</p><?php endif; ?>
            <?php foreach ($dueToday as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e($item['company_name']) ?> · <?= e(fmt_dt($item['assessment_deadline'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="col-lg-6">
        <section class="card-panel h-100">
            <h2 class="h5">Quiet applications</h2>
            <?php if (!$quiet): ?><p class="text-secondary mb-0">No applied, screening, or interview roles have been quiet for 14 days.</p><?php endif; ?>
            <?php foreach ($quiet as $item): ?>
                <p class="mb-2"><a href="application.php?id=<?= (int) $item['id'] ?>"><?= e($item['title']) ?></a><br>
                    <span class="text-secondary"><?= e($item['company_name']) ?> · <?= e(stages()[$item['stage']] ?? $item['stage']) ?> · last updated <?= e(fmt_dt($item['updated_at'])) ?></span></p>
            <?php endforeach; ?>
        </section>
    </div>
</div>
<?php
render_footer();
