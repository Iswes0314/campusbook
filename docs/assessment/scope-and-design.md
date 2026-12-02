# Scope, flow and design review

**Status: retrospective scope clarification and proposed revision plan.** Not
evidence of pre-coding teacher approval or original Figma planning.

## User and core problem

Intended primary user: a PAS student trying to request an approved campus space
for a specific time. Secondary user: a teacher deciding whether to approve that
request. This is a design hypothesis from the brief; observation is still needed.

Core task: find a space, choose a future Taipei time, review, authenticate, submit
a pending request, then check the teacher's stored decision in My bookings.

## Three priorities

1. **Truthful reservation status.** The interface cannot promise a room before
   teacher approval and a database acknowledgement. Clear pending explanation at
   selection, review, result and dashboard.
2. **Reliable shared availability and access.** PostgreSQL exclusion/RLS rules
   protect simultaneous requests and account boundaries independently of controls.
3. **Findable campus spaces.** The SVG map and a searchable room list offer two
   routes to the same database room. Unknown locations are disclosed, not guessed.

Intentional exclusions: payments, real school room authority, public student
directories, push/email notifications, cancellation/rejection states, capacity
recommendations and invented equipment. The requested schema has only pending and
confirmed; adding cancellation would require an approved schema/flow change.

Plausible alternative: a teacher-maintained form and spreadsheet. It would reduce
implementation complexity but require manual conflict checks and separate status
communication. CampusBook is worthwhile only if the shared-state tests succeed.

## Observable success criteria

| Criterion | Measurement | Pass condition |
| --- | --- | --- |
| Find and request | Observe 3 students, without coaching, on mobile | Each finds a named approved space and reaches a database-backed pending receipt within 2 minutes, and explains that pending is not approval |
| Shared correctness | Two students submit overlapping requests, teacher approves winner | Exactly one accepted request; conflict message for loser; teacher's confirmed result persists after reload in owner's account |
| Boundaries and delivery | Direct permission tests, disconnected submission, mobile install | Other student cannot read/edit booking; no success for lost acknowledgement; installed app opens from home screen over HTTPS |

The thresholds are proposed evaluation criteria, not achieved results. Teacher
should confirm suitability before the observed sessions.

## Flow and exceptional outcomes

```mermaid
flowchart TD
  A[Choose floor and space] --> B[Select date and time]
  B --> C{Valid future interval?}
  C -- No --> B
  C -- Yes --> D[Read current availability]
  D -- Conflict or connection failure --> B
  D -- Available --> E[Review room and time]
  E -- Back --> B
  E -- Signed out --> F[Log in; recover selection in same tab]
  F --> B
  E -- Submit as signed-in student --> G{Database accepts request?}
  G -- No or unverified response --> H[Explain error; check My bookings before retry]
  G -- Pending row returned --> I[Pending receipt]
  I --> J[Teacher reviews request]
  J --> K{Database saves approval?}
  K -- Yes --> L[Confirmed shown on refreshed owner dashboard]
  K -- No --> M[Approval error; refresh authoritative status]
```

## Figma review checklist

Original Figma link/version/date: **not supplied**. A current review file was
created through the browser in Is Wesley's account on 2026-12-02:
[CampusBook — Revision Design & Flow](https://www.figma.com/design/N5wpkbmJvMA19esfgqlKCV).
It is explicitly labelled a later revision, not evidence of planning before the
original code. It uses a labelled illustrative schematic, not uploaded school
floor-plan imagery. Eight screen frames and a reusable component kit were observed
in the layer panel; [the observed prototype walkthrough and differences](figma-review.md)
are recorded separately.

Create/review frames at 390px and 1440px for: discovery (both floors), selected
room/time, review, pending receipt, personal dashboard, teacher dashboard, empty,
conflict, offline and authentication. Use the existing color tokens: ink
`#122e3b`, primary `#16745d`, error `#dc2626`, background `#f7f9fb`.

- Clear disclaimer; full pending explanation visible before submission.
- At least 44px touch controls; keyboard focus, floor arrows, Enter/Space shapes.
- Map zoom preserves image/polygon alignment. Room list provides readable names.
- Do not use color alone for availability or status; text labels accompany it.
- Review step has Back; failures preserve selection; sign-in stores only a short
  lived room/time selection in this tab, never a success state.
- Compare each frame to the implementation, record intentional differences and
  actual test results. Do not claim that post-coding frames preceded coding.

Student-owned proposal revision: **to complete**.
Teacher approval name/role/date/evidence: **to complete**.
Scope changes since original approval and teacher confirmation: **to complete**.
