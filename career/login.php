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
?>
<h1 class="h3">Sign in</h1>
<p class="text-secondary">Track applications, interviews, and follow-ups for your own search.</p>
<?php if ($error): ?><div class="alert alert-danger"><?= e($error) ?></div><?php endif; ?>
<form method="post" class="vstack gap-3">
    <div>
        <label class="form-label" for="email">Email</label>
        <input class="form-control" id="email" name="email" type="email" required>
    </div>
    <div>
        <label class="form-label" for="password">Password</label>
        <input class="form-control" id="password" name="password" type="password" required>
    </div>
    <button class="btn btn-dark" type="submit">Sign in</button>
</form>
<p class="mt-3 mb-0">No account? <a href="register.php">Register</a></p>
<?php
render_auth_page('Sign in', ob_get_clean());
