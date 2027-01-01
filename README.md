<div align="center">

# ⚡ MarketFlow AI

### Multimodal Marketing Content Automation & Multi-Platform Publishing Engine

**One product input → a complete, scheduled multi-channel marketing campaign.**  
Generate SEO blog posts, platform-tailored social copy, hashtags, and product banners when an image provider is available — then schedule and publish content across **LinkedIn**, **Instagram**, **X**, and **WordPress**.

[![Live Demo](https://img.shields.io/badge/Live_Demo-market--flow--mu.vercel.app-ff5421?style=for-the-badge&logo=vercel&logoColor=white)](https://market-flow-mu.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.3.4-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.20-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://supabase.com/)
[![Redis](https://img.shields.io/badge/Redis-Upstash_+_BullMQ-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://upstash.com/)

[Live App](https://market-flow-mu.vercel.app) · [System Architecture](#-system-architecture) · [AI Fallback Strategy](#-the-ai-provider-strategy) · [Quick Start](#-getting-started) · [Troubleshooting](#-troubleshooting)

</div>

---

## 📌 Table of Contents

1. [The Problem & Solution](#-the-problem--solution)
2. [Key Features & Engineering Highlights](#-key-features--engineering-highlights)
3. [System Architecture](#-system-architecture)
4. [Publishing Job Lifecycle & Fault Tolerance](#-publishing-job-lifecycle--fault-tolerance)
5. [The AI Provider Strategy](#-the-ai-provider-strategy)
6. [Platform Integration Matrix](#-platform-integration-matrix)
7. [Tech Stack](#-tech-stack)
8. [Getting Started](#-getting-started)
9. [Environment Variables](#-environment-variables)
10. [Project Structure](#-project-structure)
11. [Database Schema](#-database-schema)
12. [Deployment (Vercel, Railway & Docker)](#-deployment-vercel-railway--docker)
13. [Security](#-security)
14. [Troubleshooting](#-troubleshooting)
15. [Known Limitations & Future Scope](#-known-limitations--future-scope)

---

## 🎯 The Problem & Solution

Launching a single product typically forces creators and teams to juggle 5–6 disconnected tools: an AI chat for product positioning, a document editor for SEO blogs, a design tool for banners, a spreadsheet for content calendars, and manual logins across LinkedIn, Instagram, X, and WordPress.

**MarketFlow AI** unifies this entire lifecycle into a single production-grade workspace:
- **Describe the product once** (name, description, price, target audience, tone, and optional product photo).
- **Asynchronous AI workers** generate consistent, fact-grounded assets in parallel without blocking the UI.
- **Schedule in IST (`Asia/Kolkata`)**, and a fault-tolerant background publishing engine delivers posts automatically with atomic locking, stale-lock recovery, and bounded retries.

---

## ✨ Key Features & Engineering Highlights

### 🧠 Chained, Parallel AI Content Studio
- **Product Analysis First:** Extracts target audience, verified selling points, and tone guidance before generating any copy so every channel stays 100% consistent.
- **Parallel Asset Generation (`Promise.allSettled`):** Simultaneously generates:
  - **SEO Blog Post** (title, meta description, structured Markdown article)
  - **Social Copy** (LinkedIn, X, Instagram caption + curated hashtags)
  - **1:1 Marketing Banner** (uploaded to Cloudinary CDN)
- **Non-Fatal Banner Isolation:** If an external image provider hits a rate limit (e.g., HTTP `429`), the worker logs the error, persists the blog & social copy cleanly, and surfaces a clear warning to the user instead of failing the whole campaign.
- **Image-Only Regeneration:** Retry only the banner image without overwriting or re-spending API quota on already-approved text.

### ⚡ Real-Time UI Synchronization (Zero Manual Refresh)
- **SSE + Authoritative Fallback Polling:** Streams live worker steps (`analyzing` → `generating` → `uploading` → `done`) via Redis Pub/Sub and Server-Sent Events (`/api/campaigns/[id]/events`) with 15s keep-alive heartbeats. If a proxy drops the SSE stream, the client seamlessly falls back to polling `/api/campaigns/[id]` until completion.
- **Duplicate Job Prevention:** Atomic database status guards (`status: { notIn: ["QUEUED", "GENERATING"] }`) prevent double-clicks from enqueueing duplicate BullMQ jobs.
- **Global Navigation Feedback:** Integrated top progress bar (`nextjs-toploader`), dark-obsidian toast alerts (`sonner`), and nested App Router loading skeletons.

### 📅 IST-Aware Multi-Platform Scheduler & Analytics
- **Timezone-Safe Scheduling:** `datetime-local` inputs are interpreted in `Asia/Kolkata (IST)` and persisted as `UTC` in PostgreSQL.
- **Crash-Safe Publishing Worker:** 60-second repeatable scan, atomic Prisma `updateMany` post claiming (prevents duplicate publishing), 15-minute stale-lock recovery, and bounded backoff retries (`+1m`, `+5m`, max `3` attempts).
- **Operational Analytics:** Real-time PostgreSQL-backed dashboard tracking total, published, pending, and failed posts along with publishing success rate.

---

## 🏗 System Architecture

```mermaid
flowchart TB
    User["👤 User Browser<br/>https://market-flow-mu.vercel.app"]

    subgraph Vercel["Vercel Web Application (Next.js 16.3.4 App Router)"]
        UI["React 19 + Tailwind CSS<br/>Campaign Studio · Scheduler · Analytics"]
        API["Server Actions · API Routes<br/>Auth (bcryptjs + jose) · OAuth Callbacks · SSE Stream"]
    end

    subgraph Data["Managed Data & Queue Layer"]
        PG[("Supabase PostgreSQL<br/>Prisma ORM 5.20.0")]
        Redis[("Upstash Redis<br/>BullMQ Queues + Pub/Sub")]
    end

    subgraph Workers["Containerised Background Workers (Dockerfile.worker)"]
        CW["⚙️ campaign-worker (Concurrency: 2)<br/>1. Analyze Product<br/>2. Parallel: Blog + Social + Banner<br/>3. Upload to Cloudinary & Save DB"]
        PW["⚙️ publishing-worker (Concurrency: 1)<br/>60s Scan · Stale Recovery (>15m)<br/>Atomic Claim · Retry (+1m/+5m)"]
    end

    subgraph External["External AI, Media & Publishing APIs"]
        TextAI["Text AI<br/>NVIDIA Nemotron / Gemini"]
        ImgAI["4-Tier Image Pipeline<br/>fal.ai → Gemini → Poof+sharp → Cloudflare"]
        CDN["Cloudinary CDN"]
        Social["Publishing APIs<br/>LinkedIn · Instagram · X · WordPress"]
    end

    User <-->|"HTTPS / SSE"| UI
    UI <--> API
    API <-->|"Prisma SQL"| PG
    API <-->|"Enqueue / PubSub"| Redis

    Redis <-->|"Jobs & Events"| CW
    PG <-->|"Upsert Content"| CW
    CW --> TextAI
    CW --> ImgAI
    CW --> CDN

    Redis <-->|"60s Repeatable Scan"| PW
    PG <-->|"Atomic Claim & Status"| PW
    PW --> Social
```

---

## 🔄 Publishing Job Lifecycle & Fault Tolerance

```mermaid
stateDiagram-v2
    [*] --> PENDING: User schedules post (IST → UTC)
    PENDING --> PROCESSING: 60s scan + atomic updateMany claim (attempts += 1)
    PROCESSING --> PENDING: Stale lock recovery (>15 min without completion)
    PROCESSING --> PUBLISHED: Platform API succeeds
    PROCESSING --> RetryCheck: Platform API throws error
    RetryCheck --> PENDING: attempts < 3 (backoff: +1m, then +5m)
    RetryCheck --> FAILED: attempts >= 3 (lastError saved <= 1000 chars)
    PUBLISHED --> [*]
    FAILED --> [*]
```

---

## 🤖 The AI Provider Strategy

Free-tier AI APIs frequently experience quota limits (`429`), model retirements (`404`), or overload (`503`). MarketFlow AI uses **provider-selectable text generation** and a **4-tier image fallback chain** so upstream limits degrade gracefully instead of breaking campaigns.

### 1. Text Generation (`AI_TEXT_PROVIDER`)
| Value | Provider | Production Model / Notes |
|---|---|---|
| `nvidia` | **NVIDIA NIM** *(Active in Production)* | `nvidia/nemotron-3-ultra-550b-a55b` — OpenAI-compatible API |
| `gemini` | **Google Gemini** *(Selectable Default)* | Structured JSON output via `responseSchema` |

### 2. Banner Image Generation (4-Tier Automatic Fallback)
`generateBannerImage()` attempts the configured image-editing and fallback methods. Optional providers are skipped when their required environment variables are absent; a failed tier continues to the next available path. The final text-to-image path may depict a similar product rather than preserve the exact uploaded item.

| Tier | Provider / Method | Preserves Exact Product? | Cost / Quota | Output Quality |
|---|---|---|---|---|
| **Tier 0** | **fal.ai (FLUX Kontext)** | ✅ Yes | Paid (pay-per-image) | Dramatic studio lighting, reflections & atmosphere |
| **Tier 1** | **Gemini Image Edit** | ✅ Yes | Paid / Quota-limited (`429`) | Dramatic studio ad banner |
| **Tier 2** | **Poof.bg + `sharp`** | ✅ Yes *(when successful)* | Poof.bg plan limits apply | Clean product cutout on branded dark gradient; failures continue to Tier 3 |
| **Tier 3** | **Cloudflare FLUX / Pollinations / Gemini** | ❌ Text-to-image | Free tier available | Last-resort generated product shot when no photo is uploaded |

---

## 🌐 Platform Integration Matrix

| Platform | Auth Method | Implementation | Production Verification |
|---|---|---|---|
| **LinkedIn** | OAuth 2.0 (Posts API) | ✅ Implemented | ✅ **Live Verified** (`Sheracodex Dev`) |
| **Instagram** | Meta Instagram Business Login (Unified Login) | ✅ Implemented *(one connected Instagram account per user; requires a hosted banner URL)* | ✅ **Live Verified** (`@gym_wallaah`) |
| **X (Twitter)** | OAuth 2.0 + PKCE (API v2) | ✅ Implemented | ⚠️ Requires paid X API write credits |
| **WordPress** | Site URL + Username + Application Password | ✅ Implemented | ⏳ Implemented (end-to-end unverified) |

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16.3.4 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Sonner, `nextjs-toploader` |
| **Backend** | Node.js, Next.js Server Actions & API Route Handlers, Server-Sent Events (SSE) |
| **Database & ORM** | PostgreSQL (Supabase), Prisma ORM 5.20.0 |
| **Queue & Workers** | Redis (Upstash), BullMQ, IORedis, Docker (`Dockerfile.worker`) |
| **Auth & Validation** | `bcryptjs`, `jose` (signed JWT in httpOnly cookie), `zod`, Redis rate-limiting |
| **AI & Media** | NVIDIA NIM, Google Gemini, fal.ai, Poof.bg, `sharp`, Cloudflare Workers AI, Pollinations, Cloudinary |
| **Deployment** | Vercel (Web App), Railway / Vercel Daemons (Workers), Docker Compose |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and `npm`
- **Git**
- *(Optional)* **Docker Desktop** for running the full containerised stack locally

### 1. Clone & Install
```bash
git clone https://github.com/Lalitprajapat47/MarketFlow.git
cd MarketFlow
npm install --legacy-peer-deps
```

### 2. Configure Environment & Database
```bash
cp .env.example .env
# Fill in your keys (see Environment Variables below)

npx prisma generate
npx prisma migrate dev --name init
```

### 3. Run All 3 Processes Locally
Open **three terminals** in the project root:

```bash
# Terminal 1 — Next.js Web Application (http://localhost:3000)
npm run dev

# Terminal 2 — AI Campaign Generation Worker
npm run worker

# Terminal 3 — Scheduled Post Publishing Worker
npm run publisher
```

> **Note:** `npm run worker` must be running for **Generate content** jobs to process. If a campaign stays `QUEUED`, verify the worker process is active.

---

## 🔐 Environment Variables

<details>
<summary><strong>Click to expand the complete Environment Variables reference</strong></summary>

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | Application database connection string (pooled URL if applicable) |\n| `DIRECT_URL` | ✅ for Prisma migrations | Direct PostgreSQL connection used by Prisma for migrations |
| `REDIS_URL` | ✅ | Upstash Redis `rediss://…` URL (used by BullMQ & SSE Pub/Sub) |
| `AUTH_SECRET` | ✅ | Random 32-byte secret used by `jose` to sign sessions |
| `TOKEN_ENCRYPTION_KEY` | ✅ | Base64-encoded 32-byte AES-256-GCM key used to encrypt newly stored connected-account credentials |
| `NEXT_PUBLIC_APP_URL` | ✅ | Public app URL (used for OAuth redirect callbacks) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ✅ | Public Cloudinary cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | ✅ | Unsigned Cloudinary upload preset (restrict in Cloudinary dashboard) |
| `AI_TEXT_PROVIDER` | ➖ | `nvidia` or `gemini` (default) |
| `NVIDIA_API_KEY` / `NVIDIA_MODEL` | ➖ | Required when `AI_TEXT_PROVIDER=nvidia` (e.g. `nvidia/nemotron-3-ultra-550b-a55b`) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` / `GEMINI_IMAGE_MODEL` | ➖ | Google Gemini text and image API key & model overrides |
| `AI_IMAGE_PROVIDER` | ➖ | Selects the final image path: `cloudflare`, `pollinations`, or default Gemini with Cloudflare fallback when configured |
| `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` | ➖ | Enables Cloudflare Workers AI image generation and fallback |
| `FAL_API_KEY` | ➖ | Enables Tier 0 (`fal.ai` FLUX Kontext) studio image editing |
| `POOF_API_KEY` | ➖ | Enables the best-effort background-removal and compositing path |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | ➖ | LinkedIn OAuth credentials |\n| `META_GRAPH_API_VERSION` | ➖ | Meta Graph API version (defaults to the version in the application) |
| `LINKEDIN_API_VERSION` | ➖ | `YYYYMM` LinkedIn-Version header (e.g. `202610`) |
| `META_APP_ID` / `META_APP_SECRET` / `META_LOGIN_CONFIG_ID` | ➖ | Meta App credentials and Login Configuration ID for Instagram Unified Login |
| `X_CLIENT_ID` / `X_CLIENT_SECRET` | ➖ | X (Twitter) OAuth 2.0 + PKCE credentials |

**Generate secure secrets:**
```bash
# Generate AUTH_SECRET and TOKEN_ENCRYPTION_KEY separately.
openssl rand -base64 32
openssl rand -base64 32
```

Set both values as server-side environment variables. Keep `TOKEN_ENCRYPTION_KEY` stable; changing it makes encrypted credentials unreadable. Existing plaintext credentials remain readable for compatibility and are encrypted when the account is reconnected.

**Generate a secure `AUTH_SECRET` (Windows PowerShell / CMD):**
```bash
# macOS / Linux / Git Bash
openssl rand -base64 32

# Windows PowerShell / CMD
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

</details>

---

## 📂 Project Structure

<details>
<summary><strong>Click to expand the directory tree</strong></summary>

```text
marketflow-ai/
├── app/
│   ├── (auth)/                       # Login & Register pages
│   ├── api/
│   │   ├── auth/                     # register / login / logout routes
│   │   ├── campaigns/[id]/           # Authoritative GET endpoint & SSE /events stream
│   │   └── integrations/             # LinkedIn, Instagram & X OAuth callbacks
│   ├── dashboard/
│   │   ├── analytics/                # PostgreSQL-backed operational analytics
│   │   ├── campaigns/                # List, new, [id] detail, edit, loading & server actions
│   │   ├── integrations/             # Connect / disconnect social accounts
│   │   ├── scheduler/                # IST -> UTC post scheduler & publishing history
│   │   └── settings/                 # Workspace settings
│   └── layout.tsx                    # Root layout with GlobalFeedback (TopLoader + Sonner)
├── components/
│   ├── dashboard/                    # CampaignDetailClient, GenerateContentButton,
│   │                                 # RegenerateImageButton, Sidebar, ScheduleForm, etc.
│   └── GlobalFeedback.tsx            # Global route progress bar & toast notifications
├── lib/
│   ├── ai/                           # generate.ts, gemini.ts, nvidia.ts, fal.ts,
│   │                                 # background-removal.ts, composite-banner.ts, cloudflare.ts
│   ├── publishing/                   # linkedin.ts, instagram.ts, x.ts, wordpress.ts
│   ├── auth.ts · session.ts · prisma.ts · redis.ts · queue.ts · cloudinary.ts · logger.ts
├── workers/
│   ├── campaign-worker.ts            # Parallel AI generation + Redis Pub/Sub progress
│   └── publishing-worker.ts          # 60s scan, stale-lock recovery, atomic claim & retries
├── prisma/schema.prisma              # 5 relational models & 4 PostgreSQL enums
├── Dockerfile · Dockerfile.worker · docker-compose.yml · vercel.json
```

</details>

---

## 🗄 Database Schema

Managed via `prisma/schema.prisma` with cascading deletes (`onDelete: Cascade`) and composite B-tree indexing on `scheduled_posts(status, scheduledAt)` for fast 60-second worker scans:

| Model | Mapped Table | Responsibility |
|---|---|---|
| `User` | `users` | Account credentials (`passwordHash` via `bcryptjs`) |
| `SocialAccount` | `social_accounts` | Per-user OAuth tokens / WordPress credentials (`@@unique([userId, platform])`) |
| `Campaign` | `campaigns` | Product brief, tone, uploaded photo URL, lifecycle status (`DRAFT → QUEUED → GENERATING → READY / FAILED`) |
| `CampaignContent` | `campaign_content` | 1:1 generated SEO blog, X/LinkedIn/Instagram copy, hashtags, Cloudinary banner URL |
| `ScheduledPost` | `scheduled_posts` | Target platform, post body, UTC `scheduledAt`, `status`, `attempts`, `processingStartedAt`, `nextAttemptAt`, `lastError` |

---

## ☁️ Deployment (Vercel, Railway & Docker)

### Production Architecture (Recommended)
1. **Web Application:** Deployed on **Vercel** (`https://market-flow-mu.vercel.app`) serving the Next.js App Router, Server Actions, OAuth callbacks, and SSE endpoints over HTTPS.
2. **Background Workers:** Deployed as persistent container processes via **Railway** or **Vercel Daemons** (`Dockerfile.worker` + `vercel.json`), sharing the same **Supabase PostgreSQL** and **Upstash Redis** instances.

### Local / Self-Hosted Docker Compose
```bash
docker compose up --build
docker compose exec web npx prisma migrate deploy   # first run only
```

---

## 🔒 Security

- **Password & Session Security:** Passwords hashed with `bcryptjs`; sessions stored as signed `jose` JWTs in `httpOnly` cookies.
- **Strict Ownership Enforcement:** Every protected `/dashboard` route, Server Action, and API handler verifies `campaign.userId === session.sub`.
- **Rate Limiting & Headers:** Redis-backed rate limiting on auth routes, OAuth `state` + PKCE validation, and strict security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- **Secret Isolation:** All database, Redis, AI, and OAuth secrets remain strictly in server-side environment variables.

---

## 🩺 Troubleshooting

<details>
<summary><strong>Click to expand common issues & fixes</strong></summary>

| Symptom | Cause & Fix |
|---|---|
| Campaign stuck on **QUEUED** | Worker isn't running. Start `npm run worker` locally or verify Railway/Daemon logs. |
| `429 … exceeded your quota` on image edit | Gemini image-edit has no free tier. The 4-tier pipeline automatically logs the error and falls back to Tier 2 (`Poof.bg + sharp`) or Tier 3 (`Cloudflare FLUX`). |
| `426 NONEXISTENT_VERSION` on LinkedIn | LinkedIn retired the configured API version. Update `LINKEDIN_API_VERSION` (`YYYYMM`) and restart the publisher worker. |
| `503 … high demand` on text AI | Temporary upstream overload. Retry or switch `AI_TEXT_PROVIDER=nvidia`. |
| `npm install` arborist error | Run `npm install --legacy-peer-deps`. |

</details>

---

## 🗺 Known Limitations & Future Scope

**Current Limitations**
- **X (Twitter) API:** Requires pay-per-use developer credits for write/publish access.
- **Token Encryption at Rest:** OAuth tokens are currently stored as protected PostgreSQL columns; application-level encryption at rest is planned for future hardening.
- **Analytics Scope:** Tracks operational publishing metrics from PostgreSQL rather than external social-platform engagement APIs (likes/impressions).

**Future Scope**
- Facebook Page & YouTube Shorts publishing integrations
- External social engagement & click-through analytics
- Multi-user team workspaces with RBAC & content approval workflows
- Application-level OAuth token encryption at rest & automated E2E test suite
- Interactive drag-and-drop content calendar & reusable brand-voice presets

---

<div align="center">

**B.Tech (CSE) Major Project · School of Engineering & Technology, Sangam University, Bhilwara**  
**Author:** Lalit Prajapat (`2023BTCS026`) · **Supervisor:** Ms. Heena Kumawat · **HOD:** Dr. Pallavi Krishna Purohit

</div>
