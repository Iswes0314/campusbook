# Observed testing and feedback worksheet

Do not mark an item passed without performing it. Use only consenting test users,
future disposable classroom-test slots, and authorized teacher access. Do not
promote a student to teacher merely to produce assessment evidence. Requests
cannot be cancelled through this two-state prototype; agree on test cleanup with
the database administrator first.

Record environment, deployment commit, browser/device, date, expected result,
actual result, redacted evidence, issue severity, change commit and retest result.
Use roles/pseudonyms rather than student email addresses.

| ID | Action | Expected outcome | Actual / evidence |
| --- | --- | --- | --- |
| H01 | Student A submits request | Database pending; exact pending receipt; survives refresh | Supplied 2026-12-03 screenshot shows Music Rm Pending receipt, request 3def6d8b. Explicit refresh action not captured. See verification.md. |
| H02 | Student B inspects A's reservation using their own session/API | No other student's row returned | Not run |
| H03 | Student B tries direct status update / approval RPC for A | Denied or zero updated rows | Not run |
| H04 | A and B submit same room/overlapping interval concurrently in separate browsers | Exactly one saved pending request; other sees exact conflict text | Supplied 2026-12-03 Music Rm receipt and another signed-in account's same-interval conflict screenshot support rejection. Exact simultaneous timing not established. |
| H05 | Teacher approves winner; student reloads and signs in on second device | Same persisted confirmed record visible to owner | Supplied admin before/saved approval and owner My bookings screenshots match request 3def6d8b. Saved approval and owner readback observed; reload action and second device unverified. |
| H06 | Submit zero, reversed, past and overnight intervals through direct API | Invalid writes rejected; no added reservations | Not run |
| H07 | Disconnect before submit; then lose response during submit | No invented receipt/confirmation; uncertain write reconciled via My bookings | Not run |
| H08 | Teacher loses network while approving | No optimistic confirmed badge; reconnect and refresh determines stored result | Not run |
| H09 | Guest chooses a room/time, follows login and returns in same tab | Selection restored; availability and permission checked again | Not run |
| H10 | Install over HTTPS on agreed phone, launch from home screen | Standalone app opens; controls readable; disclaimer visible | Wesley supplied home-screen icon and opened-app screenshots on 2026-12-03; see verification.md. Installation/launch sequence not independently observed; no offline test claimed. |
| H11 | Installed app offline; open My bookings and attempt request | No stale status presented as current; no write queue | Not run |
| H12 | Keyboard only; 390px mobile; 200% text zoom | Floors, room list, wizard and errors usable; no document overflow | Not run |

## User observation form — repeat for each participant

- Date / device / deployment commit:
- Participant role/pseudonym and consent:
- Task (use the named success criterion):
- Time to task completion; help requested; completion/failure:
- **Observed action or exact words:**
- **Your interpretation (separate from observation):**
- Issue and severity (blocking correctness, usability, cosmetic):
- Proposed change and why it addresses the finding:
- Implemented commit:
- Retest expected / actual / evidence:
- Unresolved limitation:

Ask the participant what “Pending” means; do not teach the answer first. Avoid
leading questions such as “Was it easy?” Save only necessary redacted evidence.

## Mobile installation evidence

Agree on Android Chrome or iPhone Safari with your teacher. Record device/OS,
browser, HTTPS URL, install action, home-screen launch, standalone result, and
offline message. A fetched manifest or visible Install button alone is not a
successful installation test. Do not turn the app's instructional hint into proof.
