<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$companies = all_rows('SELECT id, name FROM companies WHERE user_id = ? ORDER BY name', [$user['id']]);
$selectedCompany = (int) ($_GET['company_id'] ?? $_POST['company_id'] ?? 0);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_csrf();
    $name = trim((string) ($_POST['name'] ?? ''));
    $companyId = (int) ($_POST['company_id'] ?? 0);
    if ($name === '') {
        flash('danger', 'Contact name is required.');
        redirect('contacts.php');
    }
    if ($companyId > 0 && !one_row('SELECT id FROM companies WHERE id = ? AND user_id = ?', [$companyId, $user['id']])) {
        $companyId = 0;
    }
    db()->prepare(
        'INSERT INTO contacts (user_id, company_id, name, role_title, email, phone, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )->execute([
        $user['id'],
        $companyId ?: null,
        $name,
        trim((string) ($_POST['role_title'] ?? '')) ?: null,
        trim((string) ($_POST['email'] ?? '')) ?: null,
        trim((string) ($_POST['phone'] ?? '')) ?: null,
        trim((string) ($_POST['notes'] ?? '')) ?: null,
    ]);
    flash('success', 'Contact saved.');
    redirect('contacts.php');
}

$query = trim((string) ($_GET['q'] ?? ''));
$sql = 'SELECT k.*, c.name AS company_name FROM contacts k
        LEFT JOIN companies c ON c.id = k.company_id
        WHERE k.user_id = ?';
$params = [$user['id']];
if ($query !== '') {
    $sql .= ' AND (k.name LIKE ? OR k.role_title LIKE ? OR k.email LIKE ? OR c.name LIKE ?)';
    $like = '%' . $query . '%';
    array_push($params, $like, $like, $like, $like);
}
$sql .= ' ORDER BY k.name';
$contacts = all_rows($sql, $params);

if (isset($_GET['partial'])) {
    render_view('contact-results', ['contacts' => $contacts]);
    exit;
}

render_page('Contacts', 'contacts', 'contacts', [
    'companies' => $companies,
    'selectedCompany' => $selectedCompany,
    'query' => $query,
    'contacts' => $contacts,
]);
