# Job Search & Career Management System

A candidate-side workspace for a job search in the United Kingdom. Salaries are in pounds, and dates and times use UK formatting in the Europe/London timezone. Each account tracks vacancies, applications, companies, HR contacts, interview preparation, dates, follow-ups, assessment deadlines, salary, notes, and documents.

## What you can do

- Track applications on a kanban pipeline and in a searchable list
- Save job vacancies, then start an application from one
- Move stages with drag and drop
- Record interview dates and preparation notes
- Set follow-ups and assessment deadlines on a calendar
- Compare posted, expected, and offered salary
- Keep recruiter and HR contact details
- Attach notes and documents
- Review application statistics on the dashboard

Search, stage changes, notes, interviews, documents, and the calendar use AJAX.

## Stack

- HTML5, CSS3, and JavaScript
- jQuery and AJAX
- Bootstrap 5
- PHP and MySQL
- Git and GitHub

## Run it

1. Start MySQL:

```bash
docker compose up -d mysql
```

2. Create the schema and demo account:

```bash
php career/setup.php
```

3. Start the site:

```bash
php -S localhost:8080 -t career
```

Open http://localhost:8080. Demo login: `demo@example.com` / `demo12345`.

`npm run career` starts the same PHP server. Uploaded documents are stored in `storage/uploads` and are not committed.

## Earlier Next.js interface

The repository also contains a Next.js and PostgreSQL interface from the first build. The candidate system above is the PHP and MySQL application in `career/`.
