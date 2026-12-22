<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$month = (string) ($_GET['month'] ?? date('Y-m'));
if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
    $month = date('Y-m');
}
$week = (string) ($_GET['week'] ?? '');
if ($week !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $week)) {
    $week = '';
}

if (isset($_GET['partial'])) {
    if ($week !== '') {
        render_week($user['id'], $week);
    } else {
        render_calendar($user['id'], $month);
    }
    exit;
}

render_page('Calendar', 'calendar', 'calendar', [
    'calendarHtml' => capture_calendar($user['id'], $month, $week),
]);
