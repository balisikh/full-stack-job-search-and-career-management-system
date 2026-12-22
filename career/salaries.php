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

render_page('Salaries', 'salaries', 'salaries', [
    'rows' => $rows,
    'offered' => $offered,
    'average' => $average,
]);
