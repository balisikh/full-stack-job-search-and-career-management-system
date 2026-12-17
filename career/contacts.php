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
    render_contacts($contacts);
    exit;
}

render_header('Contacts', 'contacts');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">People</p>
        <h1>HR and contacts</h1>
    </div>
</div>
<div class="row g-4">
    <div class="col-lg-4">
        <form method="post" class="card-panel vstack gap-3">
            <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
            <input class="form-control" name="name" placeholder="Name" required>
            <select class="form-select" name="company_id">
                <option value="0">No company</option>
                <?php foreach ($companies as $company): ?>
                    <option value="<?= (int) $company['id'] ?>" <?= $selectedCompany === (int) $company['id'] ? 'selected' : '' ?>><?= e($company['name']) ?></option>
                <?php endforeach; ?>
            </select>
            <input class="form-control" name="role_title" placeholder="Role, such as Recruiter">
            <input class="form-control" name="email" type="email" placeholder="Email">
            <input class="form-control" name="phone" placeholder="020 7946 0018">
            <textarea class="form-control" name="notes" rows="3" placeholder="Notes"></textarea>
            <button class="btn btn-dark" type="submit">Save contact</button>
        </form>
    </div>
    <div class="col-lg-8">
        <form class="mb-3" method="get" action="contacts.php" data-live-filter="#contact-results">
            <input class="form-control" name="q" value="<?= e($query) ?>" placeholder="Search contacts">
        </form>
        <div id="contact-results"><?php render_contacts($contacts); ?></div>
    </div>
</div>
<?php
render_footer();

function render_contacts(array $contacts): void
{
    echo '<div class="table-responsive card-panel"><table class="table mb-0"><thead><tr><th>Name</th><th>Company</th><th>Role</th><th>Email</th></tr></thead><tbody>';
    if (!$contacts) {
        echo '<tr><td colspan="4" class="text-secondary">No contacts yet.</td></tr>';
    }
    foreach ($contacts as $contact) {
        echo '<tr><td>' . e($contact['name']) . '</td><td>' . e($contact['company_name'] ?: '—') . '</td><td>' . e($contact['role_title'] ?: '—') . '</td><td>' . e($contact['email'] ?: '—') . '</td></tr>';
    }
    echo '</tbody></table></div>';
}
