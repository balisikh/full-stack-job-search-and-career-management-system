<?php

declare(strict_types=1);

function career_html_dir(): string
{
    return dirname(__DIR__, 2) . '/career-html';
}

function render_view(string $name, array $data = []): void
{
    $path = career_html_dir() . '/' . $name . '.html';
    if (!is_file($path)) {
        http_response_code(500);
        exit('The HTML view is missing.');
    }

    extract($data, EXTR_SKIP);
    include $path;
}

function render_page(string $title, string $active, string $view, array $data = []): void
{
    render_header($title, $active);
    render_view($view, $data);
    render_footer();
}
