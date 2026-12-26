# Kavora Scientific Publishing Ltd

> Where Rigorous Science Finds Its Voice.

Production-grade academic publishing platform built with Next.js (App Router, TypeScript), Prisma, Tailwind CSS, and shadcn/ui.

## Stack

- **Web**: Next.js (App Router), React, TypeScript (strict)
- **UI**: Tailwind CSS v4 (CSS variable tokens) + shadcn/ui primitives
- **DB/ORM**: Prisma — SQLite for development, MySQL for production
- **Validation**: Zod

## Getting started

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000.

## Scripts

- `npm run dev` — start dev server
- `npm run build` / `npm run start` — production build/run
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm run db:generate` — generate Prisma client
- `npm run db:push` — sync schema to dev DB (SQLite)
- `npm run db:migrate` — create/apply dev migrations
- `npm run db:seed` — seed journals, users, sample content
- `npm run db:studio` — Prisma Studio

## Database strategy (SQLite dev / MySQL prod)

- Dev uses `prisma/schema.prisma` with `provider = "sqlite"` and `DATABASE_URL="file:./dev.db"`.
- Production uses `prisma/schema.mysql.prisma` (provider `mysql`, `@db.Text` on long fields).
- Provider-agnostic choices: string `cuid()` IDs; no native enums/Json (stored as strings, validated with Zod).

To run against MySQL:

```bash
# .env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/kavora"

npx prisma generate --schema=prisma/schema.mysql.prisma
npx prisma migrate deploy --schema=prisma/schema.mysql.prisma
```

## Reviewer invitation email (SMTP)

Configure the SMTP variables in `.env` to email reviewers when staff assigns a manuscript. Use port `587` with `SMTP_SECURE="false"` for STARTTLS, or port `465` with `SMTP_SECURE="true"` for implicit TLS. `SMTP_USER` and `SMTP_PASSWORD` may be left empty only when the SMTP host permits unauthenticated relay. Set `APP_BASE_URL` to the public HTTPS origin in production. `SMTP_REPLY_TO` is optional and is used for manually managed reviewers who respond by email.

If SMTP is unavailable or a reviewer has no email address, the assignment is still saved and its invitation state is shown in the manuscript CMS so staff can correct the configuration and retry.

## Author manuscript submissions

Authors submit through `/submit`; journal selection, author metadata, the repository URL, and the required originality/ethics declaration are saved with the manuscript. The uploaded PDF is stored in `.private/manuscripts` outside the public web directory, with access limited to the submitting author, editorial staff, and assigned reviewers. PDFs are limited to 20 MB.

This filesystem storage is for local development only. Production deployments must use durable private object storage and a corresponding access-controlled storage adapter before accepting uploads; do not use a public bucket or serve unpublished manuscripts from `public/`.

## CMS editorial workflows

- Journal configuration manages catalog metadata, the assigned editor, the standard APC, public policies, editorial-board/reviewer profiles, and issue publication.
- Manuscript details show persisted author and journal metadata, the submitted PDF, reviewer reports, related audit events, and APC invoices. Editorial staff can approve an accepted manuscript for production after all invited or accepted reviewer assignments are closed.
- The production-readiness panel is informational; DOI, issue, file, and APC checks are displayed from stored records. Similarity, ethics-review, license, and decision-time analytics are not currently modeled as manuscript data.
- Recording an APC payment is restricted to administrators. Invoice-specific waivers are supported; journal-level country or consortium waiver tiers are not configured.

## Project structure

- `app/(publisher)/` — publisher-level pages (home, journals, search, for-authors/editors, contact, login)
- `app/(journal)/[journalSlug]/` — journal-scoped pages (layout sets `--journal-accent`)
- `app/article/[articleId]/` — public article page
- `app/(dashboard)/author|editor/` — dashboards
- `app/actions/` — Server Actions (Zod-validated)
- `components/ui|shared|publisher|journal/` — UI components
- `lib/db.ts` — Prisma singleton
- `lib/queries/` — data access
- `lib/validators/` — Zod schemas
- `prisma/` — schema, mysql mirror, seed
- `types/` — shared types

## Design tokens

Defined in `app/globals.css` as CSS variables (primary `#1B3A5C`, accent `#C9A227`, ink `#1A1A1A`, muted `#5F6B7A`, surface/bg/border, success/warning/danger). Per-journal accent is set via `--journal-accent` in the journal layout.
