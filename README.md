# Career Compass

Multi-user job search and career management system. Each account tracks applications, companies, contacts, interviews, goals, reminders, and a personal career profile.

## Stack

The signed-in career app uses:

- Next.js (App Router), TypeScript, Tailwind, shadcn/ui
- PostgreSQL, Prisma
- Auth.js (email/password)
- Git and GitHub

The Tools page also uses:

- HTML5, CSS3, and JavaScript
- jQuery and AJAX
- Bootstrap 5
- PHP and MySQL

## Local setup

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Start PostgreSQL:

```bash
docker compose up -d
```

3. Push the schema and seed a demo user:

```bash
npx prisma db push
npx tsx prisma/seed.ts
```

4. Run the app:

```bash
npm run dev
```

5. Optional: run the PHP tools API so the Tools page can read and write MySQL:

```bash
npm run tools-api
```

Open [http://localhost:3000](http://localhost:3000). Demo login: `demo@example.com` / `demo12345`. The tool list is at [http://localhost:3000/tools.html](http://localhost:3000/tools.html).

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Session signing secret (`openssl rand -base64 32`) |
| `OPENAI_API_KEY` | Optional; improves paste-to-form job parsing |
| `PHP_TOOLS_URL` | PHP tools endpoint used by AJAX |
| `MYSQL_*` | MySQL connection for the PHP tools API |

## Scripts

- `npm run dev` — development server
- `npm run tools-api` — PHP server for the MySQL tools list
- `npm run build` — production build
- `npm test` — parser unit tests
- `npx prisma studio` — browse data