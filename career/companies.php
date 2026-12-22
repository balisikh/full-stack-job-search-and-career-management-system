<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $name = trim((string) ($_POST['name'] ?? ''));
    if ($name === '') {
        flash('danger', 'Company name is required.');
    } else {
        try {
            find_or_create_company(
                $user['id'],
                $name,
                trim((string) ($_POST['website'] ?? '')) ?: null,
                trim((string) ($_POST['location'] ?? '')) ?: null
            );
            $company = one_row('SELECT id FROM companies WHERE user_id = ? AND name = ?', [$user['id'], $name]);
            if ($company && trim((string) ($_POST['notes'] ?? '')) !== '') {
                db()->prepare('UPDATE companies SET notes = ?, website = COALESCE(?, website), location = COALESCE(?, location) WHERE id = ?')
                    ->execute([
                        trim((string) $_POST['notes']),
                        trim((string) ($_POST['website'] ?? '')) ?: null,
                        trim((string) ($_POST['location'] ?? '')) ?: null,
                        $company['id'],
                    ]);
            }
            flash('success', 'Company saved.');
        } catch (PDOException) {
            flash('danger', 'That company is already in your list.');
        }
    }
    redirect('companies.php');
}

$query = trim((string) ($_GET['q'] ?? ''));
$sql = 'SELECT c.*, (SELECT COUNT(*) FROM vacancies v WHERE v.company_id = c.id) AS vacancies,
               (SELECT COUNT(*) FROM contacts k WHERE k.company_id = c.id) AS contacts
        FROM companies c WHERE c.user_id = ?';
$params = [$user['id']];
if ($query !== '') {
    $sql .= ' AND (c.name LIKE ? OR c.location LIKE ?)';
    $like = '%' . $query . '%';
    array_push($params, $like, $like);
}
$sql .= ' ORDER BY c.name';
$companies = all_rows($sql, $params);

if (isset($_GET['partial'])) {
    render_view('company-results', ['companies' => $companies]);
    exit;
}

render_page('Companies', 'companies', 'companies', [
    'query' => $query,
    'companies' => $companies,
]);
