# Feed store orders

A small ordering app for a farm and feed store: customers order feed for pickup or
delivery from their phone, and staff work through open orders on a dashboard.

![Order form on a phone](docs/order-form-phone.png)

**Stack:** Next.js 16 (App Router, Server Actions), TypeScript, Tailwind CSS,
Supabase (Postgres, Auth, Row Level Security), Python, GitHub Actions, Playwright.

## What's in it

| Part | Where |
|---|---|
| Customer order form (mobile-first) | `src/app/page.tsx`, `src/app/order-form.tsx` |
| Server-side validation (Zod) | `src/lib/orders.ts`, `src/app/actions.ts` |
| Staff sign-in and open-orders dashboard | `src/app/staff/` |
| Session refresh + `/staff` redirect | `src/proxy.ts` |
| Database schema and RLS policies | `supabase/migrations/0001_orders.sql` |
| Daily order report (scheduled) | `scripts/daily_report.py`, `.github/workflows/daily-report.yml` |
| Tests | `tests/order-form.spec.ts` (Playwright, phone viewport), `scripts/test_daily_report.py` |

## Security model

- The browser and server only use the public **anon key**. Every query runs as the
  visitor, so **Row Level Security** decides what they can do:
  - anyone can **insert** an order, but only with status `new`;
  - only users listed in `staff` can **read** or **update** orders;
  - nobody can **delete** orders through the API (no delete policy).
- Being logged in is not enough to see orders; the user must also be in `staff`.
- The **service role key** (bypasses RLS) is used only by the daily report and lives
  only in GitHub Actions secrets. It is never in the repo or the app.
- `.env*` files are git-ignored; `.env.example` lists the variable names only.
- Input is validated twice: Zod in the Server Action for friendly errors, and
  `CHECK` constraints in Postgres so bad data can't get in another way.

## Run it

1. Create a free Supabase project, then run `supabase/migrations/0001_orders.sql`
   in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
3. Create a staff user under Authentication > Users, then add them:
   `insert into public.staff (user_id) values ('<the user id>');`
4. `npm install`, then `npm run dev` and open http://localhost:3000.

Tests: `npm test` (Playwright, runs in installed Microsoft Edge) and
`npm run test:report` (Python report).

## Daily report

`.github/workflows/daily-report.yml` runs `scripts/daily_report.py` every day and
on demand. It needs repo secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
The report is written to the run summary; if the script fails, the run goes red
and GitHub emails the repo owner, which is how you know it ran.
