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
    render_companies($companies);
    exit;
}

render_header('Companies', 'companies');
?>
<div class="page-head">
    <div>
        <p class="eyebrow">Organizations</p>
        <h1>Companies</h1>
    </div>
</div>
<div class="row g-4">
    <div class="col-lg-4">
        <form method="post" class="card-panel vstack gap-3">
            <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
            <input class="form-control" name="name" placeholder="Company name" required>
            <input class="form-control" name="website" type="url" placeholder="https://">
            <input class="form-control" name="location" placeholder="Location">
            <textarea class="form-control" name="notes" rows="3" placeholder="Notes"></textarea>
            <button class="btn btn-dark" type="submit">Save company</button>
        </form>
    </div>
    <div class="col-lg-8">
        <form class="mb-3" method="get" action="companies.php" data-live-filter="#company-results">
            <input class="form-control" name="q" value="<?= e($query) ?>" placeholder="Search companies">
        </form>
        <div id="company-results"><?php render_companies($companies); ?></div>
    </div>
</div>
<?php
render_footer();

function render_companies(array $companies): void
{
    echo '<div class="table-responsive card-panel"><table class="table mb-0"><thead><tr><th>Name</th><th>Location</th><th>Vacancies</th><th>Contacts</th></tr></thead><tbody>';
    if (!$companies) {
        echo '<tr><td colspan="4" class="text-secondary">No companies yet.</td></tr>';
    }
    foreach ($companies as $company) {
        echo '<tr><td>' . e($company['name']) . '</td><td>' . e($company['location'] ?: '—') . '</td><td>' . (int) $company['vacancies'] . '</td><td>' . (int) $company['contacts'] . '</td></tr>';
    }
    echo '</tbody></table></div>';
}
