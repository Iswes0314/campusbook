# Verification report — 2026-12-02 revision

## Story

A student locates a configured prototype space, checks a future Taipei interval,
reviews it and submits through Supabase. Only a stored pending acknowledgement
produces a receipt; only a saved teacher approval produces confirmed status.

## Executed automated checks

| Check | Expected | Observed result | Limit |
| --- | --- | --- | --- |
| `npm test` | Room selection, navigation and error safeguards pass | **51 passed, 7 test files** | UI RPC responses are fixtures, not live hosted writes |
| `npm run test:sql` | Grants/RLS, approvals and overlapping/invalid intervals enforced | **34 passed** | Isolated PGlite engine; identity claims simulated; not multi-session hosted concurrency |
| `npm run typecheck` | No TypeScript errors | **Passed** | Static validation only |
| `npm audit` after sharp update | No known dependency advisories | **0 vulnerabilities reported** | Snapshot of npm advisory database, not a security guarantee |
| `npm run build` | Production compile and static generation finish | **Passed**, all 10 static pages generated; protected `/admin` dynamic | Earlier restricted run hit a Windows permission error; final normal-access run exited 0 |
| `npm run check:supabase` | Real read-only API and access checks | **200** rooms (13, both floors); **200** availability; **401** anonymous reservation access | Does not exercise authenticated writes or apply the incremental migration |

## Specific regressions covered

- All six 2F central classrooms have selectable SVG outlines bound to database IDs.
- Unresolved Lab 210/211 positions do not receive invented map polygons.
- Unavailable rooms stay visible and refuse pointer/keyboard selection; clearing
  the time filter restores selection.
- Room-name search filters cards while leaving map geometry visible.
- Failed room refresh hides selectable data and reports the connection error.
- Image and SVG zoom together, with reset available.
- Server-rendered date controls remain stable across calendar days, avoiding a
  build-date versus browser-date hydration mismatch after midnight.
- Next is read-only; Back preserves edits; duplicate submission blocked while busy.
- Pending result waits for acknowledgement; wrong owner/time/status responses
  and network/conflict failures cannot manufacture success.
- A short-lived selection draft survives the sign-in journey, expires and is
  consumed once. Storage failure does not block authentication.
- SQL rejects wrong-user insertion, student approval/deletion, protected role
  assignment, overlaps, past times, reversed/zero/infinite/overnight intervals.
- SQL allows adjacent slots and the same interval in different rooms.

## Hosted and browser checks

Current revision, local **production** build on `127.0.0.1:3300`, with real
read-only Supabase calls:

- Both floors loaded; 2F exposed eight SVG room shapes and all ten room cards.
- Clicking Classroom 206's polygon selected that exact room. Next reached review
  after the hosted availability response; guest Confirm Booking was disabled.
- Back restored the same room/time; zoom control changed its indicated scale.
- 390 × 844 check: document scroll width **375**, viewport **390**; booking drawer
  width approximately **375**, so no horizontal document overflow. No console
  errors were captured during this flow.
- `/admin` redirected a signed-out visitor to `/login?next=/admin`.
- Browser testing found that the first zoom increment could be masked by the
  SVG's mobile minimum width. The minimum width now scales with zoom. On the
  deployed release, the same first increment changed rendered SVG width from
  **560px to 840px**, with document width still **375px** at a **390px** viewport.

The incremental same-day trigger replacement was applied through the existing
project's Supabase SQL Editor, which returned **Success. No rows returned**. A
subsequent read-only check returned `same_day_guard_installed = true` and
`room_count = 13`. No reservation rows or teacher memberships were created for
these checks. The full 34-check permission suite still runs only in PGlite.

Release `cc1527db7911e5f4b5ab48e68e8d939b954f774d` was deployed from GitHub `main`:

