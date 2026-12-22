<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect('index.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');
    $user = null;
    try {
        $user = one_row('SELECT * FROM users WHERE email = ?', [$email]);
    } catch (PDOException) {
        $error = 'MySQL is not ready. Run php career/setup.php after the database is started.';
    }

    if ($error === '' && (!$user || !password_verify($password, $user['password_hash']))) {
        $error = 'Email or password is incorrect.';
    } elseif ($error === '') {
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_email'] = $user['email'];
        redirect('index.php');
    }
}

ob_start();
render_view('login-form', ['error' => $error]);
render_auth_page('Sign in', ob_get_clean());
