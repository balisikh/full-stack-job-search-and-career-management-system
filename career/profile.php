<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    save_profile($user['id'], $_POST);
    flash('success', 'Profile saved.');
    redirect('profile.php');
}

render_page('Profile', 'profile', 'profile', [
    'profile' => profile_for_user($user['id']),
]);
