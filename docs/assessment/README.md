# CampusBook assessment evidence

PAS classroom prototype — bookings are for testing only.

This is an evidence index, not a claim of a particular grade. Prepared during the
2026-12-02 revision, **after** the first implementation and deployment. It does not
establish that proposal approval or Figma planning preceded coding. Human fields
are deliberately incomplete: do not submit invented interviews or approvals.

| Rubric criterion | Evidence | Still needs a person |
| --- | --- | --- |
| PAS investigation | [Inventory and sources](investigation.md) | Verify current labels, eligibility, equipment and permission to share plans |
| Proposal / flow / scope | [Scope and success criteria](scope-and-design.md) | Student revision, teacher approval, original planning evidence |
| Decisions / judgment | [Three decision records](decisions.md) | Explain your own reasoning and evaluate the AI's changes |
| UI, Figma, PWA | [Figma walkthrough](figma-review.md), [phone screenshots](../submission/evidence/phone-home-screen.png), [launch screenshot](../submission/evidence/phone-app-open.png) | Original planning history; installation sequence and offline behavior not independently observed |
| Reliability / protection | [Verification report](verification.md), SQL/UI tests, supplied Pending/conflict/approval/owner-readback screenshots | Exact same-instant timing, direct access attacks, explicit reload and another-device check |
| Testing / feedback / revision | [Test and feedback worksheet](human-testing.md) | Observed sessions, findings and retest |
| Journal / responsible AI | [Process record](process-journal.md) | Your reflections, original artifacts and source permissions |

Start with the blocking uncertainty in [investigation.md](investigation.md). Never
turn an unknown school fact into a confident interface label just to fill a map.

The supplied Progress 1 assignment has a separate [six-section checkpoint draft
and individual reflection worksheet](checkpoint-1.md). It is clearly labelled as
a later reconstruction, with genuine student/peer fields left for completion.

## Submission checklist

- [ ] Teacher has checked the inventory and approved prototype scope.
- [ ] Original proposal/Figma artifacts linked with genuine timestamps, if they exist.
- [ ] Changes since any approved plan reviewed by teacher.
- [ ] Student has authored the ownership/reflection fields.
- [ ] Mobile installation and cross-account tests recorded with evidence.
- [ ] Test outcomes distinguish automated fixtures from the hosted application.
- [ ] Screenshots redact passwords, tokens, other students' data and private email.
- [ ] Known issues and unfinished work remain visible in the submission.

The private GitHub repository is the source of truth. Keep this assessment pack in
the repository, separate from the booking interface; it is not publicly served.

## Organized submission draft — 2026-12-03

A thirteen-page [editable Word packet](../submission/CampusBook_Submission_Packet.docx)
and matching [PDF](../submission/CampusBook_Submission_Packet.pdf) consolidate the
project index, investigation, retrospective proposal, flow, decisions, recorded
tests, reconstructed journal and student completion checklist. The flow also has
an [editable SVG source](../submission/booking-flow.svg). Human completion fields
remain explicit; this compilation does not establish missing approval or tests.
The source generator is `tools/build_submission.py` (python-docx and Pillow);
export the DOCX with Word or LibreOffice and inspect all pages after edits.

Wesley clarified on 2026-12-03 that **joey is a fictional name**. Persona feedback
is hypothetical, not a real peer session or something awaiting a real person's
confirmation. The final page contains clearly labelled AI-assisted reflection
reflections and a clearly labelled feedback sample, separate from observed evidence.
The submission PDF removes drafting prompts, the Checkpoint 1 reminder block and
the illustrative test-outcome table; actual screenshot evidence and limitations
remain. The packet omits the
teacher-approval form at the student's request; omission does not establish that
an assignment requirement was fulfilled. No fictional example is a real peer
session, teacher decision or executed test.

Wesley's supplied phone screenshots show the CampusBook home-screen icon and
opened app. They are included with their limits in the packet and verification
record. The supplied LMS text lists the deadline as 2026-12-03 11:59 p.m. and a
maximum of 28 points. No grade prediction is made.

Later on 2026-12-03, Wesley supplied Music Rm request **3def6d8b** screenshots
covering Pending, another account's conflict, administrator approval and owner
Confirmed readback. These are now included in the packet and linked in
verification.md. Exact concurrent timing and the reload action are not inferred
from still images. No classroom test was fabricated to replace missing evidence.
