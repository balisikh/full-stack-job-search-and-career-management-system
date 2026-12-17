<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$month = (string) ($_GET['month'] ?? date('Y-m'));
if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
    $month = date('Y-m');
}

if (isset($_GET['partial'])) {
    render_calendar($user['id'], $month);
    exit;
}

render_header('Calendar', 'calendar');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Schedule</p>
        <h1>Calendar</h1>
    </div>
</div>
<div id="calendar"><?php render_calendar($user['id'], $month); ?></div>
<?php
render_footer();

function render_calendar(int $userId, string $month): void
{
    $start = new DateTime($month . '-01');
    $end = (clone $start)->modify('last day of this month')->setTime(23, 59, 59);
    $prev = (clone $start)->modify('-1 month')->format('Y-m');
    $next = (clone $start)->modify('+1 month')->format('Y-m');
    $events = [];

    $rows = all_rows(
        'SELECT i.scheduled_at AS event_at, "Interview" AS kind, v.title, a.id
         FROM interviews i
         JOIN applications a ON a.id = i.application_id
         JOIN vacancies v ON v.id = a.vacancy_id
         WHERE a.user_id = ? AND i.scheduled_at BETWEEN ? AND ?
         UNION ALL
         SELECT a.follow_up_at, "Follow-up", v.title, a.id
         FROM applications a JOIN vacancies v ON v.id = a.vacancy_id
         WHERE a.user_id = ? AND a.follow_up_at BETWEEN ? AND ?
         UNION ALL
         SELECT a.assessment_deadline, "Assessment", v.title, a.id
         FROM applications a JOIN vacancies v ON v.id = a.vacancy_id
         WHERE a.user_id = ? AND a.assessment_deadline BETWEEN ? AND ?
         ORDER BY event_at',
        [$userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s'), $userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s'), $userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s')]
    );
    foreach ($rows as $row) {
        $events[date('Y-m-d', strtotime($row['event_at']))][] = $row;
    }

    $cursor = (clone $start)->modify('-' . ((int) $start->format('N') - 1) . ' days');
    echo '<div class="d-flex justify-content-between align-items-center mb-3">';
    echo '<a class="btn btn-outline-dark btn-sm" data-calendar href="calendar.php?month=' . e($prev) . '">Previous</a>';
    echo '<h2 class="h4 mb-0">' . e($start->format('F Y')) . '</h2>';
    echo '<a class="btn btn-outline-dark btn-sm" data-calendar href="calendar.php?month=' . e($next) . '">Next</a>';
    echo '</div><div class="calendar-grid">';
    foreach (['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as $label) {
        echo '<div class="calendar-label">' . $label . '</div>';
    }
    for ($i = 0; $i < 42; $i++) {
        $key = $cursor->format('Y-m-d');
        $outside = $cursor->format('Y-m') !== $start->format('Y-m');
        echo '<div class="calendar-day' . ($outside ? ' outside' : '') . '"><strong>' . $cursor->format('j') . '</strong>';
        foreach ($events[$key] ?? [] as $event) {
            echo '<a class="calendar-event" href="application.php?id=' . (int) $event['id'] . '">' . e($event['kind']) . ': ' . e($event['title']) . '</a>';
        }
        echo '</div>';
        $cursor->modify('+1 day');
    }
    echo '</div>';
}
