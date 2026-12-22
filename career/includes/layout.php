<?php

declare(strict_types=1);

function render_header(string $title, string $active = ''): void
{
    render_view('layout-header', [
        'title' => $title,
        'active' => $active,
        'user' => current_user(),
        'navItems' => [
            'dashboard' => ['index.php', 'Dashboard'],
            'today' => ['today.php', 'Today'],
            'applications' => ['applications.php', 'Applications'],
            'vacancies' => ['vacancies.php', 'Vacancies'],
            'companies' => ['companies.php', 'Companies'],
            'contacts' => ['contacts.php', 'Contacts'],
            'calendar' => ['calendar.php', 'Calendar'],
            'reminders' => ['reminders.php', 'Reminders'],
            'goals' => ['goals.php', 'Goals'],
            'analytics' => ['analytics.php', 'Analytics'],
            'review' => ['review.php', 'Review'],
            'match' => ['match.php', 'Match'],
            'catalog' => ['catalog.php', 'Jobs'],
            'offers' => ['offers.php', 'Offers'],
            'salaries' => ['salaries.php', 'Salaries'],
            'profile' => ['profile.php', 'Profile'],
        ],
        'flashes' => take_flashes(),
    ]);
}

function render_footer(): void
{
    render_view('layout-footer', [
        'csrf' => csrf_token(),
    ]);
}

function render_auth_page(string $title, string $body): void
{
    render_view('auth', [
        'title' => $title,
        'body' => $body,
    ]);
}

function stage_class(string $stage): string
{
    return match ($stage) {
        'applied' => 'badge-applied',
        'screening' => 'badge-screening',
        'interview' => 'badge-interview',
        'assessment' => 'badge-assessment',
        'offer', 'accepted' => 'badge-offer',
        'rejected' => 'badge-rejected',
        default => 'badge-saved',
    };
}

function render_application_results(array $applications): void
{
    render_view('application-results', [
        'applications' => $applications,
    ]);
}
