# Process journal: evidence-based reconstruction

Prepared from the available conversation and repository during the 2026-12-02
revision. This is a structured reconstruction, not an original contemporaneous
student journal. Link original proposal, sketches, Figma history, prompt excerpts
and test evidence where available. Do not fabricate missing history.

| Phase | Meaningful user direction | Result / human action / limitation |
| --- | --- | --- |
| Brief | PAS inventory; PWA; pending vs teacher approval; database conflict prevention | Next.js/Supabase app and SQL prepared; school eligibility not independently established |
| Database setup | User reported empty Table Editor, then asked for SQL in chat | User later reported rooms/reservations created; read-only API checks confirmed configured inventory |
| Local implementation | User requested files created locally rather than printed | Frontend, auth, dashboards and PWA implemented |
| Maps | User supplied floor-plan PDF paths and requested dummy hotspots, then SVG polygons | PNG plans and placeholder polygons implemented; initial outlines were incomplete and provisional |
| Wizard | User requested select/review/result and exact pending wording | Database-backed pending workflow; automated failure/navigation tests |
| Repository migration | User requested private new GitHub repo and removal of only CampusBook from Desktop | Source pushed to Iswes0314/campusbook; only project copy removed, other Minecraft entries verified intact |
| Deployment | User requested Vercel connection and entered email verification code | Production deployment, public Supabase config and exact production auth callback configured |
| Map feedback | “not every room can select why?” with map screenshot | Incomplete overlays explained; evidence gap identified |
| Rubric revision | User supplied 7 × 4-point rubric, then “make it perfect” | Current map, reliability, CI and evidence-pack revision; no guarantee of a grade |
| Figma review | User requested browser control because Figma MCP allowance was exhausted; specified Is Wesley account | Correct account verified in Figma's menu; later revision file created with eight editable screen frames and a local component kit; no Figma MCP calls |

## Investigated difficult problem: a complete-looking map can still be false

Initial symptom: only a few rooms on the image could be selected. Investigation
compared the database inventory, SVG code and both supplied plan renderings.
Six central 2F classroom boundaries were missing, and the seed names Lab 210/211
did not match the plan's laboratory labels. Simply adding polygons would have
hidden this distinction. The revision traces label-matched rooms, removes guessed
lab locations, documents the 1F alias and keeps all configured spaces in the list.

Verification uses geometry/interaction tests and browser checks. Architectural
accuracy, up-to-date room labels and booking eligibility remain PAS questions.
This is a real investigated limitation, not an AI-generated story of school visits.

## Responsible AI and data handling

- User supplied a public Supabase publishable key; it is designed for client use.
  No service-role key, database password or teacher credential belongs in source.
- Teacher authority stays in a protected database table; signup metadata cannot
  grant it. Repository visibility remains private.
- The current site contains the supplied plan images. Obtain school permission
  to distribute those plans; public hosting does not establish permission.
- Booking selection recovery stores only room/time for 30 minutes in the tab.
  It does not store student identity, reservation status, tokens or passwords.
- No new paid integrations, custom domains or subscriptions are required by this
  revision. A human must approve any future paid services or budget changes.
- The Figma browser agent was given the current design specification using existing
  free access. Its generated layers were inspected in the editor; the student must
  still critique its choices and compare them to the implemented interface.
- Do not copy raw credentials or classmates' details into evidence screenshots.
- The dependency audit identified old sharp native-library advisories; the image
  tool was updated to the patched 0.35.6 release and audited again.

## Student-authored reflection — complete genuinely

1. Which AI recommendation did you accept, change and reject, and why?
2. What did you personally check on campus, in Figma and in the running app?
3. What went wrong and what evidence changed your decision?
4. Which criterion is still weakest, and what specific evidence will improve it?
5. Link original planning approval and explain the true chronology.
