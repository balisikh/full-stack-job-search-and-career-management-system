<?php

declare(strict_types=1);

function calendar_events(int $userId, DateTimeInterface $start, DateTimeInterface $end): array
{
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
        [
            $userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s'),
            $userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s'),
            $userId, $start->format('Y-m-d H:i:s'), $end->format('Y-m-d H:i:s'),
        ]
    );

    $events = [];
    foreach ($rows as $row) {
        $events[date('Y-m-d', strtotime($row['event_at']))][] = $row;
    }

    return $events;
}

function render_calendar(int $userId, string $month): void
{
    $start = new DateTime($month . '-01');
    $end = (clone $start)->modify('last day of this month')->setTime(23, 59, 59);
    $events = calendar_events($userId, $start, $end);
    $cursor = (clone $start)->modify('-' . ((int) $start->format('N') - 1) . ' days');
    $days = [];

    for ($i = 0; $i < 42; $i++) {
        $key = $cursor->format('Y-m-d');
        $days[] = [
            'label' => $cursor->format('j'),
            'outside' => $cursor->format('Y-m') !== $start->format('Y-m'),
            'events' => $events[$key] ?? [],
        ];
        $cursor->modify('+1 day');
    }

    render_view('calendar-month', [
        'prev' => (clone $start)->modify('-1 month')->format('Y-m'),
        'next' => (clone $start)->modify('+1 month')->format('Y-m'),
        'monthLabel' => $start->format('F Y'),
        'days' => $days,
    ]);
}

function render_week(int $userId, string $weekStart): void
{
    $start = new DateTime($weekStart);
    if ($start->format('N') !== '1') {
        $start->modify('monday this week');
    }
    $end = (clone $start)->modify('+6 days')->setTime(23, 59, 59);
    $events = calendar_events($userId, $start, $end);
    $cursor = clone $start;
    $days = [];

    for ($i = 0; $i < 7; $i++) {
        $key = $cursor->format('Y-m-d');
        $days[] = [
            'label' => $cursor->format('D j M'),
            'events' => $events[$key] ?? [],
        ];
        $cursor->modify('+1 day');
    }

    render_view('calendar-week', [
        'prev' => (clone $start)->modify('-7 days')->format('Y-m-d'),
        'next' => (clone $start)->modify('+7 days')->format('Y-m-d'),
        'weekLabel' => $start->format('j M Y'),
        'days' => $days,
    ]);
}

function capture_calendar(int $userId, string $month, string $week): string
{
    ob_start();
    if ($week !== '') {
        render_week($userId, $week);
    } else {
        render_calendar($userId, $month);
    }

    return (string) ob_get_clean();
}
