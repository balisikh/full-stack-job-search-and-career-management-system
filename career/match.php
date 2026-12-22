<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$profile = profile_for_user($user['id']);
$skills = profile_skills($profile);
$vacancies = all_rows(
    'SELECT v.id, v.title, v.description, c.name AS company_name
     FROM vacancies v
     JOIN companies c ON c.id = v.company_id
     WHERE v.user_id = ?
     ORDER BY v.created_at DESC',
    [$user['id']]
);
$selectedVacancy = (int) ($_GET['vacancy_id'] ?? 0);
$text = trim((string) ($_GET['text'] ?? ''));
if ($text === '' && $selectedVacancy > 0) {
    foreach ($vacancies as $vacancy) {
        if ((int) $vacancy['id'] === $selectedVacancy) {
            $text = (string) ($vacancy['description'] ?? '');
            break;
        }
    }
}

render_page('Match', 'match', 'match', [
    'skills' => $skills,
    'vacancies' => $vacancies,
    'selectedVacancy' => $selectedVacancy,
    'text' => $text,
    'result' => match_skills($skills, $text),
    'catalog' => catalog_jobs(),
]);
