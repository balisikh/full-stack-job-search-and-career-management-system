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

render_page('Dashboard', 'dashboard', 'dashboard', [
    'byStage' => $byStage,
    'active' => $active,
    'offers' => (int) ($byStage['offer'] ?? 0) + (int) ($byStage['accepted'] ?? 0),
    'averageOffer' => $salary['avg_offered'] ? money((string) $salary['avg_offered']) : '—',
    'interviews' => $interviews,
    'followUps' => $followUps,
    'assessments' => $assessments,
    'total' => array_sum($byStage),
]);
