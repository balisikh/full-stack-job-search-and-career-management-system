<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect('index.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');

    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
        $error = 'Use your name, a valid email, and a password of at least 8 characters.';
    } else {
        try {
            $statement = db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
            $statement->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
            $_SESSION['user_id'] = (int) db()->lastInsertId();
            $_SESSION['user_name'] = $name;
            $_SESSION['user_email'] = $email;
            redirect('index.php');
        } catch (PDOException $exception) {
            $error = str_contains($exception->getMessage(), 'Duplicate')
                ? 'An account with that email already exists.'
                : 'MySQL is not ready. Run php career/setup.php after the database is started.';
        }
    }
}

ob_start();
render_view('register-form', ['error' => $error]);
render_auth_page('Register', ob_get_clean());
