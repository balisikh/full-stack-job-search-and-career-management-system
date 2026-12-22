<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $saved = save_goal($user['id'], $_POST);
    flash($saved ? 'success' : 'danger', $saved ? 'Goal saved.' : 'A goal needs a title and a target of at least 1.');
    redirect('goals.php');
}

render_page('Goals', 'goals', 'goals', [
    'goals' => goals_for_user($user['id']),
]);
