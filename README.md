# TCG Sales CRM

Internal B2B sales workspace for **TCG Digital** — accounts & contacts, leads, deals, activities & reminders, and a dashboard. Built to answer four questions: who is the client, what did we discuss, what deal is open, and what do we do next.

## Stack

- Next.js 16 (App Router) · TypeScript (strict) · React 19
- Tailwind CSS v4 (CSS-first `@theme` tokens) + Radix primitives, lucide icons
- Prisma ORM + SQLite for local dev (Postgres-ready schema)
- Auth.js (NextAuth v5) credentials login with server-enforced roles
- TanStack Table for the deal table, dnd-kit for the Kanban pipeline
- Custom SVG charts (bar + tick gauge) for the overview band
- Sonner toasts, React Hook Form + Zod validation

## Getting started

```bash
cd "tcg crm"
npm install
cp .env.example .env          # or use the included .env for local dev
npm run db:push               # create prisma/dev.db
npm run db:seed               # seed demo data
npm run dev                   # http://localhost:3000
```

Other scripts: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run db:reset` (wipe + reseed).

## Demo logins

Password for all accounts: `password123`

| Role | Email |
| --- | --- |
| Salesperson | `sales@tcgdigital.com` |
| Manager | `manager@tcgdigital.com` |
| Admin | `admin@tcgdigital.com` |

Role scoping is enforced on the server: salespeople see their own records, managers see the team's, admins see everything.

## Vercel prototype mode

The build creates and bundles a seeded SQLite demo dataset, so the public prototype can be tried without configuring a hosted database. Each serverless instance copies that sample database to temporary storage. Changes may not persist between requests or after an instance restarts; use only the demo accounts and sample data. This is not a production database setup.

## What's in v1

1. **Auth & roles** — credentials login, JWT sessions, role checks on every mutation.
2. **Accounts & contacts** — company + people, deal role per contact, one account page with contacts, all deals and full activity history.
3. **Leads** — 4-field quick add (name, company, email or phone, owner), qualify, and convert to account + contact + deal in one step.
4. **Pipeline** — drag-and-drop Kanban across Qualify → Discovery → Demo/PoC → Proposal/RFP → Negotiation → Won/Lost, with a loss reason required for Lost. Filters by industry, product and owner; board/table toggle.
5. **Activities & reminders** — log calls, meetings and notes; tasks grouped by Overdue, Today, Upcoming, plus a recent activity feed.
6. **Dashboard** — open deals, pipeline value, win rate, overdue tasks, weekly leads, pipeline by industry and a needs-attention list.

Global search is **Cmd/Ctrl + K**.

## Branding

- Logo: `public/brand/Crescent_Gear_and_Sparkle_Logo-removebg-preview.svg` — used directly in
  the sidebar and login page; the same file is the favicon at `src/app/icon.svg`.
- Palette (in `src/app/globals.css`): Emerald `#02856E`, Deep Teal `#036E72`, Lime `#C3CA25`,
  Gold `#FEBB19`, Deep Navy `#1D2365`, Light `#F5F8F6`, Body `#303746`.
- Fonts mirror the reference site: Geist (display), Inter (body), IBM Plex Mono (data).

## Structure

```
prisma/            schema + seed
public/brand/      logo
src/app/           routes: (app) shell, login, api/auth
src/components/ui/ shared primitives
src/components/features/  shell, dashboard, deals, accounts, leads, tasks, activities
src/lib/           constants, validation, utils, rbac, types
src/server/        queries + server actions
```

## Roadmap (not in v1)

- **Phase 2:** CSV import, RFP tracker, email/calendar sync.
- **Phase 3:** approvals, AI deal summaries, forecasting bot.
