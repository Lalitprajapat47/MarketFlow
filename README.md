# MarketFlow AI

### Multimodal Marketing Content Automation Engine

**One product input → a complete marketing campaign.** MarketFlow AI takes a product's details and photo, then automatically generates an SEO blog post, platform-specific social media copy, and a professional marketing banner — and schedules it all for publishing to LinkedIn, X and WordPress.

> B.Tech (CSE) Major Project · Sangam University, Bhilwara · 2026–2027
> **Author:** Lalit Prajapat (2023BTCS026) · **Guide:** Dr. Pallavi Krishna Purohit

---

## Table of Contents

1. [The Problem](#the-problem)
2. [Features](#features)
3. [How It Works](#how-it-works)
4. [Tech Stack](#tech-stack)
5. [The AI Provider Strategy](#the-ai-provider-strategy)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [Running the Project](#running-the-project)
9. [Using the App](#using-the-app)
10. [Project Structure](#project-structure)
11. [Database Schema](#database-schema)
12. [Docker](#docker)
13. [Deploying to Render](#deploying-to-render)
14. [Security](#security)
15. [Troubleshooting](#troubleshooting)
16. [Known Limitations](#known-limitations)
17. [Future Scope](#future-scope)

---

## The Problem

Every time a business launches a product, its marketing team has to manually write the product copy, draft an SEO blog post, compose separate posts for each social platform, design a marketing banner, and schedule all of it — usually across five or six different tools. It is slow, repetitive, and inconsistent.

MarketFlow AI collapses that entire workflow into a single dashboard: describe the product once, and the system produces and publishes everything else.

## Features

**Content generation (chained AI pipeline)**
- **Product analysis** — extracts target audience, selling points and tone guidance, which then feed every downstream step so all content stays consistent
- **SEO blog post** — title, meta description and a Markdown body
- **Social copy** — separate X, LinkedIn and Instagram posts plus hashtags
- **Marketing banner** — the user's own product photo is transformed into an ad-quality banner (see [The AI Provider Strategy](#the-ai-provider-strategy))
- **Regenerate image only** — retry just the banner without re-spending API quota on text that was already fine

**Platform & workflow**
- **Background job queue** (Redis + BullMQ) — generation runs in a separate worker process, so the web app stays responsive under load
- **Live progress** via Server-Sent Events — "Analyzing product… → Writing content… → Uploading banner… → Ready!" with no polling
- **Scheduler** — pick a campaign, platform and time; a publishing worker posts it automatically
- **OAuth publishing** — LinkedIn (OAuth 2.0), X (OAuth 2.0 + PKCE), WordPress (Application Passwords)
- **Authentication** — email/password, bcrypt hashing, signed JWT in an httpOnly cookie, route protection via `proxy.ts`

**Production readiness**
- Redis-backed rate limiting on auth endpoints
- Structured JSON logging across the app and workers
- Security headers, Docker + Docker Compose setup, Render blueprint

## How It Works

```
                         ┌────────────────────────┐
   User fills form  ──▶ │   Next.js (App Router)  │
   + uploads photo       └───────────┬────────────┘
                                     │ enqueue job
                                     ▼
                              ┌─────────────┐
                              │ Redis/BullMQ │
                              └──────┬──────┘
                                     │
                                     ▼
                      ┌──────────────────────────────┐
                      │   Campaign Worker (Node.js)   │
                      │                               │
                      │   1. Analyze product          │
                      │   2. ┌─ Blog                  │  ← run in parallel,
                      │      ├─ Social copy           │    all fed by the
                      │      └─ Banner image          │    same analysis
                      │   3. Upload to Cloudinary     │
                      │   4. Save to PostgreSQL       │
                      └──────────────┬───────────────┘
                                     │ progress events (Redis pub/sub)
                                     ▼
                          SSE stream ──▶ Browser (live status)

   Scheduled posts ──▶ Publishing Worker (every 60s) ──▶ LinkedIn / X / WordPress
```

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL + Prisma ORM |
| Queue | Redis + BullMQ |
| Auth | bcryptjs, jose (JWT), zod (validation) |
| Text AI | Google Gemini · NVIDIA NIM (Nemotron) |
| Image AI | fal.ai (FLUX Kontext) · Gemini image editing · Poof.bg · Cloudflare FLUX · Pollinations |
| Image processing | sharp |
| Storage | Cloudinary |
| Publishing | LinkedIn Posts API · X API v2 · WordPress REST API |
| DevOps | Docker, Docker Compose, Render Blueprint |

## The AI Provider Strategy

Free-tier AI APIs are unreliable — models get retired, demand spikes cause 503s, and daily quotas run out mid-demo. Rather than depend on any single provider, MarketFlow AI uses **tiered fallback chains**, so a failure at one tier degrades quality gracefully instead of breaking the feature.

### Text generation (blog, social copy, analysis)

Controlled by `AI_TEXT_PROVIDER`:

| Value | Provider | Notes |
|---|---|---|
| `gemini` (default) | Google Gemini | Structured JSON output via `responseSchema` |
| `nvidia` | NVIDIA NIM (Nemotron) | Free, OpenAI-compatible API |

### Banner image generation

`generateBannerImage()` tries each tier in order and falls through on failure:

| Tier | Method | Cost | Preserves your product? | Result |
|---|---|---|---|---|
| **0** | **fal.ai FLUX Kontext** (optional) — generative edit of your uploaded photo | Paid, a few cents/image | ✅ Yes | Dramatic, ad-quality (neon lighting, atmosphere, reflections) |
| **1** | **Gemini image editing** (`gemini-3.1-flash-image`) — generative edit | **Paid only** (~$0.067 per 1K image, no free tier) — billing must be enabled on the key's Google project | ✅ Yes | Dramatic, ad-quality — same class of result as tier 0 |
| **2** | **Poof.bg + sharp** — background removal + compositing | Free (100/month) | ✅ Yes (deterministic) | Clean product on a dark branded gradient — simpler, never fails |
| **3** | **Text-to-image** — Cloudflare FLUX / Pollinations / Gemini | Free | ❌ Generates a new image | Last resort when there's no uploaded photo |

If `FAL_API_KEY` isn't set, tier 0 is skipped and Gemini becomes the first tier.

Tiers 0 and 1 are *generative* — they can produce the dramatic look, but depend on external capacity. Tier 2 is *not* generative AI: a detection model cuts out the real product and `sharp` composites it deterministically, so it works every time. This is what keeps the demo reliable when an AI provider is down.

## Getting Started

### Prerequisites

- **Node.js 20+** and npm
- **Git**
- (Optional) **Docker Desktop**, if you want the containerised stack

### Installation

```bash
git clone <your-repo-url>
cd marketflow-ai
npm install --legacy-peer-deps
```

`npm install` also runs `prisma generate` automatically (via `postinstall`), which needs internet access the first time to download Prisma's engine.

### Set up the external services

Everything below has a free tier except where noted. Create each account, then copy the value into your `.env` file.

| Service | Purpose | Cost | Where |
|---|---|---|---|
| **PostgreSQL** | Database | Free | [Supabase](https://supabase.com) or [Neon](https://neon.tech) |
| **Redis** | Job queue | Free | [Upstash](https://upstash.com) |
| **Cloudinary** | Image storage | Free | [cloudinary.com](https://cloudinary.com) |
| **Gemini** | Text + image AI | Text: free tier · **Image editing: paid only** (no free tier) | [AI Studio](https://aistudio.google.com/apikey) |
| **Poof.bg** | Background removal | Free (100/mo) | [poof.bg](https://dash.poof.bg/auth/sign-up) |
| **fal.ai** | Premium image editing | **Paid (prepaid, pay-per-image — check [current pricing](https://fal.ai/pricing))** | [fal.ai](https://fal.ai) |
| **LinkedIn** | Publishing | Free | [Developer portal](https://www.linkedin.com/developers/apps) |
| **NVIDIA NIM** | Backup text AI | Free | [build.nvidia.com](https://build.nvidia.com) |

> **Getting the Supabase connection string:** click the green **Connect** button in the top bar → **Direct Connection** tab → copy the URI and replace `[YOUR-PASSWORD]` with your database password.

> **Cloudinary upload preset:** Settings → Upload → Upload presets → *Add upload preset* → set **Signing mode** to **Unsigned**.

> **LinkedIn app:** under *Products*, add both **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect**, then add `http://localhost:3000/api/integrations/linkedin/callback` as an authorised redirect URL.

### Configure your environment

```bash
cp .env.example .env
```

Fill in the values — see the full reference below.

### Create the database tables

```bash
npx prisma migrate dev --name init
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `AUTH_SECRET` | ✅ | Random string used to sign session tokens |
| `REDIS_URL` | ✅ | `rediss://…` ioredis-style URL |
| `NEXT_PUBLIC_APP_URL` | ✅ | Public URL of the app (used for OAuth redirects) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | ✅ | Unsigned upload preset name |
| `GEMINI_API_KEY` | ✅ | Gemini API key |
| `GEMINI_MODEL` | ➖ | Text model — override if the default is retired (e.g. `gemini-3.8-flash`) |
| `GEMINI_IMAGE_MODEL` | ➖ | Image model (default `gemini-3.1-flash-image`) |
| `AI_TEXT_PROVIDER` | ➖ | `gemini` (default) or `nvidia` |
| `NVIDIA_API_KEY` | ➖ | Needed only if `AI_TEXT_PROVIDER=nvidia` |
| `NVIDIA_MODEL` | ➖ | Nemotron model ID |
| `FAL_API_KEY` | ➖ | Enables tier 0 premium image editing |
| `POOF_API_KEY` | ➖ | Enables tier 2 background removal |
| `AI_IMAGE_PROVIDER` | ➖ | Text-to-image fallback: `gemini`, `pollinations`, `cloudflare` |
| `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` | ➖ | Needed only for the Cloudflare fallback |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | ➖ | LinkedIn publishing |
| `LINKEDIN_API_VERSION` | ➖ | `YYYYMM` version sent in the `LinkedIn-Version` header (default `202610`). LinkedIn retires each version after about a year, so bump it if posting fails with 426 |
| `X_CLIENT_ID` / `X_CLIENT_SECRET` | ➖ | X publishing (pay-per-use credits needed to post) |

✅ = required · ➖ = optional

**Generating `AUTH_SECRET`:**

```bash
# macOS / Linux / Git Bash
openssl rand -base64 32

# Windows (Command Prompt / PowerShell) — openssl isn't installed by default
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> After editing `.env`, **restart the dev server and the workers** — they only read it at startup.

## Running the Project

The app is three cooperating processes. Open **three terminals** in the project folder:

```bash
# Terminal 1 — the web app
npm run dev

# Terminal 2 — AI generation worker
npm run worker

# Terminal 3 — scheduled-post publisher
npm run publisher
```

Then open **http://localhost:3000**.

> The **worker must be running** for "Generate content" to do anything. If a campaign sits on `QUEUED` forever, the worker isn't running. The publisher is only needed for scheduled posts.

## Using the App

1. **Register** an account and log in
2. **Campaigns → New campaign** — enter the product name, description, price, audience and tone, and upload a product photo
3. Open the campaign and click **Generate content** — watch the live progress, then review the blog, social posts and banner
4. Not happy with the banner? Click **Regenerate image only** (text is left untouched)
5. **Integrations** — connect LinkedIn / X / WordPress
6. **Scheduler → Schedule a post** — choose a campaign, platform and time; the publisher worker handles the rest

## Project Structure

```
app/
├── (auth)/login, register            # Auth pages
├── api/
│   ├── auth/                         # register / login / logout
│   ├── campaigns/[id]/events/        # SSE progress stream
│   └── integrations/                 # LinkedIn + X OAuth connect/callback
└── dashboard/
    ├── campaigns/                    # list, new, [id] detail, [id]/edit, server actions
    ├── scheduler/                    # scheduled posts + new-post form
    ├── integrations/                 # connect/disconnect accounts
    └── settings/
components/dashboard/                 # Sidebar, ImageUpload, GenerateContentButton,
                                      # RegenerateImageButton, ScheduleForm, …
lib/
├── ai/
│   ├── generate.ts                   # chained pipeline + image-tier orchestration
│   ├── gemini.ts   nvidia.ts         # text providers
│   ├── fal.ts      background-removal.ts   composite-banner.ts
│   └── cloudflare.ts   pollinations.ts      # image providers
├── publishing/                       # linkedin.ts, x.ts, wordpress.ts
├── auth.ts  session.ts  prisma.ts  redis.ts  queue.ts
├── cloudinary.ts  rate-limit.ts  logger.ts
workers/
├── campaign-worker.ts                # AI generation jobs
└── publishing-worker.ts              # due-post publisher
prisma/schema.prisma
proxy.ts                              # route protection (Next.js 16)
Dockerfile  docker-compose.yml  render.yaml
```

## Database Schema

| Model | Purpose |
|---|---|
| `User` | Account, hashed password |
| `Campaign` | Product details, uploaded image URL, status (`DRAFT → QUEUED → GENERATING → READY / FAILED`) |
| `CampaignContent` | Generated SEO title, meta description, blog Markdown, X/LinkedIn/Instagram copy, hashtags, banner URL |
| `ScheduledPost` | Platform, content, scheduled time, status (`PENDING / PUBLISHED / FAILED`) |
| `SocialAccount` | Per-user OAuth tokens / WordPress credentials |

## Docker

```bash
docker compose up --build
docker compose exec web npx prisma migrate deploy   # first run only
```

This starts PostgreSQL, Redis, the web app and both workers from a single image. `docker-compose.yml` overrides `DATABASE_URL` and `REDIS_URL` to point at the containers; the rest of your `.env` (API keys) is still used.

## Deploying to Render

A `render.yaml` Blueprint is included.

1. Push the project to GitHub
2. Render dashboard → **New → Blueprint** → select the repo
3. Fill in the secret environment variables when prompted
4. Set `NEXT_PUBLIC_APP_URL` to the `.onrender.com` URL, and update the OAuth redirect URIs in your LinkedIn/X apps to match
5. Run migrations once from your machine: `DATABASE_URL="<prod url>" npx prisma migrate deploy`

**Cost notes (as of 2026):**
- The **web service** has a free tier (spins down after ~15 min idle; first request afterwards is slow).
- **Background workers have no free tier** (~$7/month each). The zero-cost option is to deploy only the web app to Render and run `npm run worker` / `npm run publisher` on your own machine — they connect to the same cloud Postgres and Redis.
- **Don't use Render's own Postgres/Redis** — free Postgres is deleted after 30 days and there is no free Redis. Keep using Supabase/Neon and Upstash.

## Security

- Passwords hashed with **bcrypt**; sessions are **signed JWTs in httpOnly cookies** (not readable by JavaScript)
- Every dashboard route is gated by `proxy.ts`; every server action and API route re-checks that the resource belongs to the logged-in user
- **Rate limiting** on login (10 / 15 min) and register (5 / hour) per IP, backed by Redis
- OAuth uses `state` validation and **PKCE** for X
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`)
- No secrets are committed — everything is read from environment variables

## Troubleshooting

| Symptom | Cause & fix |
|---|---|
| Campaign stuck on **QUEUED** / "Queuing job…" | The worker isn't running. Start `npm run worker` in a separate terminal. |
| `404 … model is no longer available` | Google retired the model. Set `GEMINI_MODEL` in `.env` to a current name ([model list](https://ai.google.dev/gemini-api/docs/models)), restart the worker. |
| `503 … high demand` | Temporary provider overload. Retry, or switch with `AI_TEXT_PROVIDER=nvidia`. |
| `426 NONEXISTENT_VERSION` when posting to LinkedIn | The `LinkedIn-Version` header names a retired API version. Set `LINKEDIN_API_VERSION` in `.env` to a current `YYYYMM` ([active versions](https://learn.microsoft.com/en-us/linkedin/marketing/versioning)) and restart the publisher. |
| `429 … exceeded your quota` on **image** editing | `gemini-3.1-flash-image` has **no free tier**, so the API returns 429 until billing is enabled on the Google project that owns the key (a new key or new Google account won't help). Enable billing in AI Studio, or rely on the Poof.bg fallback. |
| Banner shows a *different* product | Tiers 0–2 all failed and it fell back to text-to-image. Check the worker log for the failing tier. |
| `'openssl' is not recognized` (Windows) | Use the `node -e "…randomBytes…"` command above. |
| Changes to `.env` have no effect | Restart `npm run dev` **and** the workers. |
| `prisma generate` fails to download | Needs internet access to `binaries.prisma.sh`. |
| `npm install` fails with an arborist error | Use `npm install --legacy-peer-deps`. |

## Known Limitations

- **X (Twitter) has no free API tier.** Since February 2026 the X API is pay-per-use: about $0.015 per post, or $0.20 if the post contains a link, paid from credits in the developer console. Connecting an account is free; publishing needs credits.
- **Publishing is text-only for now** — the generated banner is not yet attached to LinkedIn/X posts.
- **X access tokens expire after about 2 hours** and automatic token refresh isn't implemented yet, so schedule X posts soon after connecting (or reconnect). LinkedIn tokens last about 60 days.
- **Instagram publishing isn't implemented** (it needs a Meta developer app and an Instagram professional account); it is listed under future scope.
- **Gemini's image-editing model has no free tier** (text generation does). Dramatic banners need billing enabled on Gemini (about $0.067 per 1K image) or a fal.ai balance. Free tiers change often — the tiered fallback exists precisely because of this.
- Pollinations' anonymous tier adds a small watermark and rate-limits to roughly one request every 15 seconds.
- The in-app Markdown preview shows the blog source rather than rendered HTML.
- Some Nemotron (`AI_TEXT_PROVIDER=nvidia`) responses may contain literal `\n` sequences in the blog text instead of real line breaks, because open-weight models don't always escape JSON strings cleanly. Gemini's schema-enforced output doesn't have this issue.
- The fal.ai tier (tier 0) depends on a third-party paid API; if it errors, the worker log names the cause and the chain falls through to the next tier automatically.

## Future Scope

- More platforms — Instagram, Facebook, YouTube Shorts
- Analytics dashboard — engagement and click-through per post
- AI video / reels generation
- A/B testing of captions and banner variants
- Team collaboration with role-based access for agencies
- Brand-voice fine-tuning per business

---

<sub>MarketFlow AI · B.Tech Major Project · Sangam University, Bhilwara</sub>