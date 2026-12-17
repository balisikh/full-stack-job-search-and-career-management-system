# Career Compass

Multi-user job search and career management system. Each account tracks applications, companies, contacts, interviews, goals, reminders, and a personal career profile.

## Stack

- Next.js (App Router), TypeScript, Tailwind, shadcn/ui
- PostgreSQL, Prisma
- Auth.js (email/password)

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

Open [http://localhost:3000](http://localhost:3000). Demo login: `demo@example.com` / `demo12345`.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Session signing secret (`openssl rand -base64 32`) |
| `OPENAI_API_KEY` | Optional; improves paste-to-form job parsing |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm test` — parser unit tests
- `npx prisma studio` — browse data