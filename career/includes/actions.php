<?php

declare(strict_types=1);

function find_or_create_company(int $userId, string $name, ?string $website = null, ?string $location = null): int
{
    $name = trim($name);
    $existing = one_row(
        'SELECT id FROM companies WHERE user_id = ? AND name = ?',
        [$userId, $name]
    );
    if ($existing) {
        return (int) $existing['id'];
    }

    $statement = db()->prepare(
        'INSERT INTO companies (user_id, name, website, location) VALUES (?, ?, ?, ?)'
    );
    $statement->execute([$userId, $name, $website ?: null, $location ?: null]);
    return (int) db()->lastInsertId();
}

function create_vacancy(int $userId, array $input): int
{
    $companyId = find_or_create_company(
        $userId,
        (string) $input['company_name'],
        $input['website'] ?? null,
        $input['location'] ?? null
    );

    $statement = db()->prepare(
        'INSERT INTO vacancies
        (user_id, company_id, title, location, salary_min, salary_max, salary_currency, job_url, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $statement->execute([
        $userId,
        $companyId,
        trim((string) $input['title']),
        trim((string) ($input['location'] ?? '')) ?: null,
        nullable_decimal($input['salary_min'] ?? null),
        nullable_decimal($input['salary_max'] ?? null),
        strtoupper(substr(trim((string) ($input['salary_currency'] ?? 'GBP')), 0, 3)) ?: 'GBP',
        trim((string) ($input['job_url'] ?? '')) ?: null,
        trim((string) ($input['description'] ?? '')) ?: null,
    ]);

    return (int) db()->lastInsertId();
}

function start_application(int $userId, int $vacancyId, string $stage = 'saved'): int
{
    $vacancy = one_row(
        'SELECT id FROM vacancies WHERE id = ? AND user_id = ?',
        [$vacancyId, $userId]
    );
    if (!$vacancy) {
        throw new RuntimeException('Vacancy not found.');
    }

    $existing = one_row(
        'SELECT id FROM applications WHERE user_id = ? AND vacancy_id = ?',
        [$userId, $vacancyId]
    );
    if ($existing) {
        return (int) $existing['id'];
    }

    if (!valid_stage($stage)) {
        $stage = 'saved';
    }

    $appliedAt = $stage === 'saved' ? null : date('Y-m-d H:i:s');
    $statement = db()->prepare(
        'INSERT INTO applications (user_id, vacancy_id, stage, applied_at) VALUES (?, ?, ?, ?)'
    );
    $statement->execute([$userId, $vacancyId, $stage, $appliedAt]);
    return (int) db()->lastInsertId();
}

function application_for_user(int $userId, int $applicationId): ?array
{
    return one_row(
        'SELECT a.*, v.title, v.location, v.job_url, v.description, v.salary_min, v.salary_max,
                v.salary_currency AS vacancy_currency, v.company_id, c.name AS company_name, c.website
         FROM applications a
         JOIN vacancies v ON v.id = a.vacancy_id
         JOIN companies c ON c.id = v.company_id
         WHERE a.id = ? AND a.user_id = ?',
        [$applicationId, $userId]
    );
}

function change_stage(int $userId, int $applicationId, string $stage): bool
{
    if (!valid_stage($stage) || !application_for_user($userId, $applicationId)) {
        return false;
    }

    $current = one_row('SELECT stage, applied_at FROM applications WHERE id = ? AND user_id = ?', [$applicationId, $userId]);
    $appliedAt = $current['applied_at'];
    if ($stage !== 'saved' && $appliedAt === null) {
        $appliedAt = date('Y-m-d H:i:s');
    }

    $statement = db()->prepare(
        'UPDATE applications SET stage = ?, applied_at = ? WHERE id = ? AND user_id = ?'
    );
    $statement->execute([$stage, $appliedAt, $applicationId, $userId]);
    return true;
}

function save_application_details(int $userId, int $applicationId, array $input): bool
{
    if (!application_for_user($userId, $applicationId)) {
        return false;
    }

    $employment = (string) ($input['employment_type'] ?? '');
    $workplace = (string) ($input['workplace'] ?? '');
    $sponsorship = (string) ($input['sponsorship'] ?? '');
    $rightToWork = (string) ($input['right_to_work'] ?? '');

    $statement = db()->prepare(
        'UPDATE applications
         SET salary_expected = ?, salary_offered = ?, salary_currency = ?, follow_up_at = ?,
             assessment_deadline = ?, interview_prep = ?, employment_type = ?, workplace = ?,
             notice_period = ?, sponsorship = ?, right_to_work = ?, commute = ?,
             offer_notes = ?, offer_deadline = ?
         WHERE id = ? AND user_id = ?'
    );
    $statement->execute([
        nullable_decimal($input['salary_expected'] ?? null),
        nullable_decimal($input['salary_offered'] ?? null),
        strtoupper(substr(trim((string) ($input['salary_currency'] ?? 'GBP')), 0, 3)) ?: 'GBP',
        parse_dt($input['follow_up_at'] ?? null),
        parse_dt($input['assessment_deadline'] ?? null),
        trim((string) ($input['interview_prep'] ?? '')) ?: null,
        isset(employment_types()[$employment]) ? $employment : null,
        isset(workplaces()[$workplace]) ? $workplace : null,
        trim((string) ($input['notice_period'] ?? '')) ?: null,
        isset(sponsorship_options()[$sponsorship]) ? $sponsorship : null,
        $rightToWork === '1' ? 1 : ($rightToWork === '0' ? 0 : null),
        trim((string) ($input['commute'] ?? '')) ?: null,
        trim((string) ($input['offer_notes'] ?? '')) ?: null,
        parse_dt($input['offer_deadline'] ?? null),
        $applicationId,
        $userId,
    ]);
    return true;
}

function add_interview(int $userId, int $applicationId, array $input): ?array
{
    if (!application_for_user($userId, $applicationId)) {
        return null;
    }

    $scheduled = parse_dt($input['scheduled_at'] ?? null);
    if ($scheduled === null) {
        return null;
    }

    $statement = db()->prepare(
        'INSERT INTO interviews (application_id, scheduled_at, interview_type, prep_notes) VALUES (?, ?, ?, ?)'
    );
    $statement->execute([
        $applicationId,
        $scheduled,
        trim((string) ($input['interview_type'] ?? '')) ?: null,
        trim((string) ($input['prep_notes'] ?? '')) ?: null,
    ]);

    return one_row('SELECT * FROM interviews WHERE id = ?', [(int) db()->lastInsertId()]);
}

function add_note(int $userId, int $applicationId, string $body): ?array
{
    if (!application_for_user($userId, $applicationId)) {
        return null;
    }

    $body = trim($body);
    if ($body === '') {
        return null;
    }

    $statement = db()->prepare(
        'INSERT INTO notes (user_id, application_id, body) VALUES (?, ?, ?)'
    );
    $statement->execute([$userId, $applicationId, $body]);
    return one_row('SELECT * FROM notes WHERE id = ?', [(int) db()->lastInsertId()]);
}

function store_document(int $userId, int $applicationId, array $file): ?array
{
    if (!application_for_user($userId, $applicationId)) {
        return null;
    }

    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return null;
    }

    $original = basename((string) $file['name']);
    $extension = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    $allowed = ['pdf', 'doc', 'docx', 'txt', 'png', 'jpg', 'jpeg'];
    if (!in_array($extension, $allowed, true) || (int) $file['size'] > 5_000_000) {
        return null;
    }

    $stored = bin2hex(random_bytes(16)) . '.' . $extension;
    $directory = dirname(__DIR__, 2) . '/storage/uploads/' . $userId;
    if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
        return null;
    }

    if (!move_uploaded_file($file['tmp_name'], $directory . '/' . $stored)) {
        return null;
    }

    $statement = db()->prepare(
        'INSERT INTO documents (user_id, application_id, original_name, stored_name, mime_type)
         VALUES (?, ?, ?, ?, ?)'
    );
    $statement->execute([
        $userId,
        $applicationId,
        $original,
        $stored,
        $file['type'] ?: null,
    ]);

    return one_row('SELECT * FROM documents WHERE id = ?', [(int) db()->lastInsertId()]);
}

