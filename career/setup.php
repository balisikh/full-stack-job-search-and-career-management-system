<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit("Run php career/setup.php from the command line.\n");
}

$host = getenv('MYSQL_HOST') ?: '127.0.0.1';
$port = getenv('MYSQL_PORT') ?: '3306';
$rootPassword = getenv('MYSQL_ROOT_PASSWORD') ?: 'career';

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};charset=utf8mb4",
        'root',
        $rootPassword,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException) {
    fwrite(STDERR, "Could not connect to MySQL. Start it with: docker compose up -d mysql\n");
    exit(1);
}

$sql = file_get_contents(dirname(__DIR__) . '/sql/career.sql');
foreach (preg_split('/;\s*\n/', $sql) as $statement) {
    $statement = trim($statement);
    if ($statement !== '') {
        $pdo->exec($statement);
    }
}

$pdo->exec('USE career_app');
$email = 'demo@example.com';
$existing = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$existing->execute([$email]);
$user = $existing->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    $insert->execute(['Demo Candidate', $email, password_hash('demo12345', PASSWORD_DEFAULT)]);
    $userId = (int) $pdo->lastInsertId();

    $pdo->prepare('INSERT INTO companies (user_id, name, website, location) VALUES (?, ?, ?, ?)')
        ->execute([$userId, 'Northwind Labs', 'https://example.com', 'Remote']);
    $companyId = (int) $pdo->lastInsertId();

    $pdo->prepare('INSERT INTO contacts (user_id, company_id, name, role_title, email) VALUES (?, ?, ?, ?, ?)')
        ->execute([$userId, $companyId, 'Priya Shah', 'Recruiter', 'priya@example.com']);

    $pdo->prepare(
        'INSERT INTO vacancies (user_id, company_id, title, location, salary_min, salary_max, salary_currency, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )->execute([$userId, $companyId, 'Product Engineer', 'Remote', 140000, 170000, 'USD', 'Build the candidate workspace and talk with customers.']);
    $vacancyId = (int) $pdo->lastInsertId();

    $followUp = (new DateTime('+2 days 10:00'))->format('Y-m-d H:i:s');
    $assessment = (new DateTime('+5 days 17:00'))->format('Y-m-d H:i:s');
    $pdo->prepare(
        'INSERT INTO applications
        (user_id, vacancy_id, stage, applied_at, salary_expected, salary_currency, follow_up_at, assessment_deadline, interview_prep)
        VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?)'
    )->execute([
        $userId,
        $vacancyId,
        'interview',
        155000,
        'USD',
        $followUp,
        $assessment,
        'Review the product brief, prepare a pipeline story, and write two questions about the team.',
    ]);
    $applicationId = (int) $pdo->lastInsertId();

    $interviewAt = (new DateTime('+3 days 15:00'))->format('Y-m-d H:i:s');
    $pdo->prepare('INSERT INTO interviews (application_id, scheduled_at, interview_type, prep_notes) VALUES (?, ?, ?, ?)')
        ->execute([$applicationId, $interviewAt, 'Video', 'Walk through a recent project for 10 minutes.']);
    $pdo->prepare('INSERT INTO notes (user_id, application_id, body) VALUES (?, ?, ?)')
        ->execute([$userId, $applicationId, 'Recruiter asked for a short portfolio walkthrough.']);

    echo "Seeded {$email} / demo12345\n";
} else {
    echo "Demo account already exists.\n";
}

echo "MySQL schema career_app is ready.\n";
