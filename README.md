# English Chatter — AI Speech Assessment MVP

[![GitHub](https://img.shields.io/badge/GitHub-English%20Chatter-181717?logo=github)](https://github.com/bantoinese83/English-Chatter)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

> A web-based platform for young English learners (ages 5–8) to receive AI-powered pronunciation assessment. Parents register their child, record speech samples, and receive a diagnostic report with a recommended learning plan.

<p align="center">
  <img src="./public/app-screenshot.png" alt="App Screenshot" width="700" />
</p>

---

## Status

| Flow | Status |
|------|--------|
| Registration | ✅ Working |
| Recording (3 prompts) | ✅ Working |
| Azure Speech Assessment | ✅ Working (REST API) |
| Report + PDF Download | ✅ Working |
| Admin Dashboard | ✅ Working |

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Setup Guide](#setup-guide)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Troubleshooting](#troubleshooting)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router), React 19 |
| **Styling** | Tailwind CSS 4 |
| **Database** | Supabase (PostgreSQL) |
| **Storage** | Supabase Storage |
| **Speech AI** | Azure Speech Services (REST API) |
| **PDF** | @react-pdf/renderer |
| **Validation** | Zod |
| **UI** | Lucide React, CVA, clsx, tailwind-merge |

---

## Project Structure

```
ai-speech-assessment/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Root layout
│   ├── register/page.tsx        # Parent registration form
│   ├── record/[id]/page.tsx     # Speech recording (3 prompts)
│   ├── report/[id]/page.tsx     # Diagnostic report view
│   ├── admin/page.tsx           # Admin dashboard
│   └── api/
│       ├── registrations/        # POST, GET by id
│       ├── prompts/             # GET list
│       ├── recordings/          # POST (upload + assess)
│       ├── assessments/[id]/    # GET
│       ├── reports/[id]/pdf/    # GET PDF
│       └── admin/registrations/  # GET (protected)
├── components/
│   └── ui/                      # Button, Input, Label, Select
├── lib/
│   ├── azure-speech.ts          # Azure REST API pronunciation assessment
│   ├── scoring.ts               # Map Azure scores → simplified output
│   ├── supabase/                # Client + server clients
│   ├── pdf-generator.tsx        # Report PDF template
│   ├── database.types.ts        # Supabase generated types
│   └── validations/             # Zod schemas
├── supabase/
│   └── migrations/              # SQL schema
├── public/
└── .env.local                   # Secrets (gitignored)
```

---

## Quick Start

```bash
# 1. Clone & install
git clone https://github.com/bantoinese83/English-Chatter.git
cd English-Chatter
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your Supabase + Azure credentials

# 3. Run migrations (if using fresh Supabase)
# Apply supabase/migrations/20240309000000_create_schema.sql via Supabase SQL editor

# 4. Start dev server
npm run dev
```

Open **http://localhost:3000**

---

## Environment Variables

| Variable | Required | Description |
|---------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-only) |
| `AZURE_SPEECH_KEY` | Yes* | Azure Speech resource key |
| `AZURE_SPEECH_REGION` | Yes* | Azure region (e.g. `eastus`) |
| `ADMIN_PASSWORD` | No | Protects `/admin` (Bearer token) |

\* Without Azure credentials, the app runs in **demo mode** with mock scores.

### Deploy on Vercel

For [Vercel](https://vercel.com), add the same variables in **Project → Settings → Environment Variables** (for Production, Preview, and Development if you use preview branches):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AZURE_SPEECH_KEY` (optional; demo mode if omitted)
- `AZURE_SPEECH_REGION` (optional)
- `ADMIN_PASSWORD` (optional)

Redeploy after adding or changing variables. If registration returns *"Service is not configured yet"*, the Supabase env vars are missing or not applied to the deployment.

**Note:** The recordings API uses `ffmpeg-static` to convert browser WebM to WAV. The binary is included via `outputFileTracingIncludes`. If you see *"Cannot find ffmpeg"*, ensure the deployment completed successfully and the function has sufficient memory (1024 MB is configured in `vercel.json`).

---

## Setup Guide

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
3. Run the migration:
   - **SQL Editor** → paste `supabase/migrations/20240309000000_create_schema.sql` → Run
4. Create storage bucket:
   - **Storage** → New bucket → name: `recordings` → Private

### 2. Azure Speech

1. [Azure Portal](https://portal.azure.com) → **Create a resource** → search **Speech**
2. Create Speech resource:
   - Region: e.g. East US (`eastus`)
   - Name: e.g. `english-chatter-speech`
3. After deployment → **Keys and Endpoint**:
   - Key 1 → `AZURE_SPEECH_KEY`
   - Location/Region → `AZURE_SPEECH_REGION`

### 3. ffmpeg (required for browser audio)

Browsers record WebM; the server converts to WAV for Azure.

| OS | Command |
|----|---------|
| macOS | `brew install ffmpeg` |
| Windows | `winget install ffmpeg` or [ffmpeg.org](https://ffmpeg.org/download.html) |
| Linux | `sudo apt install ffmpeg` (Debian/Ubuntu) |

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Browser   │────▶│  Next.js API │────▶│  Azure Speech   │
│  (WebM)     │     │  (convert   │     │  REST API       │
│             │     │   to WAV)    │     │  (pronunciation)│
└─────────────┘     └──────┬───────┘     └─────────────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │    Supabase     │
                  │  Postgres +     │
                  │  Storage        │
                  └─────────────────┘
```

**Flow:** Register → Record 3 prompts → Upload WebM → Convert to WAV → Azure assessment → Store scores → Report + PDF

---

## API Reference

### `POST /api/registrations`

Create a new registration.

**Body (JSON):**
```json
{
  "parent_name": "Jane Doe",
  "child_name": "Alex",
  "child_age": 6,
  "grade": "1st",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "city": "New York",
  "preferred_contact_method": "email"
}
```

**Response:** `{ "id": "uuid", ... }`

---

### `GET /api/registrations/[id]`

Get registration by ID.

---

### `GET /api/prompts`

List prompts for recording (ordered by `display_order`).

---

### `POST /api/recordings`

Upload audio and run pronunciation assessment.

**Body (FormData):**
- `registrationId` (string)
- `promptId` (string)
- `audio` (File — WebM from MediaRecorder)

**Response:** `{ "recordingId": "uuid", "assessmentId": "uuid", ... }`

---

### `GET /api/assessments/[id]`

Get assessment by ID (scores, transcript, strengths, improvements, learning plan).

---

### `GET /api/reports/[id]/pdf`

Download PDF report. `id` = registration ID.

---

### `GET /api/admin/registrations`

List all registrations. Requires header: `Authorization: Bearer <ADMIN_PASSWORD>`

---

## Database Schema

| Table | Purpose |
|-------|---------|
| `registrations` | Parent + child info |
| `prompts` | Assessment prompts (seeded: 3 sentences) |
| `recordings` | Audio path + Azure raw JSON |
| `assessments` | Simplified scores, transcript, strengths, improvements, learning plan |

See `supabase/migrations/20240309000000_create_schema.sql` for full schema.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Troubleshooting

### Microphone not working

- **getUserMedia** requires HTTPS or `localhost`
- Check browser permissions (address bar icon)
- **iOS Safari:** Recording may need a user gesture (tap to start)

### Azure assessment fails

- Verify `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` in `.env.local`
- Ensure Azure Speech is available in your region
- Check server logs for `Azure Speech API error 4xx/5xx`

### ffmpeg not found

```
Error: ffmpeg not found / ENOENT / spawn
```

Install ffmpeg (see [Setup Guide](#3-ffmpeg-required-for-browser-audio)).

### Storage upload fails

- Ensure `recordings` bucket exists in Supabase
- `SUPABASE_SERVICE_ROLE_KEY` must be set (not anon key)

### Admin dashboard 401

Send `Authorization: Bearer <ADMIN_PASSWORD>` header. In browser, use a tool like Postman or add a simple auth form.

---

## License

[MIT](./LICENSE) — [English Chatter](https://github.com/bantoinese83/English-Chatter)
