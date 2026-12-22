<?php

declare(strict_types=1);

function profile_for_user(int $userId): array
{
    $profile = one_row('SELECT * FROM profiles WHERE user_id = ?', [$userId]);
    return $profile ?? [
        'user_id' => $userId,
        'headline' => '',
        'summary' => '',
        'skills' => '',
        'target_roles' => '',
        'notice_period' => '',
        'commute' => '',
        'target_salary' => null,
        'sponsorship' => '',
        'right_to_work' => null,
    ];
}

function save_profile(int $userId, array $input): void
{
    $sponsorship = (string) ($input['sponsorship'] ?? '');
    $rightToWork = (string) ($input['right_to_work'] ?? '');
    $salary = trim((string) ($input['target_salary'] ?? ''));
    $targetSalary = $salary !== '' && is_numeric($salary) ? max(0, min(1000000, (int) round((float) $salary))) : null;

    db()->prepare(
        'INSERT INTO profiles
        (user_id, headline, summary, skills, target_roles, notice_period, commute, target_salary, sponsorship, right_to_work)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            headline = VALUES(headline),
            summary = VALUES(summary),
            skills = VALUES(skills),
            target_roles = VALUES(target_roles),
            notice_period = VALUES(notice_period),
            commute = VALUES(commute),
            target_salary = VALUES(target_salary),
            sponsorship = VALUES(sponsorship),
            right_to_work = VALUES(right_to_work)'
    )->execute([
        $userId,
        trim((string) ($input['headline'] ?? '')) ?: null,
        trim((string) ($input['summary'] ?? '')) ?: null,
        trim((string) ($input['skills'] ?? '')) ?: null,
        trim((string) ($input['target_roles'] ?? '')) ?: null,
        trim((string) ($input['notice_period'] ?? '')) ?: null,
        trim((string) ($input['commute'] ?? '')) ?: null,
        $targetSalary,
        isset(sponsorship_options()[$sponsorship]) ? $sponsorship : null,
        $rightToWork === '1' ? 1 : ($rightToWork === '0' ? 0 : null),
    ]);
}

function profile_skills(array $profile): array
{
    $parts = preg_split('/[,;\n]+/', (string) ($profile['skills'] ?? '')) ?: [];
    $skills = [];
    foreach ($parts as $part) {
        $skill = trim($part);
        if ($skill !== '') {
            $skills[] = $skill;
        }
    }

    return array_values(array_unique($skills));
}

function reminders_for_user(int $userId): array
{
    return all_rows(
        'SELECT r.*, v.title AS application_title, c.name AS company_name
         FROM reminders r
         LEFT JOIN applications a ON a.id = r.application_id
         LEFT JOIN vacancies v ON v.id = a.vacancy_id
         LEFT JOIN companies c ON c.id = v.company_id
         WHERE r.user_id = ?
         ORDER BY r.done ASC, r.due_at ASC',
        [$userId]
    );
}

function save_reminder(int $userId, array $input): bool
{
    $title = trim((string) ($input['title'] ?? ''));
    $due = parse_dt($input['due_at'] ?? null);
    if ($title === '' || $due === null) {
        return false;
    }

    $applicationId = (int) ($input['application_id'] ?? 0);
    if ($applicationId > 0 && !application_for_user($userId, $applicationId)) {
        $applicationId = 0;
    }

    db()->prepare(
        'INSERT INTO reminders (user_id, application_id, title, due_at) VALUES (?, ?, ?, ?)'
    )->execute([$userId, $applicationId ?: null, $title, $due]);

    return true;
}

function set_reminder_done(int $userId, int $reminderId, bool $done): bool
{
    $reminder = one_row('SELECT id FROM reminders WHERE id = ? AND user_id = ?', [$reminderId, $userId]);
    if (!$reminder) {
        return false;
    }

    db()->prepare('UPDATE reminders SET done = ? WHERE id = ? AND user_id = ?')
        ->execute([$done ? 1 : 0, $reminderId, $userId]);

    return true;
}

function week_bounds(?DateTimeInterface $now = null): array
{
    $today = $now ? DateTimeImmutable::createFromInterface($now) : new DateTimeImmutable('now');
    $start = $today->modify('monday this week')->setTime(0, 0);
    $end = $start->modify('+6 days')->setTime(23, 59, 59);

    return [$start, $end];
}

function goals_for_user(int $userId): array
{
    [$start, $end] = week_bounds();
    $goals = all_rows(
        'SELECT * FROM goals WHERE user_id = ? ORDER BY period_start DESC, id DESC',
        [$userId]
    );

    foreach ($goals as &$goal) {
        $goal['progress'] = goal_progress($userId, $goal);
        $goal['current'] = $goal['period_start'] === $start->format('Y-m-d')
            && $goal['period_end'] === $end->format('Y-m-d');
    }
    unset($goal);

    return $goals;
}

function current_goals(int $userId): array
{
    return array_values(array_filter(goals_for_user($userId), fn ($goal) => !empty($goal['current'])));
}