function fetch_applications(int $userId, array $filters): array
{
    $sql = 'SELECT a.*, v.title, v.location, v.salary_min, v.salary_max, v.salary_currency AS vacancy_currency,
                   c.name AS company_name, c.id AS company_id,
                   (SELECT MIN(i.scheduled_at) FROM interviews i
                    WHERE i.application_id = a.id AND i.scheduled_at >= NOW()) AS next_interview
            FROM applications a
            JOIN vacancies v ON v.id = a.vacancy_id
            JOIN companies c ON c.id = v.company_id
            WHERE a.user_id = ?';
    $params = [$userId];

    $query = trim((string) ($filters['q'] ?? ''));
    if ($query !== '') {
        $sql .= ' AND (v.title LIKE ? OR c.name LIKE ? OR v.location LIKE ?)';
        $like = '%' . $query . '%';
        array_push($params, $like, $like, $like);
    }

    $stage = (string) ($filters['stage'] ?? '');
    if (valid_stage($stage)) {
        $sql .= ' AND a.stage = ?';
        $params[] = $stage;
    }

    $companyId = (int) ($filters['company_id'] ?? 0);
    if ($companyId > 0) {
        $sql .= ' AND c.id = ?';
        $params[] = $companyId;
    }

    $sql .= ' ORDER BY a.updated_at DESC';
    return all_rows($sql, $params);
}
