<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $title = trim((string) ($_POST['title'] ?? ''));
    $company = trim((string) ($_POST['company_name'] ?? ''));
    if ($title === '' || $company === '') {
        flash('danger', 'A vacancy needs a title and a company.');
    } else {
        create_vacancy($user['id'], $_POST);
        flash('success', 'Vacancy saved.');
    }
    redirect('vacancies.php');
}

$query = trim((string) ($_GET['q'] ?? ''));
$sql = 'SELECT v.*, c.name AS company_name,
               (SELECT a.id FROM applications a WHERE a.vacancy_id = v.id AND a.user_id = v.user_id LIMIT 1) AS application_id
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id
        WHERE v.user_id = ?';
$params = [$user['id']];
if ($query !== '') {
    $sql .= ' AND (v.title LIKE ? OR c.name LIKE ? OR v.location LIKE ?)';
    $like = '%' . $query . '%';
    array_push($params, $like, $like, $like);
}
$sql .= ' ORDER BY v.created_at DESC';
$vacancies = all_rows($sql, $params);

if (isset($_GET['partial'])) {
    render_vacancies($vacancies);
    exit;
}

render_header('Vacancies', 'vacancies');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Open roles</p>
        <h1>Job vacancies</h1>
    </div>
</div>
<div class="row g-4">
    <div class="col-lg-4">
        <form method="post" class="card-panel vstack gap-3">
            <h2 class="h5 mb-0">Add a vacancy</h2>
            <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
            <input class="form-control" name="title" placeholder="Job title" required>
            <input class="form-control" name="company_name" placeholder="Company" required>
            <input class="form-control" name="location" placeholder="London, Manchester, or Remote">
            <input class="form-control" name="job_url" type="url" placeholder="https://">
            <div class="row g-2">
                <div class="col"><input class="form-control" name="salary_min" type="number" min="0" placeholder="Min salary (£)"></div>
                <div class="col"><input class="form-control" name="salary_max" type="number" min="0" placeholder="Max salary (£)"></div>
            </div>
            <textarea class="form-control" name="description" rows="4" placeholder="Description"></textarea>
            <button class="btn btn-dark" type="submit">Save vacancy</button>
        </form>
    </div>
    <div class="col-lg-8">
        <form class="mb-3" method="get" action="vacancies.php" data-live-filter="#vacancy-results">
            <input class="form-control" name="q" value="<?= e($query) ?>" placeholder="Search vacancies">
        </form>
        <div id="vacancy-results"><?php render_vacancies($vacancies); ?></div>
    </div>
</div>
<?php
render_footer();

function render_vacancies(array $vacancies): void
{
    if (!$vacancies) {
        echo '<p class="text-secondary">No vacancies yet.</p>';
        return;
    }
    echo '<div class="vstack gap-3">';
    foreach ($vacancies as $vacancy) {
        echo '<article class="card-panel">';
        echo '<div class="d-flex justify-content-between gap-3">';
        echo '<div><h2 class="h5 mb-1">' . e($vacancy['title']) . '</h2>';
        echo '<p class="mb-1">' . e($vacancy['company_name']);
        if ($vacancy['location']) {
            echo ' · ' . e($vacancy['location']);
        }
        echo '</p><p class="text-secondary mb-0">' . e(money($vacancy['salary_min'], $vacancy['salary_currency'])) . ' – ' . e(money($vacancy['salary_max'], $vacancy['salary_currency'])) . '</p></div>';
        if ($vacancy['application_id']) {
            echo '<a class="btn btn-outline-dark btn-sm" href="application.php?id=' . (int) $vacancy['application_id'] . '">Open application</a>';
        } else {
            echo '<form method="post" action="applications.php"><input type="hidden" name="csrf" value="' . e(csrf_token()) . '"><input type="hidden" name="action" value="start"><input type="hidden" name="vacancy_id" value="' . (int) $vacancy['id'] . '"><button class="btn btn-dark btn-sm" type="submit">Start application</button></form>';
        }
        echo '</div>';
        if ($vacancy['description']) {
            echo '<p class="mt-3 mb-0">' . nl2br(e($vacancy['description'])) . '</p>';
        }
        echo '</article>';
    }
    echo '</div>';
}
