# PAS investigation and source register

## What the evidence establishes

- The user supplied the 13-room inventory and two architectural PDF files named
  `04112018_L10.pdf` and `04112018_L20.pdf`. Their filename does not, by itself,
  establish their issue date or prove that they describe the current campus.
- `public/floor1.png` and `public/floor2.png` are the supplied plan renderings,
  2200 × 1555. Labels below were visually inspected in this revision.
- Supabase returns 13 room records. A database seed confirms what was configured;
  it does **not** establish teacher approval or current school booking permission.
- No capacities, equipment, opening hours, accessibility claims or student
  interview results have been verified. Equipment remains empty.

## Inventory reconciliation

All rows are included for classroom testing under the user's original scope.
**Current PAS booking eligibility is unverified for every row.**

| Prototype name | Floor | Visible historical plan label | Map handling | Current school confirmation |
| --- | --- | --- | --- | --- |
| Media Center | 1 | Media Center, 101M | Traced lower room boundary; excludes stair block | Pending |
| Music Rm | 1 | Music Rm, 102A | Traced music room, excludes drum/practice/dance rooms | Pending |
| Multi-purpose Rm | 1 | Multi-Interactive Rm, 103A | Provisional alias, explicitly disclosed | Name and eligibility pending |
| Computer Lab | 2 | Computer Lab, 202S | Traced matching labelled space | Pending |
| Classroom 201 | 2 | Classroom, 201C | Central classroom row | Pending |
| Classroom 202 | 2 | Classroom, 202C | Central classroom row | Pending |
| Classroom 203 | 2 | Classroom, 203C | Central classroom row | Pending |
| Classroom 204 | 2 | Classroom, 204C | Central classroom row | Pending |
| Classroom 205 | 2 | Classroom, 205C | Central classroom row | Pending |
| Classroom 206 | 2 | Classroom, 206C | Central classroom row | Pending |
| Multi-purpose area | 2 | Multi-purpose area, 260E | Traced matching labelled space | Pending |
| Lab 210 | 2 | No matching lab label found | List only; no invented polygon | Resolve exact location/name |
| Lab 211 | 2 | No matching lab label found | List only; no invented polygon | Resolve exact location/name |

The plan has laboratories marked 203S–206S and classrooms marked 210C and 211C.
This does not justify mapping Lab 210/211 to either set. The older implementation
used guessed polygons; this revision removes those misleading locations. Numbered
ES classrooms are also distinct from the central 201C–206C classroom row.

## Permission and verification record — complete with a teacher

| Item | Evidence to collect | Actual answer |
| --- | --- | --- |
| Current approved inventory | Teacher checks names and rooms on both floors | Not collected |
| Booking eligibility and responsible teacher | Written scope approval; conditions and hours | Not collected |
| Plan publication permission | Permission covering the Vercel-hosted PNGs | Not collected |
| Current geometry | Walk-through or authorised current floor plan | Not collected |
| User need | Observe 2 students arranging a room and 1 teacher reviewing requests | Not collected |
| Equipment/capacity | Authorised room list or teacher inspection | Not collected |

For each interview record date, participant role (use a pseudonym), consent,
direct observation/quote, interpretation, and resulting design change separately.
Do not collect student identifiers or unrelated personal information.

## Comparable products — desk research, not user research

Reviewed 2026-12-02. These are product patterns; they are not PAS policy.

1. [OpenTable: making a reservation](https://help.opentable.com/s/article/How-do-I-make-a-reservation-1505260085031?language=en_US)
   describes searching by place/date/time and checking details before a result.
   CampusBook uses early time selection and a review step. Its result must remain
   **pending**, because classroom approval differs from instant restaurant booking.
2. [Agoda: checking availability](https://www.agoda.com/en-us/info/how-can-i-check-rate-and-availability.html)
   describes selecting dates and drilling into an available property/room before
   submitting. CampusBook separates discovery from submission and keeps a visible
   room list alongside the plan. We have not conducted an Agoda usability study
   or verified that this older help article describes every current screen.

Student evaluation to complete: Which pattern helped your PAS users, what evidence
supports that conclusion, and what did you deliberately avoid copying?
