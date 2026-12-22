<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

render_page('Weekly review', 'review', 'review', [
    'review' => weekly_review($user['id']),
]);
