@AGENTS.md

# Feed store orders

Next.js 16 + Supabase ordering app. See README.md for the layout.

## Rules
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before
  using an API. `middleware` is now `src/proxy.ts`; `cookies()` is async;
  `cacheComponents` is on, so request data (cookies) must render inside `<Suspense>`.
- Security lives in Row Level Security, not in the UI. Any new table gets RLS enabled
  and explicit policies in a new numbered file in `supabase/migrations/`.
- Never use the service role key in `src/`. Only the anon key, via `src/lib/supabase/server.ts`.
- Validate every Server Action input with Zod and re-check the user inside the action.
- After an update under RLS, `.select()` the row and check one came back: RLS blocks
  silently (zero rows, no error).
- Mobile first: tap targets at least 44px, one column on phones, no sideways scroll.

## Before saying a change is done
1. `npm run lint` and `npm run build` pass.
2. `npm test` passes (Playwright, phone viewport).
3. For a UI change, look at it at 375px wide. "It builds" is not "it works".
