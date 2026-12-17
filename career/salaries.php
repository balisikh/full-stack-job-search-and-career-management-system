<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$rows = all_rows(
    'SELECT a.id, a.salary_expected, a.salary_offered, a.salary_currency, a.stage,
            v.title, v.salary_min, v.salary_max, v.salary_currency AS vacancy_currency, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ?
     ORDER BY a.updated_at DESC',
    [$user['id']]
);
$offered = array_values(array_filter(array_map(fn ($row) => $row['salary_offered'], $rows)));
$average = $offered ? array_sum(array_map('floatval', $offered)) / count($offered) : null;

render_header('Salaries', 'salaries');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Compensation</p>
        <h1>Salary tracking</h1>
    </div>
</div>
<section class="stat-grid mb-4">
    <article><span>Roles tracked</span><strong><?= count($rows) ?></strong></article>
    <article><span>With an offer</span><strong><?= count($offered) ?></strong></article>
    <article><span>Average offer</span><strong><?= e($average ? money((string) $average) : '—') ?></strong></article>
</section>
<div class="table-responsive card-panel">
    <table class="table align-middle mb-0">
        <thead>
        <tr>
            <th>Role</th>
            <th>Company</th>
            <th>Posted range</th>
            <th>Expected</th>
            <th>Offered</th>
            <th>Stage</th>
        </tr>
        </thead>
        <tbody>
        <?php if (!$rows): ?>
            <tr><td colspan="6" class="text-secondary">Salary figures appear after you track an application.</td></tr>
        <?php endif; ?>
        <?php foreach ($rows as $row): ?>
            <tr>
                <td><a href="application.php?id=<?= (int) $row['id'] ?>"><?= e($row['title']) ?></a></td>
                <td><?= e($row['company_name']) ?></td>
                <td><?= e(money($row['salary_min'], $row['vacancy_currency'])) ?> – <?= e(money($row['salary_max'], $row['vacancy_currency'])) ?></td>
                <td><?= e(money($row['salary_expected'], $row['salary_currency'])) ?></td>
                <td><?= e(money($row['salary_offered'], $row['salary_currency'])) ?></td>
                <td><?= e(stages()[$row['stage']] ?? $row['stage']) ?></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
</div>
<?php
render_footer();
