<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

render_page('Analytics', 'analytics', 'analytics', [
    'analytics' => analytics_for_user($user['id']),
]);
