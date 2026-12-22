<?php

declare(strict_types=1);

function employment_types(): array
{
    return [
        'permanent' => 'Permanent',
        'contract' => 'Contract',
        'temporary' => 'Temporary',
        'internship' => 'Internship',
    ];
}

function workplaces(): array
{
    return [
        'onsite' => 'On-site',
        'hybrid' => 'Hybrid',
        'remote' => 'Remote',
    ];
}

function sponsorship_options(): array
{
    return [
        'not_required' => 'Sponsorship not required',
        'required' => 'Sponsorship required',
        'offered' => 'Sponsorship offered',
        'unknown' => 'Sponsorship unknown',
    ];
}

function prep_prompts(): array
{
    return [
        'why' => ['Why this role', 'What in the posting and company notes makes this worth pursuing?'],
        'star-problem' => ['STAR: a hard problem', 'Situation, task, action, result. Keep it to two minutes.'],
        'star-conflict' => ['STAR: a disagreement', 'How you handled conflict without losing the outcome.'],
        'star-impact' => ['STAR: impact you owned', 'A result you can defend with numbers or a clear before/after.'],
        'questions' => ['Questions to ask', 'Team, stack, success in the first 90 days, next steps.'],
    ];
}

function ensure_feature_schema(): void
{
    static $ready = false;
    if ($ready) {
        return;
    }

    $columns = [
        'employment_type' => 'VARCHAR(32) NULL',
        'workplace' => 'VARCHAR(32) NULL',
        'notice_period' => 'VARCHAR(80) NULL',
        'sponsorship' => 'VARCHAR(32) NULL',
        'right_to_work' => 'TINYINT(1) NULL',
        'commute' => 'VARCHAR(160) NULL',
        'offer_notes' => 'TEXT NULL',
        'offer_deadline' => 'DATETIME NULL',
    ];

    $existing = [];
    foreach (all_rows('SHOW COLUMNS FROM applications') as $column) {
        $existing[$column['Field']] = true;
    }

    foreach ($columns as $name => $definition) {
        if (!isset($existing[$name])) {
            db()->exec("ALTER TABLE applications ADD COLUMN {$name} {$definition}");
        }
    }

    db()->exec(
        'CREATE TABLE IF NOT EXISTS prep_notes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            application_id INT NOT NULL,
            prompt_key VARCHAR(40) NOT NULL,
            body TEXT NOT NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY application_prompt (application_id, prompt_key),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
        )'
    );

    db()->exec(
        'CREATE TABLE IF NOT EXISTS profiles (
            user_id INT PRIMARY KEY,
            headline VARCHAR(200) NULL,
            summary TEXT NULL,
            skills TEXT NULL,
            target_roles TEXT NULL,
            notice_period VARCHAR(80) NULL,
            commute VARCHAR(160) NULL,
            target_salary INT NULL,
            sponsorship VARCHAR(32) NULL,
            right_to_work TINYINT(1) NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )'
    );

    db()->exec(
        'CREATE TABLE IF NOT EXISTS reminders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            application_id INT NULL,
            title VARCHAR(200) NOT NULL,
            due_at DATETIME NOT NULL,
            done TINYINT(1) NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL
        )'
    );

    db()->exec(
        'CREATE TABLE IF NOT EXISTS goals (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(200) NOT NULL,
            target INT NOT NULL,
            period_start DATE NOT NULL,
            period_end DATE NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )'
    );

    $ready = true;
}

function save_prep_notes(int $userId, int $applicationId, array $input): bool
{
    if (!application_for_user($userId, $applicationId)) {
        return false;
    }

    foreach (prep_prompts() as $key => $_prompt) {
        $body = trim((string) ($input[$key] ?? ''));
        if ($body === '') {
            db()->prepare('DELETE FROM prep_notes WHERE user_id = ? AND application_id = ? AND prompt_key = ?')
                ->execute([$userId, $applicationId, $key]);
            continue;
        }

        db()->prepare(
            'INSERT INTO prep_notes (user_id, application_id, prompt_key, body)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE body = VALUES(body)'
        )->execute([$userId, $applicationId, $key, $body]);
    }

    return true;
}

function csv_escape(string $value): string
{
    if (str_contains($value, '"') || str_contains($value, ',') || str_contains($value, "\n")) {
        return '"' . str_replace('"', '""', $value) . '"';
    }

    return $value;
}
