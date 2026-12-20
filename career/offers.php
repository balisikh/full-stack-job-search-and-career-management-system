<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$offers = all_rows(
    'SELECT a.*, v.title, v.location, c.name AS company_name
     FROM applications a
     JOIN vacancies v ON v.id = a.vacancy_id
     JOIN companies c ON c.id = v.company_id
     WHERE a.user_id = ?
       AND (a.stage IN ("offer", "accepted") OR a.salary_offered IS NOT NULL OR a.offer_deadline IS NOT NULL)
     ORDER BY a.updated_at DESC',
    [$user['id']]
);

render_header('Offers', 'offers');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Comparison</p>
        <h1>Offers</h1>
        <p class="text-secondary mb-0">Compare salary, workplace, notice period, and offer deadlines.</p>
    </div>
</div>
<div class="table-responsive card-panel">
    <table class="table align-middle mb-0">
        <thead>
        <tr>
            <th>Role</th>
            <th>Company</th>
            <th>Stage</th>
            <th>Offer salary</th>
            <th>Location</th>
            <th>Workplace</th>
            <th>Type</th>
            <th>Notice</th>
            <th>Sponsorship</th>
            <th>Deadline</th>
            <th>Notes</th>
        </tr>
        </thead>
        <tbody>
        <?php if (!$offers): ?>
            <tr><td colspan="11" class="text-secondary">No offers to compare yet. Move a role to Offer, or add an offered salary.</td></tr>
        <?php endif; ?>
        <?php foreach ($offers as $offer): ?>
            <tr>
                <td><a href="application.php?id=<?= (int) $offer['id'] ?>"><?= e($offer['title']) ?></a></td>
                <td><?= e($offer['company_name']) ?></td>
                <td><?= e(stages()[$offer['stage']] ?? $offer['stage']) ?></td>
                <td><?= e(money($offer['salary_offered'], $offer['salary_currency'])) ?></td>
                <td><?= e($offer['location'] ?: '—') ?></td>
                <td><?= e(workplaces()[$offer['workplace'] ?? ''] ?? '—') ?></td>
                <td><?= e(employment_types()[$offer['employment_type'] ?? ''] ?? '—') ?></td>
                <td><?= e($offer['notice_period'] ?: '—') ?></td>
                <td><?= e(sponsorship_options()[$offer['sponsorship'] ?? ''] ?? '—') ?></td>
                <td><?= e(fmt_dt($offer['offer_deadline'])) ?></td>
                <td><?= e($offer['offer_notes'] ?: '—') ?></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
</div>
<?php
render_footer();
