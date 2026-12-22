<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $action = (string) ($_POST['action'] ?? '');
    if ($action === 'create') {
        $saved = save_reminder($user['id'], $_POST);
        flash($saved ? 'success' : 'danger', $saved ? 'Reminder saved.' : 'A reminder needs a title and a due date.');
    } elseif ($action === 'toggle') {
        set_reminder_done($user['id'], (int) ($_POST['reminder_id'] ?? 0), (string) ($_POST['done'] ?? '') === '1');
    }
    redirect('reminders.php');
}

render_page('Reminders', 'reminders', 'reminders', [
    'reminders' => reminders_for_user($user['id']),
    'applications' => fetch_applications($user['id'], []),
]);
