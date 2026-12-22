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

render_page('Offers', 'offers', 'offers', [
    'offers' => $offers,
]);
