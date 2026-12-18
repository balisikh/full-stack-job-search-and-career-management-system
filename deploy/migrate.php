<?php

declare(strict_types=1);

// Runs the schema against a managed MySQL database (e.g. Railway) using the
// application's own credentials. Unlike career/setup.php it does not create the
// database, users, or grants, because the host already provides those.

$host = getenv('MYSQL_HOST') ?: '127.0.0.1';
$port = getenv('MYSQL_PORT') ?: '3306';
$name = getenv('CAREER_DB_NAME') ?: 'railway';
$user = getenv('CAREER_DB_USER') ?: 'root';
$pass = getenv('CAREER_DB_PASSWORD') ?: '';

// Fallback: a single connection URL such as Railway's MYSQL_URL.
$url = getenv('MYSQL_URL') ?: getenv('DATABASE_URL') ?: '';
if ($url !== '' && getenv('MYSQL_HOST') === false) {
    $parts = parse_url($url);
    if ($parts !== false) {
        $host = $parts['host'] ?? $host;
        $port = isset($parts['port']) ? (string) $parts['port'] : $port;
        $user = $parts['user'] ?? $user;
        $pass = $parts['pass'] ?? $pass;
        $name = isset($parts['path']) ? ltrim($parts['path'], '/') : $name;
    }
}

$dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";

$pdo = null;
for ($attempt = 1; $attempt <= 20; $attempt++) {
    try {
        $pdo = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        break;
    } catch (PDOException $e) {
        fwrite(STDERR, "Waiting for MySQL ({$attempt}/20): {$e->getMessage()}\n");
        sleep(3);
    }
}

if (!$pdo instanceof PDO) {
    fwrite(STDERR, "Could not connect to MySQL; skipping migration.\n");
    exit(1);
}

// Load the schema and run only the table-creation statements.
$sql = (string) file_get_contents(dirname(__DIR__) . '/sql/career.sql');
foreach (preg_split('/;\s*\n/', $sql) as $statement) {
    $statement = trim($statement);
    if ($statement === '') {
        continue;
    }
    // Skip host-level statements the managed database already handles.
    if (preg_match('/^(CREATE\s+DATABASE|GRANT|USE)\b/i', $statement)) {
        continue;
    }
    $pdo->exec($statement);
}

// Keep currency/timezone migrations in sync with career/setup.php.
$pdo->exec("ALTER TABLE vacancies MODIFY salary_currency CHAR(3) NOT NULL DEFAULT 'GBP'");
$pdo->exec("ALTER TABLE applications MODIFY salary_currency CHAR(3) NOT NULL DEFAULT 'GBP'");

// Optional demo seed, controlled by SEED_DEMO=1.
if (getenv('SEED_DEMO') === '1') {
    $check = $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ((int) $check === 0) {
        $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
            ->execute(['Demo Candidate', 'demo@example.com', password_hash('demo12345', PASSWORD_DEFAULT)]);
        echo "Seeded demo@example.com / demo12345\n";
    }
}

echo "Schema is ready on {$host}:{$port}/{$name}.\n";
