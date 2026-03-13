# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

QuickNotes AI is a note-taking application with AI summarization capabilities, built as a technical assessment project. The app has a working auth foundation with 4 TODO features to implement in `app/app/page.tsx`.

## Commands

All commands run from the `app/` directory unless noted otherwise.

```bash
# Development (Docker - from repo root)
./setup.sh                      # First-time setup
docker compose up               # Start all services (foreground, shows logs)
docker compose logs -f app      # Follow Next.js logs only
docker compose restart app      # Restart after changes if hot reload fails
docker compose down -v          # Full reset (destroys all data)

# Development (standalone Next.js - from app/ directory)
npm run dev                     # Start dev server on :3000
npm run build                   # Production build
npm run lint                    # ESLint
```

## Architecture

**Stack**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Supabase (Postgres + Auth) + OpenAI API

**Key architectural decisions:**
- Server Actions pattern (not API routes) — see `app/app/login/actions.ts` as the reference implementation for mutations
- Server Components by default; only `app/app/login/page.tsx` uses `'use client'`
- Supabase client has two variants: `lib/supabase/server.ts` (server-side, uses cookies from `next/headers`) and `lib/supabase/client.ts` (browser-side)
- Server-side Supabase uses internal Docker URL (`http://kong:8000` via `SUPABASE_URL`); browser uses `http://localhost:8000` via `NEXT_PUBLIC_SUPABASE_URL`
- Auth middleware in `app/middleware.ts` refreshes sessions on every request via cookie sync
- Row Level Security on the `notes` table scopes all CRUD to `auth.uid() = user_id`
- UI components are shadcn/ui (manually vendored in `app/components/ui/`, not an npm package)

**Database schema** (`supabase/migrations/001_init.sql`):
```
notes (id UUID PK, user_id UUID FK→auth.users, title TEXT, content TEXT, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ)
```
Indexes on `user_id` and `created_at DESC`. Auto-updating `updated_at` trigger.

**Docker services**: app (Next.js :3000), db (Postgres :5433), kong (API gateway :8000), auth (GoTrue), studio (Supabase UI :3001), rest (PostgREST), realtime, storage, meta, inbucket (email :9000). All on `quicknotes-network` bridge.

## Environment Variables

Defined in `.env` at repo root. Key variables:
- `OPENAI_API_KEY` — required for AI summarize feature
- `POSTGRES_PASSWORD`, `JWT_SECRET` — Supabase infrastructure
- `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — pre-generated JWT tokens for local dev
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — browser-accessible

## TypeScript Path Alias

`@/*` maps to the `app/` directory root (configured in `app/tsconfig.json`).

## Implementation Notes

The 4 TODO features in `app/app/page.tsx`:
1. **TODO 1** (line ~28): Replace `hardcodedNotes` with Supabase query
2. **TODO 2** (line ~82): Create new note form/button
3. **TODO 3** (line ~101): Delete note button
4. **TODO 4** (line ~69): AI Summarize — send notes to OpenAI, display summary

Follow the Server Action pattern from `app/app/login/actions.ts`: use `'use server'`, call `createClient()` from `@/lib/supabase/server`, use `revalidatePath('/', 'layout')` after mutations.

Database types are in `app/lib/supabase/types.ts` — use the `Database` interface when creating typed Supabase clients.
