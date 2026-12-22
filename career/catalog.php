<?php

declare(strict_types=1);

require __DIR__ . '/includes/bootstrap.php';

$user = require_login();
$profile = profile_for_user($user['id']);
$skills = profile_skills($profile);
$jobs = catalog_jobs();
$target = $profile['target_salary'] !== null ? (int) $profile['target_salary'] : null;

usort($jobs, function (array $left, array $right) use ($skills, $target): int {
    $leftScore = match_skills($skills, catalog_job_text($left))['score'];
    $rightScore = match_skills($skills, catalog_job_text($right))['score'];
    if ($leftScore !== $rightScore) {
        return $rightScore <=> $leftScore;
    }

    return strcmp($left['company'], $right['company']);
});

render_page('Jobs', 'match', 'catalog', [
    'jobs' => $jobs,
    'skills' => $skills,
    'target' => $target,
]);
