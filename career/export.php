<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$rows = fetch_applications($user['id'], []);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="career-applications.csv"');

$headers = [
    'Role', 'Company', 'Stage', 'Location', 'Expected salary', 'Offered salary',
    'Employment type', 'Workplace', 'Notice period', 'Sponsorship', 'Right to work',
    'Commute', 'Offer deadline', 'Offer notes', 'Follow-up', 'Updated',
];
echo implode(',', array_map('csv_escape', $headers)) . "\r\n";

foreach ($rows as $row) {
    $rightToWork = $row['right_to_work'] === null || $row['right_to_work'] === ''
        ? ''
        : ((int) $row['right_to_work'] === 1 ? 'Confirmed' : 'Not confirmed');
    $line = [
        (string) $row['title'],
        (string) $row['company_name'],
        (string) (stages()[$row['stage']] ?? $row['stage']),
        (string) ($row['location'] ?? ''),
        (string) ($row['salary_expected'] ?? ''),
        (string) ($row['salary_offered'] ?? ''),
        (string) (employment_types()[$row['employment_type'] ?? ''] ?? ''),
        (string) (workplaces()[$row['workplace'] ?? ''] ?? ''),
        (string) ($row['notice_period'] ?? ''),
        (string) (sponsorship_options()[$row['sponsorship'] ?? ''] ?? ''),
        $rightToWork,
        (string) ($row['commute'] ?? ''),
        (string) ($row['offer_deadline'] ?? ''),
        (string) ($row['offer_notes'] ?? ''),
        (string) ($row['follow_up_at'] ?? ''),
        (string) ($row['updated_at'] ?? ''),
    ];
    echo implode(',', array_map('csv_escape', $line)) . "\r\n";
}
