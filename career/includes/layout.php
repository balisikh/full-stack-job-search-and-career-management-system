<?php

declare(strict_types=1);

function render_header(string $title, string $active = ''): void
{
    $user = current_user();
    $items = [
        'dashboard' => ['index.php', 'Dashboard'],
        'today' => ['today.php', 'Today'],
        'applications' => ['applications.php', 'Applications'],
        'vacancies' => ['vacancies.php', 'Vacancies'],
        'companies' => ['companies.php', 'Companies'],
        'contacts' => ['contacts.php', 'Contacts'],
        'calendar' => ['calendar.php', 'Calendar'],
        'offers' => ['offers.php', 'Offers'],
        'salaries' => ['salaries.php', 'Salaries'],
    ];
    ?>
    <!DOCTYPE html>
    <html lang="en-GB">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title><?= e($title) ?> · Job Search &amp; Career Management</title>
        <link rel="icon" href="assets/img/logo.svg" type="image/svg+xml">
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <link rel="stylesheet" href="assets/css/app.css">
    </head>
    <body>
    <nav class="navbar navbar-expand-lg sticky-top app-nav">
        <div class="container-xl">
            <a class="navbar-brand" href="index.php">
                <img src="assets/img/logo.svg" width="36" height="36" alt="">
                <span class="brand-text">
                    <strong>Job Search</strong>
                    <small>United Kingdom</small>
                </span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Open menu">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="nav">
                <ul class="navbar-nav mx-auto">
                    <?php foreach ($items as $key => [$href, $label]): ?>
                        <li class="nav-item">
                            <a class="nav-link <?= $active === $key ? 'active' : '' ?>" href="<?= e($href) ?>" <?= $active === $key ? 'aria-current="page"' : '' ?>><?= e($label) ?></a>
                        </li>
                    <?php endforeach; ?>
                </ul>
                <?php if ($user): ?>
                    <div class="nav-user">
                        <span class="user-chip"><?= e($user['name']) ?></span>
                        <a class="sign-out" href="logout.php">Sign out</a>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </nav>
    <main class="container-xl py-4">
        <?php foreach (take_flashes() as $flash): ?>
            <div class="alert alert-<?= e($flash['type']) ?>"><?= e($flash['message']) ?></div>
        <?php endforeach; ?>
    <?php
}

function render_footer(): void
{
    ?>
    </main>
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script>window.CSRF_TOKEN = <?= json_encode(csrf_token()) ?>;</script>
    <script src="assets/js/app.js"></script>
    </body>
    </html>
    <?php
}

function render_auth_page(string $title, string $body): void
{
    ?>
    <!DOCTYPE html>
    <html lang="en-GB">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title><?= e($title) ?> · Job Search &amp; Career Management</title>
        <link rel="icon" href="assets/img/logo.svg" type="image/svg+xml">
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <link rel="stylesheet" href="assets/css/app.css">
    </head>
    <body class="auth-body">
    <main class="auth-card card">
        <div class="card-body">
            <a class="auth-brand" href="login.php">
                <img src="assets/img/logo.svg" width="44" height="44" alt="">
                <span>Job Search <small>United Kingdom</small></span>
            </a>
            <?= $body ?>
        </div>
    </main>
    </body>
    </html>
    <?php
}

function stage_class(string $stage): string
{
    return match ($stage) {
        'applied' => 'text-bg-primary',
        'screening' => 'text-bg-info',
        'interview' => 'text-bg-warning',
        'assessment' => 'text-bg-dark',
        'offer', 'accepted' => 'text-bg-success',
        'rejected' => 'text-bg-danger',
        default => 'text-bg-secondary',
    };
}

function render_application_results(array $applications): void
{
    ?>
    <div class="tab-content">
        <div class="tab-pane fade show active" id="kanban-pane">
            <div class="kanban">
                <?php foreach (stages() as $key => $label): ?>
                    <?php $column = array_values(array_filter($applications, fn ($app) => $app['stage'] === $key)); ?>
                    <section class="kanban-col" data-stage="<?= e($key) ?>">
                        <header>
                            <h2><?= e($label) ?></h2>
                            <span><?= count($column) ?></span>
                        </header>
                        <div class="kanban-drop">
                            <?php foreach ($column as $app): ?>
                                <article class="kanban-card" draggable="true" data-id="<?= (int) $app['id'] ?>">
                                    <a href="application.php?id=<?= (int) $app['id'] ?>"><?= e($app['title']) ?></a>
                                    <p><?= e($app['company_name']) ?></p>
                                    <p class="meta">
                                        <?= e(money($app['salary_offered'] ?: $app['salary_expected'], $app['salary_currency'])) ?>
                                        <?php if ($app['next_interview']): ?> · Interview <?= e(fmt_dt($app['next_interview'])) ?><?php endif; ?>
                                        <?php if ($app['follow_up_at']): ?> · Follow up <?= e(fmt_dt($app['follow_up_at'])) ?><?php endif; ?>
                                        <?php if ($app['assessment_deadline']): ?> · Assessment <?= e(fmt_dt($app['assessment_deadline'])) ?><?php endif; ?>
                                    </p>
                                </article>
                            <?php endforeach; ?>
                        </div>
                    </section>
                <?php endforeach; ?>
            </div>
        </div>
        <div class="tab-pane fade" id="list-pane">
            <div class="table-responsive card-panel">
                <table class="table align-middle mb-0">
                    <thead>
                    <tr>
                        <th>Role</th>
                        <th>Company</th>
                        <th>Stage</th>
                        <th>Salary</th>
                        <th>Next date</th>
                    </tr>
                    </thead>
                    <tbody>
                    <?php if (!$applications): ?>
                        <tr><td colspan="5" class="text-secondary">No applications match this search.</td></tr>
                    <?php endif; ?>
                    <?php foreach ($applications as $app): ?>
                        <tr>
                            <td><a href="application.php?id=<?= (int) $app['id'] ?>"><?= e($app['title']) ?></a></td>
                            <td><?= e($app['company_name']) ?></td>
                            <td><span class="badge <?= stage_class($app['stage']) ?>"><?= e(stages()[$app['stage']]) ?></span></td>
                            <td><?= e(money($app['salary_offered'] ?: $app['salary_expected'], $app['salary_currency'])) ?></td>
                            <td><?= e(fmt_dt($app['next_interview'] ?: $app['follow_up_at'] ?: $app['assessment_deadline'])) ?></td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <?php
}