function goal_progress(int $userId, array $goal): int
{
    $row = one_row(
        'SELECT COUNT(*) AS total FROM applications
         WHERE user_id = ? AND applied_at IS NOT NULL
           AND DATE(applied_at) BETWEEN ? AND ?',
        [$userId, $goal['period_start'], $goal['period_end']]
    );

    return (int) ($row['total'] ?? 0);
}

function save_goal(int $userId, array $input): bool
{
    $title = trim((string) ($input['title'] ?? ''));
    $target = (int) ($input['target'] ?? 0);
    if ($title === '' || $target < 1) {
        return false;
    }

    [$start, $end] = week_bounds();
    db()->prepare(
        'INSERT INTO goals (user_id, title, target, period_start, period_end) VALUES (?, ?, ?, ?, ?)'
    )->execute([$userId, $title, $target, $start->format('Y-m-d'), $end->format('Y-m-d')]);

    return true;
}

function analytics_for_user(int $userId): array
{
    $counts = all_rows(
        'SELECT stage, COUNT(*) AS total FROM applications WHERE user_id = ? GROUP BY stage',
        [$userId]
    );
    $byStage = [];
    foreach ($counts as $row) {
        $byStage[$row['stage']] = (int) $row['total'];
    }

    $total = array_sum($byStage);
    $submitted = 0;
    foreach ($byStage as $stage => $count) {
        if ($stage !== 'saved') {
            $submitted += $count;
        }
    }
    $interviewed = ($byStage['interview'] ?? 0) + ($byStage['assessment'] ?? 0)
        + ($byStage['offer'] ?? 0) + ($byStage['accepted'] ?? 0);
    $offered = ($byStage['offer'] ?? 0) + ($byStage['accepted'] ?? 0);

    $weeks = all_rows(
        'SELECT DATE(applied_at) AS day, COUNT(*) AS total
         FROM applications
         WHERE user_id = ? AND applied_at IS NOT NULL
           AND applied_at >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
         GROUP BY DATE(applied_at)
         ORDER BY day',
        [$userId]
    );

    return [
        'byStage' => $byStage,
        'total' => $total,
        'submitted' => $submitted,
        'interviewed' => $interviewed,
        'offered' => $offered,
        'responseRate' => $submitted ? (int) round((($submitted - ($byStage['applied'] ?? 0)) / $submitted) * 100) : 0,
        'interviewRate' => $submitted ? (int) round(($interviewed / $submitted) * 100) : 0,
        'offerRate' => $submitted ? (int) round(($offered / $submitted) * 100) : 0,
        'weeks' => $weeks,
    ];
}

function weekly_review(int $userId): array
{
    [$start, $end] = week_bounds();
    $from = $start->format('Y-m-d H:i:s');
    $to = $end->format('Y-m-d H:i:s');

    return [
        'start' => $start,
        'end' => $end,
        'goals' => current_goals($userId),
        'submitted' => all_rows(
            'SELECT a.id, a.applied_at, v.title, c.name AS company_name
             FROM applications a
             JOIN vacancies v ON v.id = a.vacancy_id
             JOIN companies c ON c.id = v.company_id
             WHERE a.user_id = ? AND a.applied_at BETWEEN ? AND ?
             ORDER BY a.applied_at DESC',
            [$userId, $from, $to]
        ),
        'interviews' => all_rows(
            'SELECT a.id, i.scheduled_at, i.interview_type, v.title, c.name AS company_name
             FROM interviews i
             JOIN applications a ON a.id = i.application_id
             JOIN vacancies v ON v.id = a.vacancy_id
             JOIN companies c ON c.id = v.company_id
             WHERE a.user_id = ? AND i.scheduled_at BETWEEN ? AND ?
             ORDER BY i.scheduled_at ASC',
            [$userId, $from, $to]
        ),
        'offers' => all_rows(
            'SELECT a.id, a.offer_deadline, a.salary_offered, a.salary_currency, v.title, c.name AS company_name
             FROM applications a
             JOIN vacancies v ON v.id = a.vacancy_id
             JOIN companies c ON c.id = v.company_id
             WHERE a.user_id = ? AND a.stage IN ("offer", "accepted")
             ORDER BY a.updated_at DESC',
            [$userId]
        ),
        'quiet' => all_rows(
            'SELECT a.id, a.updated_at, a.stage, v.title, c.name AS company_name
             FROM applications a
             JOIN vacancies v ON v.id = a.vacancy_id
             JOIN companies c ON c.id = v.company_id
             WHERE a.user_id = ? AND a.stage IN ("applied", "screening", "interview")
               AND a.updated_at < DATE_SUB(NOW(), INTERVAL 14 DAY)
             ORDER BY a.updated_at ASC',
            [$userId]
        ),
    ];
}

function match_skills(array $skills, string $text): array
{
    $haystack = strtolower($text);
    $matched = [];
    $missing = [];

    foreach ($skills as $skill) {
        $needle = strtolower($skill);
        if ($needle !== '' && str_contains($haystack, $needle)) {
            $matched[] = $skill;
        } else {
            $missing[] = $skill;
        }
    }

    $score = $skills ? (int) round((count($matched) / count($skills)) * 100) : 0;

    return [
        'matched' => $matched,
        'missing' => $missing,
        'score' => $score,
    ];
}

