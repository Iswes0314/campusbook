# CampusBook — Checkpoint 1: Research & Feature Strategy

**Working reconstruction prepared after implementation, not a claim of an
in-class submission.** The supplied Progress 1 PDF is an assignment sheet, not
evidence that the student completed these activities. Use genuine original work
where it exists. Keep student writing distinct from the AI-assisted draft below.

## 1. PAS investigation: initial evidence

See [the source-labelled inventory](investigation.md). Evidence labels:

- **Verified from supplied source:** labels visible on the historical floor plans;
  configured database contains the 13 original prototype names.
- **Assumption to test:** students benefit from combining map discovery with a
  searchable list and a separate review step. No student observation establishes it yet.
- **Needs school confirmation:** current names, locations, eligibility, hours,
  equipment, publication permission, and approval of the Lab 210/211 names.

Comparable-product principle and limitation: OpenTable's date/time search helps
people evaluate availability before submission. Its instant confirmation model
does not establish school approval, so CampusBook must retain pending status.
Source links and limitations are in investigation.md.

## 2. Primary user and core task

AI-assisted hypothesis: a PAS student arranging a future study or project session
needs to find an approved space and track a request through teacher review. The
specific obstacle and its frequency still need observation; do not claim that PAS
currently has booking conflicts or inefficient procedures without evidence.

Student statement: My primary user is _____. They need to _____ when _____. The
main obstacle is _____, supported by _____. If unverified, I will check it by _____.

Proposed end-to-end task: find a space, choose a future time, review, submit a
pending request and later see the teacher's persisted decision.

## 3. Five feature candidates and rationale

**Student's own initial note before AI:** original user-need statement and first two
feature ideas are not supplied. Link them here if they exist; do not backdate this
later candidate table as your starting note.

| Candidate | User action | Need / evidence basis | Value | Requirements / risk | Observable test |
| --- | --- | --- | --- | --- | --- |
| A. Map plus searchable room list | Locate a named space across floors | Supplied two-floor plans; user reported incomplete clickable rooms | Spatial discovery plus readable fallback | Current labels/geometry and school permission; incomplete map can mislead | User finds requested room without coaching |
| B. Time search and review | Check interval and edit details before request | Brief's valid-time and conflict boundaries; comparator pattern | Avoid accidental room/time choices | Taipei time validation, shared advisory availability, stale responses | Back preserves edits; invalid intervals rejected |
| C. Request tracking and teacher review | Submit pending; check saved approval | Explicit status/permission requirements | Understand whether a room is approved | Auth, RLS, two roles, truthful acknowledgements | Owner sees same saved result after refresh and on second device |
| D. Notifications | Receive a message after teacher decision | Hypothesis only; no observed need yet | Could reduce manual checking | Consent, delivery, privacy, provider limits and maintenance | Determine whether users miss approvals without notifications |
| E. Equipment/capacity recommendations | Filter by verified requirements | Hypothesis only; no verified equipment/capacity source | Could help select appropriate space | Accurate inventory, ongoing maintenance; invented data would mislead | Teacher verifies fields; users select suitable rooms |

## 4. Priorities, trade-off and flow

A, B and C: build first, because together they form the complete request task.
D: defer, because the dashboard already provides status and notification value is
unverified. E: defer until PAS supplies reliable fields. Security, truthful status,
conflict prevention and PWA delivery remain required regardless of priorities.

Draft trade-off argument (student should evaluate and rewrite; 119 words):

One approach is to make every labelled room on the plan immediately clickable.
Another is to map only inventory spaces whose locations match the supplied
evidence and keep unresolved rooms in a clearly labelled list. I currently prefer
the second approach because the plan does not identify Lab 210 and Lab 211 as
laboratories. It gives up the appearance of a complete map, and a student may need
an extra step to locate those labs. It gains a more honest distinction between a
configured prototype name and an established location. A current teacher-approved
plan or a permitted walk-through that confirms those exact labels would justify
adding the missing polygons. User testing should also check whether the list
fallback makes the uncertainty understandable.

Flow and three measurable success criteria: [scope-and-design.md](scope-and-design.md).
They are proposals, not claims that tests or teacher review have happened.

## 5. Peer challenge and revision — student evidence required

Partner name/role and date: not collected.

1. Claim needing stronger evidence: _____.
2. Feature whose value/priority is questionable: _____.
3. Confusing step or likely failure: _____.
4. Alternative worth considering: _____.
5. Change I will make, and why: _____.
6. Choice I will retain, and why: _____.

## 6. Process journal and exit ticket

See [process-journal.md](process-journal.md) for the reconstructed engineering
timeline. Preserve exact meaningful prompts and output links; add your own
verification and next decision. The current prompt “make it perfect” authorized a
revision; it does not prove independent school research or an original proposal.

Student answers: What did I verify today? What still needs approval? Which feature
has the strongest evidence? Which did I remove/defer? What exactly will I do next?

## 7. Individual perspective-taking reflection

Write 100–150 words in your own voice: your initial feature idea, another user's
possible perspective, the tension, your design response and trade-off, and the
assumption you still need to test. A hypothetical perspective is acceptable when
labelled as such. Do not invent a quote or claim to have consulted someone.

Prompt for thinking, not a completed student reflection: could a student who uses
a keyboard or cannot read tiny plan labels complete your map-first experience?
What should remain available through the room list, and how would you test it?
