# MarketFlow AI — Phase 1 (Foundation)

Multimodal Marketing Content Automation Engine — B.Tech Major Project.

This is **Phase 1** of the 7-phase build plan from the project synopsis:
Next.js foundation, database schema, authentication, and a working dashboard
shell. AI content generation (Phase 3), the Redis/BullMQ job queue (Phase 5)
and platform publishing (Phase 6) come in later phases.

## What's included in this phase

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **PostgreSQL + Prisma** — schema for Users, Campaigns, Campaign Content,
  Scheduled Posts (already modeled so later phases don't need breaking
  schema changes)
- **Authentication** — email/password signup & login, JWT session cookie
  (httpOnly), bcrypt password hashing, protected `/dashboard` routes
- **Dashboard** — sidebar navigation, stat cards, recent campaigns
- **Campaigns** — create a campaign (saved as a draft) and view the list
- **Scheduler / Integrations** — placeholder pages wired into the nav,
  ready for Phase 5 and Phase 6

## 1. Install dependencies

```bash
npm install
```

This also runs `prisma generate` automatically (via the `postinstall`
script), which needs an internet connection the first time — it downloads
Prisma's query engine. This will not work if you're behind a network that
blocks `binaries.prisma.sh`; from a normal laptop/college wifi it works
fine.

## 2. Set up your database

You need a PostgreSQL connection string. Free options that work well for a
student project:

- [Supabase](https://supabase.com) (free tier, easiest to set up)
- [Neon](https://neon.tech) (free tier, serverless Postgres)
- [Railway](https://railway.app) (free trial credit)

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
AUTH_SECRET="generate one with: openssl rand -base64 32"
```

## 3. Create the database tables

```bash
npx prisma migrate dev --name init
```

This creates the `users`, `campaigns`, `campaign_content` and
`scheduled_posts` tables from `prisma/schema.prisma`.

## 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll land on the
marketing page. Click **Get started** to create an account, then you'll be
redirected to `/dashboard`.

## Project structure

```
app/
├── page.tsx                 # Landing page
├── (auth)/
│   ├── login/page.tsx
│   └── register/page.tsx
├── api/auth/                # register / login / logout routes
├── dashboard/
│   ├── layout.tsx           # sidebar + topbar shell (auth-protected)
│   ├── page.tsx             # overview stats
│   ├── campaigns/
│   │   ├── page.tsx         # campaign list
│   │   ├── new/page.tsx     # create campaign form
│   │   └── actions.ts       # server action: createCampaign
│   ├── scheduler/page.tsx   # placeholder — Phase 5
│   ├── integrations/page.tsx# placeholder — Phase 6
│   └── settings/page.tsx
lib/
├── prisma.ts                # Prisma client singleton
├── auth.ts                  # password hashing + JWT session tokens
└── session.ts                # cookie helpers
prisma/
└── schema.prisma
proxy.ts                     # route protection (Next.js 16's replacement for middleware.ts)
```

## Next phases (from the synopsis)

| Phase | What it adds |
|---|---|
| 2 | Richer campaign creation flow, image upload to Cloudinary |
| 3 | AI product analysis + blog/social copy generation (LLM API) |
| 4 | AI image generation for marketing banners |
| 5 | Redis + BullMQ background job queue, real-time status via SSE |
| 6 | OAuth publishing to LinkedIn, X and WordPress + scheduling |
| 7 | Docker, logging, rate limiting, deployment |

## Notes for the viva

- Passwords are hashed with **bcrypt**, never stored in plain text.
- Sessions use a signed **JWT in an httpOnly cookie** — not readable by
  client-side JavaScript, which protects against XSS token theft.
- `proxy.ts` runs on every request to `/dashboard/*` and redirects to
  `/login` if there's no valid session — this is Next.js 16's file
  convention (renamed from `middleware.ts`).
- The Prisma schema already includes the fields Phase 3–6 will need
  (`CampaignContent`, `ScheduledPost`, `status` enums) so the database
  won't need a breaking migration later — only additive ones.
