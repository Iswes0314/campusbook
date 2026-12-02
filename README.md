# CampusBook

Next.js App Router + TypeScript + Tailwind CSS + Supabase Auth/PostgreSQL + next-pwa. Deployment target: Vercel. Node.js 24 LTS is recommended.

**PAS classroom prototype — bookings are for testing only.**

## Run locally

From this `campusbook` directory:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Copy `.env.example` to `.env.local` in a fresh checkout. The environment file is intentionally excluded from Git.

GitHub is the primary source for ongoing development. Use a temporary or other non-Desktop checkout, then commit and push updates back to this repository. The original CampusBook copy inside the Desktop Minecraft mod folder is not needed after migration.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://ysxxcsnzvpsqrgzvucgc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_clDxjkAa8V3YiS0DgEcSqA_ZIsx53oc
```

Use the project base URL, without Markdown brackets or `/rest/v1/`. The supplied `sb_publishable_` key works with this environment variable name. These are intentionally browser-visible values. Authorization is enforced by the database's RLS and grants. No service-role key belongs in this app.

## Configure Supabase Auth

The original SQL migration has already been applied to your project. Do not run it again against that same database. Apply only new incremental migrations: `20261202000100_validate_campus_day.sql` hardens new requests against invalid, infinite and overnight Taipei intervals. Existing records are preserved.

1. Under **Authentication → Sign In / Providers → Email**, enable email/password sign-in. Keep email confirmation enabled and set the minimum password length to at least 8.
2. Under **Authentication → URL Configuration**, use `http://localhost:3000` as the development Site URL. Add `http://localhost:3000/auth/callback**` to Redirect URLs. The suffix permits the app's safe `next` query parameter; redirects are restricted to known internal paths in code.
3. For a deployment, set Site URL to your final HTTPS Vercel/custom domain and add `https://YOUR-APP.vercel.app/auth/callback**`. Add each permitted preview origin separately if you test email links there. Retain the localhost redirect only while you need it.
4. Configure a [custom SMTP provider](https://supabase.com/docs/guides/auth/auth-smtp) before allowing students to sign up. Supabase's default email service restricts delivery to project team addresses and has testing limits.
5. Email links use PKCE: open the confirmation/reset email in the same browser and device where you requested it. This is a [Supabase PKCE requirement](https://supabase.com/docs/guides/auth/sessions/pkce-flow#limitations).

The default Supabase email templates using `{{ .ConfirmationURL }}` work with these flows. Password reset is available at `/forgot-password`.

## Enable a teacher

Have the teacher sign up and confirm their email. In the Supabase SQL Editor, run as the project administrator:

```sql
insert into campusbook_private.teachers (user_id)
select id from auth.users where email = 'REPLACE_WITH_TEACHER_EMAIL'
on conflict (user_id) do nothing;
```

Verify that the statement inserted the intended user. The teacher then visits `/admin` directly. That route is intentionally absent from public navigation. The UI checks `is_teacher()`; the database independently enforces teacher-only updates. Roles never come from editable signup metadata.

To remove access:

```sql
delete from campusbook_private.teachers
where user_id = (select id from auth.users where email = 'REPLACE_WITH_TEACHER_EMAIL');
```

## Booking behavior

- `/` loads the real seeded room inventory from Supabase, with 1F/2F SVG maps, a room-selection sidebar, and date/time availability search. Selecting either a polygon or a room card opens `BookingWizard` for the actual database room.
- `public/floor1.png` and `public/floor2.png` were rendered from the supplied floor-plan PDFs. `src/lib/room-map.ts` contains the traced `ROOM_OUTLINES` and source labels. Use original-image pixel coordinates in the `2200 x 1555` SVG viewBox: `points="x1,y1 x2,y2 ..."`. Eleven spaces have traced navigation outlines. Lab 210/211 are list-only because their names do not match laboratory labels on the supplied plan. The Multi-purpose Rm alias is disclosed. PAS must verify current labels and eligibility; see `docs/assessment/investigation.md`. Irregular polygons and L-shaped boundaries are supported. Image and overlay scale together; hover and keyboard focus fill shapes with semi-transparent red. Every inventory room also remains reachable through the searchable sidebar. Availability searches keep unavailable rooms visible in gray instead of removing their map shapes. Zoom controls scale image and SVG together.
- The wizard has three steps: select space/time, review details, and result. Next performs only a read-only availability check. Back preserves the chosen room and time. Guest sign-in retains the selection in sessionStorage for 30 minutes in the same tab; availability is checked again. No identity, status or credentials are stored in that draft. Confirm Booking requires authentication and submits the pending request. Step 3 appears only after a verified database response and displays exactly: `Request submitted! Status is PENDING. Please wait for teacher approval.` Network errors and conflicts leave the user on the current step with an error.
- Times are always interpreted and displayed in `Asia/Taipei` (UTC+8), regardless of a visitor's device timezone. Requests start in the future and end later on the same date.
- `create_reservation` supplies the authenticated user ID and returns a stored `pending` row. The client never sends a desired status.
- **Pending means the room is not yours yet. You must wait for teacher approval.**
- `/bookings` queries the signed-in user's reservations; `/dashboard` redirects there for compatibility. `/admin` queries the teacher's permitted list and calls `approve_reservation`.
- A status is rendered as Confirmed only from a database query or validated approval response. There is no optimistic approval.
- On lost network acknowledgements, the client reports that the change could not be verified. A server may have committed before the response was lost. Check My bookings before retrying.
- The SQL exclusion constraint rejects concurrent overlapping requests with `23P01`; the UI shows exactly: `This room is already booked or pending for this time.` Back-to-back slots are allowed.
- Lists refresh every 30 seconds while the page is visible, on focus/reconnection, and manually. A failed refresh hides the old list rather than presenting stale statuses as current.
- The requested schema has only pending and confirmed states. Cancellation, rejection, editing, and deletion are not exposed.

## PWA

`public/manifest.json` and real PNG icons provide installation metadata. `next-pwa` generates `public/sw.js` and the Workbox runtime during `npm run build`. `PwaControls` explicitly registers the worker for App Router.

The worker precaches public assets and versioned build assets, while live documents, RSC payloads, and Supabase responses use NetworkOnly. Failed document navigation receives `public/offline.html`. No booking is queued or replayed offline, and no API response is cached. The offline notice contains no booking statuses.

The development server disables PWA generation. For the actual installable build:

```powershell
npm run build
npm start
```

On localhost, inspect **DevTools → Application → Manifest / Service Workers**. On a phone, deploy to HTTPS first. In Chrome on Android choose **Install app**; in Safari on iOS choose **Share → Add to Home Screen**. A plain HTTP LAN address is not sufficient for mobile service workers.

Do not replace the build command with bare `next build`: `next-pwa` uses Webpack, so the scripts explicitly use the [Next.js `--webpack` option](https://nextjs.org/docs/app/api-reference/cli/next).

## Deploy to Vercel

1. Put the project in a Git repository, commit `package-lock.json`, and push it to your Git provider. `.env.local`, `.next`, `node_modules`, and generated workers are ignored. The PNG icons are included in source; regenerate them with `npm run icons` if changed.
2. In Vercel choose **Add New → Project** and import that repository. Set **Root Directory** to `campusbook` if you pushed the parent folder, or leave it at the repository root if the repo contains this project's files directly.
3. Choose the **Next.js** framework preset and **Node.js 24.x**. Set Install Command to `npm ci` and Build Command to `npm run build`. Leave Output Directory at the Next.js default.
4. Add these variables under **Settings → Environment Variables** for Production, Preview, and Development as needed:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://ysxxcsnzvpsqrgzvucgc.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_clDxjkAa8V3YiS0DgEcSqA_ZIsx53oc` |

5. Deploy. After the first deployment, update Supabase's Site URL and Redirect URLs to the exact deployed origin as described above.
6. Redeploy after changing either `NEXT_PUBLIC_` variable: Next.js embeds these values at build time.
7. Verify signup, email confirmation, student requests, teacher approval, and installability on the deployed HTTPS origin.

No Vercel database, server-side secret, or service-role environment variable is required. `src/utils/supabase/client.ts` uses the official SSR browser client with cookie storage; `server.ts` creates a fresh cookie-aware client per request. `src/proxy.ts` refreshes sessions on protected routes and prevents response caching. The `/admin` Server Component validates the user and teacher role before rendering. PostgreSQL independently enforces ownership and approval. Reservation lists are loaded fresh in the browser.

## Checks

```powershell
npm run typecheck
npm test
npm run test:sql
npm run build
```

An optional `npm run check:supabase` performs read-only API checks against the project in `.env.local`. The current project passed: 13 rooms returned, availability RPC available, and anonymous reservation access denied with HTTP 401. If the API later reports a missing schema/table, check the exact project in the Supabase SQL Editor:

```sql
select to_regclass('public.rooms') as rooms,
       to_regclass('public.reservations') as reservations;
```

If either is null, the full migration has not been applied to that database; inspect the SQL Editor's execution result and apply it to a fresh project/schema as appropriate. If both exist, refresh the API schema cache:

```sql
notify pgrst, 'reload schema';
```

The lockfile overrides `serialize-javascript` to patched version `7.1.4` for next-pwa's legacy build toolchain.

`npm test` covers campus timezone conversion, invalid dates, safe redirects, conflict messaging, offline refusal, database acknowledgement before success, SVG keyboard selection, and wizard navigation/error states. UI tests verify that Next does not create a reservation, Back preserves edits, duplicate submissions are blocked, and success waits for the database acknowledgement. `npm run test:sql` applies the SQL to an isolated PGlite PostgreSQL engine with a minimal Auth fixture. It checks RLS, teacher approval, and overlap constraints without modifying your hosted database.

Before classroom rollout, use two student accounts and one teacher account to test the full flow on Supabase. Submit overlapping requests in parallel sessions and verify that only one succeeds. Disable networking during submission: no success or Confirmed state should be manufactured. Authenticated browser flows and cross-session concurrency require those test accounts and have not been inferred from the local engine tests.

## File structure

```text
campusbook/
├── .env.example                 # Public Supabase configuration
├── .env.local                   # Local configuration, ignored
├── next.config.mjs              # next-pwa, caching, security headers
├── package.json / package-lock.json
├── postcss.config.mjs / tsconfig.json / next-env.d.ts
├── vitest.config.ts
├── public/
│   ├── manifest.json / offline.html / robots.txt
│   ├── floor1.png / floor2.png
│   └── icons/                   # 192px, 512px, maskable, Apple PNGs
├── scripts/
│   ├── generate-icons.mjs
│   └── bundle-source.mjs
├── src/
│   ├── app/
│   │   ├── layout.tsx / page.tsx / globals.css
│   │   ├── login/page.tsx / signup/page.tsx
│   │   ├── forgot-password/page.tsx / reset-password/page.tsx
│   │   ├── auth/callback/page.tsx
│   │   ├── bookings/page.tsx / dashboard/page.tsx / admin/page.tsx
│   │   └── error.tsx / not-found.tsx
│   ├── components/
│   │   ├── providers.tsx / site-shell.tsx / ui.tsx
│   │   ├── pwa-controls.tsx / auth-guard.tsx
│   │   ├── auth-panel.tsx / auth-callback.tsx / reset-password-form.tsx
│   │   ├── FloorMap.tsx / BookingWizard.tsx / time-fields.tsx
│   │   ├── FloorMap.test.tsx / BookingWizard.test.tsx
│   │   ├── BookingForm.tsx       # Compatibility export for BookingWizard
│   │   └── booking-dashboard.tsx
│   ├── hooks/use-bookings.ts
│   ├── proxy.ts                 # Next.js 16 session refresh
│   ├── utils/supabase/
│   │   ├── client.ts / server.ts
│   │   └── config.ts / fetch.ts
│   └── lib/
│       ├── database.types.ts / constants.ts / supabase.ts
│       ├── time.ts / bookings.ts
│       └── time.test.ts / bookings.test.ts
└── supabase/
    ├── migrations/20261201000100_campusbook.sql
    └── tests/schema.test.cjs
```

Run `npm run source:bundle` to generate `FRONTEND_CODE.md`, containing the complete text source file by file. The separately generated lockfile stays in the project for reproducible installation.

## Assessment evidence and continuous checks

See [the rubric evidence index](docs/assessment/README.md) for the reconciled PAS inventory, focused scope, three decision records, honest process journal, actual verification results and human test worksheets. Planning notes prepared after implementation do not establish pre-coding Figma or teacher approval.

GitHub Actions runs unit/UI tests, isolated SQL checks, type checking and the production build for pushes and pull requests. It uses only the public configuration; no hosted test accounts or privileged credentials are committed. Vercel continues deploying the main branch independently; this workflow is not a deployment gate unless configured separately.
