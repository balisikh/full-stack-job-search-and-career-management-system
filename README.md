# Career Compass

A candidate-side job search workspace for the United Kingdom. Salaries are in pounds, and dates use UK formatting in the Europe/London timezone. Each account tracks applications, companies, contacts, interviews, notes, goals, reminders, and resume versions.

Live site: [https://full-stack-job-search-and-career-ma.vercel.app](https://full-stack-job-search-and-career-ma.vercel.app)

Local Cursor and `npm run dev` / `npm start` use port **8766**: [http://localhost:8766](http://localhost:8766)

## What you can do

- Track applications on a kanban pipeline and in a searchable list
- Record companies, contacts, interviews, and notes, then edit or delete them
- Set follow-ups, goals, and reminders
- Keep resume versions and match skills against a job description
- Review application statistics on the dashboard and analytics pages

## Stack

- Next.js, React, and TypeScript
- Tailwind CSS
- Prisma and PostgreSQL
- Auth.js
- Git, GitHub, and Vercel

The older PHP and MySQL coursework app still lives in `career/`. The Next.js app is the one to run and deploy.

## Local setup

1. Copy the example environment file and set a secret:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Generate `AUTH_SECRET` with `openssl rand -base64 32`, or any long random string.

2. Point `DATABASE_URL` at a PostgreSQL database. The example uses:

```text
postgresql://career:career@localhost:5432/career?schema=public
```

3. Install dependencies, create the schema, and seed the demo account:

```bash
npm install
npx prisma db push
npm run db:seed
```

4. Start the app:

```bash
npm run dev
```

Open [http://localhost:8766](http://localhost:8766). Demo login: `demo@example.com` / `demo12345`.

`npm start` also serves on port 8766 after `npm run build`.

## Optional PHP coursework app

`career/` is the earlier PHP and MySQL interface. It is separate from the Next.js app and is not required for local development or the Vercel deploy.

`npm run career` starts that PHP server on port 8080 if PHP is installed. Local MySQL on this machine did not accept the documented `career` / `career` login, so treat those credentials as unverified until MySQL is configured.

## Deploy

Pushes to `master` on GitHub deploy to the Vercel live site. Set `DATABASE_URL` and `AUTH_SECRET` in the Vercel project environment.
