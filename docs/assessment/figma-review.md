# Figma revision and walkthrough evidence

- [Editable design file](https://www.figma.com/design/N5wpkbmJvMA19esfgqlKCV)
- [Prototype starting at Desktop Discover](https://www.figma.com/proto/N5wpkbmJvMA19esfgqlKCV?node-id=2-2&starting-point-node-id=2%3A2&scaling=min-zoom)
- Account verified in the Figma menu as **Is Wesley**, using the account specified
  by the user. Created through browser controls and Figma's built-in agent; no
  Figma MCP tool calls or paid upgrades were used.
- File title: **CampusBook — Revision Design & Flow**. Banner explicitly says
  **CURRENT review · 2026-12-02 · AFTER implementation · Not evidence of pre-coding approval.**

## Inspected structure

Eight editable screen frames: Desktop Discover, Mobile Discover, Select Space &
Time, Review Details, Pending Result, My Bookings, Teacher Review, Connection/Conflict.
The layer panel also contains the local reusable component kit: Button, Input,
RoomCard, Status, Notice and Stepper. Selecting Button showed real component
configuration, a Label property and Primary/Secondary/Danger variants; Desktop
Discover showed a 1440px frame and auto-layout controls. It is not a screenshot
of the application. Branch-flow and recovery states are included in the design.

## Observed prototype walkthrough — 2026-12-02

| Action | Actual observed result |
| --- | --- |
| Desktop Discover: Find a space | Navigated from frame `2:2` to Select Space & Time `2:12` |
| Select: Next | Navigated to Review Details `2:17`; text says no booking request is created by this step |
| Review: Confirm Booking | Navigated to Pending Result `2:22`; displayed **Request submitted! Status is PENDING. Please wait for teacher approval.** |
| Pending Result: My Bookings | Navigated to My Bookings `2:27`; submission record explicitly labelled a pending snapshot |

The teacher approval control is linked to a separately labelled **simulated saved
approval**. Its configuration was visible in the agent's completed prototype
summary; this record does not claim a hosted teacher transaction or that every
prototype branch was clicked. The live application's database-backed statuses
and the Figma simulation must not be confused.

## Purposeful differences from the app

- Figma uses a clearly labelled illustrative schematic; the actual PWA uses the
  supplied historical floor-plan PNGs with traced SVG outlines. No school plan
  imagery was uploaded into this new design file.
- The Figma fixtures use a fixed example room/date/time. The PWA reads live room
  records and availability and validates the actual selected time.
- Figma presents review states as separate frames to explain the task. The app
  uses a responsive drawer with a stepper.
- Figma uses a pending submission snapshot and a separate teacher approval
  simulation to work within free native prototype interactions. The app refreshes
  the owner's dashboard from shared Supabase data after real teacher approval.
- Lab 210/211 remain list-only because their plan positions are unresolved. Current
  room names, the 1F alias and booking eligibility still need PAS confirmation.

The built-in agent reported that the daily free AI credits were exhausted after
this generation. The design and prototype remain editable; no upgrade was made.
Student critique, teacher review and real user feedback remain required. This
later artifact cannot repair or backdate a missing original planning checkpoint.