- Vercel production deployment `dpl_DsaHCtCLD5qTmyUd1GA8RCT653fh`: **READY**;
  alias [campusbook-dusky.vercel.app](https://campusbook-dusky.vercel.app), build
  approximately **52 seconds**.
- [GitHub Actions run 46809075831](https://github.com/Iswes0314/campusbook/actions/runs/46809075831):
  **completed / success** for that exact commit. Repository remained private.
- Direct HTTPS checks of `/`, `/manifest.json`, `/sw.js`, both floor PNGs and
  `/offline.html`: **200**, with expected HTML/JSON/JavaScript/image MIME types.
- Release browser check: eight 2F map shapes, ten 2F cards including list-only labs,
  corrected mobile zoom, no captured browser console errors. Viewport override reset.
- Vercel runtime error/fatal log query scoped to the deployment for the previous
  30 minutes returned **no matching logs**. No drains were configured. This is
  limited observability, not proof that every runtime or user journey is error-free.
- Temporary local preview server stopped; no Desktop CampusBook folder recreated.

The 2 December checks above did not include hosted signed-in booking or teacher
approval. The separate 3 December user-provided screenshot supplement below
adds evidence of these scenarios without changing the tested runtime code.

## Figma verification

See [the design review record](figma-review.md). The browser walkthrough reached
Discover → Select → Review → Pending, with the exact pending result text. These
are clearly labelled simulated prototype states, not Supabase transactions.

## Unresolved validation

- Cross-account conflict rejection, saved approval and owner readback:
  **supported by supplied screenshots on 2026-12-03**, see below. Exact concurrent
  timing, explicit reload action and another-device consistency remain unverified.
- Disconnection during real submission/approval and reconciliation: **not run**.
- Phone home-screen and opened-app screenshots: **supplied by Wesley on
  2026-12-03**, see below. Installation sequence not independently observed.
- Student usability feedback, independent reasoning and teacher inventory review:
  **not collected**. See human-testing.md and investigation.md.
- Figma planning predating implementation: **not evidenced**. A new design file
  is later revision/review evidence and must be labelled that way.

The schema's exclusion constraint is an important concurrency mechanism; passing
serialized fixture tests is not a claim that a real simultaneous-browser test ran.

## User-provided mobile evidence — 2026-12-03

Wesley supplied a [home-screen screenshot](../submission/evidence/phone-home-screen.png)
showing the CampusBook icon and an [opened-app screenshot](../submission/evidence/phone-app-open.png)
showing CampusBook, its exact prototype disclaimer and signed-out navigation,
with no browser address bar visible. This supports user-provided installation
and launch evidence. It does not independently establish the installation steps,
launch sequence, capture time, device model, iOS version, offline behavior or
authenticated transactions. No hosted writes were performed for this update.

Wesley also clarified that joey is a fictional name. No real participant session
or confirmation is claimed. Persona feedback in the packet is hypothetical.

## User-provided hosted booking evidence — 2026-12-03

Wesley supplied a matching Music Rm sequence for **2026-12-03, 22:30–23:30
Taipei**, request prefix **3def6d8b**:

1. [Pending receipt](../submission/evidence/pending-receipt.png): exact pending
   success message and Music Rm details.
2. [Conflict rejection](../submission/evidence/conflict-error.png): another
   signed-in account receives the exact conflict error for the same room/date/time.
3. [Before approval](../submission/evidence/admin-before-approval.png): teacher
   dashboard shows two Pending requests; owner prefix **801ba2e7**.
4. [Approval saved](../submission/evidence/admin-approval-saved.png): database
   acknowledgement, one Pending and one Confirmed after Music Rm approval.
5. [Owner readback](../submission/evidence/student-confirmed.png): the same Music
   Rm request appears Confirmed with “Approval saved in database.” The separate
   Multi-purpose Rm request **4a80cbb3** remains Pending.

These screenshots support authenticated submission, cross-account conflict
rejection, saved teacher approval and student-side readback for this scenario.
They do **not** establish exact simultaneous click timing, an explicit page-reload
action, another-device consistency, direct RLS attack attempts or network-loss
reconciliation. No 2F Computer Lab / 14:00 test is claimed. The screenshots were
provided by Wesley rather than independently captured by the report compiler.

Separately, Wesley explicitly authorized creation of a test administrator. The
account was created through the Supabase Auth form and added to the protected
`campusbook_private.teachers` table, returning exactly the intended user ID.
This is app-level teacher access, not access to the Supabase control plane.
Passwords and privileged credentials are excluded from the repository and packet.

## Dedicated reviewer accounts — 2026-12-03

At Wesley's request, separate student and teacher test users were created in the
project's Supabase Auth with confirmed email status. The teacher test user was
added to `campusbook_private.teachers`; the student was not. A SQL readback
returned `has_teacher_access = false` for the student and `true` for the teacher.

Real password sign-in through the Supabase Auth endpoint then succeeded for
both accounts. Authenticated `is_teacher()` calls returned the expected roles.
The student reservation query returned zero rows; the teacher query returned
the two existing test rows. This verifies the tested read/role scenario, not
direct update attacks or all browser journeys. No booking was created or
approved during these checks. Login details are provided only in a separate
private local access sheet, excluded from GitHub and the general project packet.
