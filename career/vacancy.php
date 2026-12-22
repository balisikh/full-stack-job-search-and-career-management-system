<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$vacancy = one_row(
    'SELECT v.*, c.name AS company_name,
            (SELECT a.id FROM applications a WHERE a.vacancy_id = v.id AND a.user_id = v.user_id LIMIT 1) AS application_id
     FROM vacancies v
     JOIN companies c ON c.id = v.company_id
     WHERE v.id = ? AND v.user_id = ?',
    [(int) ($_GET['id'] ?? 0), $user['id']]
);
if (!$vacancy) {
    http_response_code(404);
    exit('Vacancy not found.');
}

render_page($vacancy['title'], 'vacancies', 'vacancy', [
    'vacancy' => $vacancy,
]);
