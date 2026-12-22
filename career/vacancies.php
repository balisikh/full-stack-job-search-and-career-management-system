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
    render_view('vacancy-results', ['vacancies' => $vacancies]);
    exit;
}

render_page('Vacancies', 'vacancies', 'vacancies', [
    'query' => $query,
    'vacancies' => $vacancies,
]);
