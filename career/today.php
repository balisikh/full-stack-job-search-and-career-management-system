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
$reminders = all_rows(
    'SELECT title, due_at FROM reminders
     WHERE user_id = ? AND done = 0 AND due_at <= DATE_ADD(CURDATE(), INTERVAL 1 DAY)
     ORDER BY due_at ASC',
    [$id]
);

render_page('Today', 'today', 'today', [
    'overdue' => $overdue,
    'interviews' => $interviews,
    'dueToday' => $dueToday,
    'quiet' => $quiet,
    'reminders' => $reminders,
    'goals' => current_goals($id),
]);
