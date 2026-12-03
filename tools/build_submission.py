"""Rebuild the editable submission draft. No credentials or invented human evidence."""
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'submission'
OUT.mkdir(parents=True, exist_ok=True)
WORK = ROOT / '.submission-render'
WORK.mkdir(exist_ok=True)
BASE = 'https://github.com/Iswes0314/campusbook'
EVID = BASE + '/blob/main/docs/assessment/'
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.5), Inches(11)
sec.top_margin = sec.bottom_margin = sec.left_margin = sec.right_margin = Inches(1)
sec.header_distance = sec.footer_distance = Inches(.45)
for name in ['Normal', 'Title', 'Heading 1', 'Heading 2', 'Caption', 'List Bullet', 'List Number']:
    s = doc.styles[name]
    s.font.name = 'Times New Roman'
    fonts = s.element.get_or_add_rPr().find(qn('w:rFonts'))
    for key in ['asciiTheme', 'hAnsiTheme', 'eastAsiaTheme', 'cstheme']:
        fonts.attrib.pop(qn('w:' + key), None)
    for key in ['ascii', 'hAnsi', 'eastAsia', 'cs']:
        fonts.set(qn('w:' + key), 'Times New Roman')
    s.font.color.rgb = RGBColor(0, 0, 0)
    s.font.size = Pt(12)
    s.paragraph_format.line_spacing = 1.1
    s.paragraph_format.space_after = Pt(6)
doc.styles['Title'].font.size = Pt(19)
doc.styles['Heading 1'].font.size = Pt(15)
doc.styles['Heading 2'].font.size = Pt(12)
for name in ['Title', 'Heading 1', 'Heading 2']:
    doc.styles[name].paragraph_format.space_before = Pt(8)
    for border in doc.styles[name].element.xpath('./w:pPr/w:pBdr'):
        border.getparent().remove(border)
header = sec.header.paragraphs[0]
header.text = 'CampusBook / PAS classroom prototype'
header.runs[0].font.size = Pt(9)
footer = sec.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
footer.add_run('PAS classroom prototype — bookings are for testing only.\n').font.size = Pt(9)
footer.add_run('Submission draft — Page ').font.size = Pt(9)
field = OxmlElement('w:fldSimple'); field.set(qn('w:instr'), 'PAGE'); footer._p.append(field)
doc.core_properties.title = 'CampusBook — Submission Packet'
doc.core_properties.subject = 'Evidence index and student completion draft'
doc.core_properties.author = 'CampusBook project'

def p(text, bold=False):
    x = doc.add_paragraph()
    x.add_run(text).bold = bold
    return x

def h(text, level=1): doc.add_heading(text, level=level)
def bullet(text): doc.add_paragraph(text, style='List Bullet')
def link(label, url):
    par = doc.add_paragraph()
    hyper = OxmlElement('w:hyperlink')
    hyper.set(qn('r:id'), par.part.relate_to(url, 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', is_external=True))
    r = OxmlElement('w:r'); props = OxmlElement('w:rPr')
    color = OxmlElement('w:color'); color.set(qn('w:val'), '1A4770'); props.append(color)
    under = OxmlElement('w:u'); under.set(qn('w:val'), 'single'); props.append(under)
    r.append(props); t = OxmlElement('w:t'); t.text = label; r.append(t); hyper.append(r); par._p.append(hyper)

def table(headers, rows, widths):
    t = doc.add_table(rows=1, cols=len(headers)); t.autofit = False
    for col, width in zip(t.columns, widths): col.width = Inches(width)
    for cell, text, width in zip(t.rows[0].cells, headers, widths):
        cell.width = Inches(width); cell.text = text
        for run in cell.paragraphs[0].runs: run.bold = True
        shade = OxmlElement('w:shd'); shade.set(qn('w:fill'), 'EEEEEE'); cell._tc.get_or_add_tcPr().append(shade)
    repeat = OxmlElement('w:tblHeader'); t.rows[0]._tr.get_or_add_trPr().append(repeat)
    borders = OxmlElement('w:tblBorders')
    for edge in ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']:
        el = OxmlElement('w:' + edge); el.set(qn('w:val'), 'single'); el.set(qn('w:sz'), '4'); el.set(qn('w:color'), 'BBBBBB'); borders.append(el)
    t._tbl.tblPr.append(borders)
    for row in rows:
        cells = t.add_row().cells
        for cell, text, width in zip(cells, row, widths): cell.width = Inches(width); cell.text = text
    for row in t.rows:
        no_split = OxmlElement('w:cantSplit'); row._tr.get_or_add_trPr().append(no_split)
        for cell in row.cells:
            for par in cell.paragraphs:
                par.paragraph_format.space_after = Pt(4)
                par.paragraph_format.line_spacing = 1.0
                for run in par.runs: run.font.size = Pt(10.5)
    after = doc.add_paragraph()
    after.paragraph_format.space_after = Pt(0)
    after.paragraph_format.line_spacing = Pt(1)
    after.add_run().font.size = Pt(1)

def page(title):
    heading = doc.add_heading(title, level=1)
    heading.paragraph_format.page_break_before = True

def evidence_picture(filename, caption):
    doc.add_picture(str(OUT/'evidence'/filename), width=Inches(6.3))
    par = p(caption)
    for run in par.runs: run.font.size = Pt(10)

doc.add_heading('CampusBook', 0)
p('Submission packet and evidence index', True)
p('Pacific American School\nPrepared 3 December 2026 (Taipei)')
p('Student: Wesley\nDue: 3 December 2026, 11:59 p.m. (LMS listing)')
p('PAS classroom prototype — bookings are for testing only.', True)
h('Readiness and purpose')
p('This submission packet separates observed evidence from remaining validation. Technical checks were recorded on 2 December 2026. Wesley supplied phone and authenticated booking screenshots on 3 December, including a stored Pending receipt, conflict rejection, saved approval and student-side Confirmed readback. The LMS lists seven criteria totaling 28 points.')
table(['Evidence status', 'What it means'], [
    ('Recorded', 'Deployed app, source, automated checks, later Figma review and release records exist.'),
    ('Needs further evidence', 'Current room verification, permission to publish plans, observed peer feedback, individual reasoning and reflections.'),
    ('Hosted / phone evidence', 'Phone launch, Pending, conflict rejection, approval and owner readback screenshots supplied. Simultaneous submission timing, access attacks and network loss remain unverified.')
], [1.65,4.85])
h('Open these links')
link('Live PWA: https://campusbook-dusky.vercel.app', 'https://campusbook-dusky.vercel.app')
link('Source: ' + BASE, BASE)
link('Evidence: ' + BASE + '/tree/main/docs/assessment', BASE + '/tree/main/docs/assessment')
link('Figma: https://www.figma.com/design/N5wpkbmJvMA19esfgqlKCV', 'https://www.figma.com/design/N5wpkbmJvMA19esfgqlKCV')
link('Figma walkthrough — simulated states', 'https://www.figma.com/proto/N5wpkbmJvMA19esfgqlKCV?node-id=2-2&starting-point-node-id=2%3A2&scaling=min-zoom')
p('Private repository and Figma access must be checked with the teacher before submission. Share fictional test-account access privately; never place passwords, tokens, privileged keys or real student records in this report.')

page('1. PAS investigation and source boundaries')
p('The configured prototype contains 13 spaces. The supplied floor-plan PDFs establish visible labels, not current room names, booking eligibility or school approval. Their filenames do not establish a verified issue date. No equipment, capacity, opening-hour or accessibility policy has been independently verified.')
table(['Floor / configured room', 'Supplied plan evidence', 'Map treatment'], [
    ('1F Media Center', 'Media Center 101M', 'Mapped'),
    ('1F Music Rm', 'Music Rm 102A', 'Mapped; adjacent rooms excluded'),
    ('1F Multi-purpose Rm', 'Multi-Interactive Rm 103A', 'Provisional alias; verify with PAS'),
    ('2F Computer Lab', 'Computer Lab 202S', 'Mapped'),
    ('2F Classrooms 201–206', 'Central classrooms 201C–206C', 'All six mapped; distinct from ES rooms'),
    ('2F Multi-purpose area', 'Multi-purpose area 260E', 'Mapped'),
    ('2F Lab 210 and Lab 211', 'No matching lab labels; 210C / 211C are classrooms', 'Both list-only; no invented polygons')
], [2.1,2.75,1.65])
p('Sources: supplied 04112018_L10.pdf and 04112018_L20.pdf. The assignment handout and Progress 1 PDF are requirements, not evidence that the student performed the required work.')
h('Comparable booking patterns', 2)
p('OpenTable help describes choosing reservation criteria and checking booking details. CampusBook uses early time selection and a review step, while keeping teacher approval separate from the request receipt. Agoda’s cited help page describes date-driven availability; it supports a pattern comparison, not a claim about every current Agoda screen or measured usability.')
link('OpenTable reservation help', 'https://help.opentable.com/s/article/How-do-I-make-a-reservation-1505260085031?language=en_US')
link('Agoda rate and availability help', 'https://www.agoda.com/en-us/info/how-can-i-check-rate-and-availability.html')
h('Inventory evidence boundaries', 2)
p('Current booking eligibility, the 103A alias, Lab 210/211 locations, plan-publication permission, operating rules and management of indefinitely pending requests remain unverified. Removing a completion form does not establish these facts.')
link('Full inventory and confirmation worksheet', EVID + 'investigation.md')

page('2. One-page proposal — retrospective draft')
p('Prepared after implementation. This retrospective proposal summary does not replace an original pre-coding proposal.', True)
h('Primary user and problem hypothesis', 2)
p('Intended user: a PAS student making a prototype room request. Hypothesis: a map and explicit request status help students find spaces and distinguish requests from permission. This need requires validation; no interview or observed school problem is claimed.')
h('Core task', 2)
p('Find a space, select a future Taipei interval, review details, sign in and submit. Read the stored Pending receipt; return to My bookings for a saved teacher decision.')
h('Three priorities', 2)
bullet('Truthful status: a database-acknowledged Pending request, then a separately saved teacher approval.')
bullet('Shared reliability: database overlap protection, authenticated ownership and protected teacher access.')
bullet('Findable spaces: both floors, map and list access, time filtering and clear unresolved map locations.')
h('Scope and alternative', 2)
p('Excluded: notifications, payments, unverified capacity/equipment filters, public student directory, and cancellation/rejection/editing. The schema supports pending and confirmed only; managing indefinitely pending requests requires teacher agreement.')
p('Alternative: a shared spreadsheet with manual review. It reduces setup but relies on people to reconcile simultaneous requests and protect records. Database enforcement adds implementation and role-management complexity. The student must evaluate this trade-off independently.')
h('Proposed observable success criteria', 2)
bullet('Proposed usability target: three volunteers find a named room and reach Pending within two minutes, then explain why it is not approval. Not measured; this is a proposed target, not a course rule.')
bullet('Music Rm screenshots show Pending, a cross-account conflict and owner Confirmed readback. Exact simultaneous timing, reload and another-device checks remain unverified.')
bullet('Invalid intervals and unauthorized changes are rejected; a phone installs and launches the PWA. Automated boundary checks exist. Phone icon/open screenshots are supplied; the installation sequence was not independently observed.')
p('Original proposal or planning history, if it exists: [Link].')
link('Full scope and design record', EVID + 'scope-and-design.md')

page('3. Booking flow and Figma evidence')
# Keep an editable vector source as well as a high-resolution embedded image.
boxes = [(40,30,1660,135,'Discover: choose 1F / 2F, map or room list'),
         (40,195,1660,300,'Select: room + future Taipei start and end time'),
         (40,360,1660,465,'Review: verify details; Back preserves selection'),
         (40,525,1660,630,'Sign in if needed, revalidate, submit to Supabase'),
         (40,690,1660,795,'Stored Pending receipt → My bookings'),
         (40,855,1660,960,'Teacher saves approval → stored Confirmed status')]
im=Image.new('RGB',(1700,1010),'white'); draw=ImageDraw.Draw(im)
font=ImageFont.truetype('C:/Windows/Fonts/times.ttf',40)
svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1700" height="1010" viewBox="0 0 1700 1010"><rect width="1700" height="1010" fill="white"/>']
from xml.sax.saxutils import escape
for i,(x,y,r,b,text) in enumerate(boxes):
    draw.rounded_rectangle((x,y,r,b),radius=16,fill='#f4f4f4',outline='#444444',width=3)
    draw.text((850,(y+b)/2),text,fill='black',font=font,anchor='mm')
    svg.append(f'<rect x="{x}" y="{y}" width="{r-x}" height="{b-y}" rx="16" fill="#f4f4f4" stroke="#444" stroke-width="3"/><text x="850" y="{(y+b)/2+14}" text-anchor="middle" font-family="Times New Roman,serif" font-size="40">{escape(text)}</text>')
    if i<len(boxes)-1:
        draw.line((850,b,850,b+55),fill='#444444',width=4); draw.polygon([(837,b+40),(863,b+40),(850,b+57)],fill='#444444')
        svg.append(f'<path d="M850 {b}v55m-13-15 13 15 13-15" fill="none" stroke="#444" stroke-width="4"/>')
svg.append('</svg>')
(OUT/'booking-flow.svg').write_text('\n'.join(svg),encoding='utf-8')
im.save(WORK/'booking-flow.png')
doc.add_picture(str(WORK/'booking-flow.png'),width=Inches(6.4))
p('Failure paths: invalid input stays on Select; a conflict shows an error; network failure produces no success receipt. Availability is a read-only snapshot. The database decides the result at submission, even after a previously available search.')
p('Pending means the room is not yours yet. You must wait for teacher approval.', True)
p('A successful stored request displays: “Request submitted! Status is PENDING. Please wait for teacher approval.”')
h('Design evidence and timeline', 2)
p('The editable Figma file was created on 2 December 2026 after implementation. Eight frames and reusable components support a simulated Discover → Select → Review → Pending → My bookings walkthrough. It is later review evidence, not evidence of pre-coding planning or a live database transaction.')
p('Purposeful differences: Figma uses a schematic map, fixed example data and separate frames. The app uses supplied plans, Supabase records and a responsive booking drawer. Original planning evidence must be linked separately if available.')
link('Figma walkthrough observations and differences', EVID + 'figma-review.md')

page('4. Three design decision records')
h('Decision A — enforce conflicts in PostgreSQL', 2)
p('Choice: a GiST exclusion constraint blocks overlapping [start, end) intervals for the same room in pending or confirmed status. Adjacent intervals remain valid. Alternative: check availability only in the interface before inserting.')
p('Evidence and trade-off: two clients can read the same available snapshot. Database enforcement arbitrates the write, while a UI-only check can race. The trade-off is stricter schema management and pending requests blocking time indefinitely. The latter still needs a teacher-approved process.')
p('Verification: 34 isolated PGlite checks passed. Wesley later supplied a Music Rm Pending receipt and another account’s same-interval conflict error. This supports hosted rejection; exact simultaneous submission timing is not evidenced.')
h('Decision B — acknowledge Pending before showing success', 2)
p('Choice: a request starts pending and the UI checks the returned stored row’s owner, room, interval and status. A teacher must separately save confirmed. Alternative: show an immediate optimistic confirmation.')
p('Evidence and trade-off: the assignment requires request and approval separation. Waiting for Supabase introduces latency but prevents a misleading receipt. If a response is lost, the UI reports an unverified outcome and directs the user to My bookings before retrying; it does not infer failure or confirmation from a missing acknowledgement.')
p('Verification: fixture tests cover returned-data and failure safeguards. Screenshots show saved approval and owner readback for request 3def6d8b. Real disconnected-write reconciliation remains untested.')
h('Decision C — preserve uncertain spaces in the list', 2)
p('Choice: map only locations supported by plan labels and keep Lab 210/211 selectable through the room list. Alternative: guess polygons so every configured room appears mapped.')
p('Evidence and trade-off: supplied plans label 210C/211C as classrooms, not the requested labs. Eleven spaces have map shapes; all thirteen have list access. This preserves discoverability while exposing the uncertainty, at the cost of an incomplete map.')
p('Verification: all six central 2F classroom shapes select their configured rooms. Classroom 206 was checked through review. Current PAS labels and eligibility still require confirmation.')
h('Student ownership — complete independently', 2)
p('[For each decision] What did you choose or change? Which evidence convinced you? What did the AI overlook? Which trade-off would you accept differently, and why? The paragraphs above summarize implementation records; they are not your personal reflection.')
link('Detailed decision records and student judgment fields', EVID + 'decisions.md')

page('5. Testing and release evidence')
p('Automated and release checks below were recorded on 2 December 2026. A separate 3 December screenshot sequence documents authenticated Pending, conflict rejection, approval and owner readback. No tests were rerun during this document compilation.')
table(['Check / expected', 'Observed', 'Evidence boundary'], [
    ('Frontend safeguards pass', '51 tests passed, 7 files', 'Fixture responses; not hosted booking writes'),
    ('Database rules pass', '34 PGlite checks passed', 'Simulated identities, isolated serialized engine'),
    ('Compile / type validation', 'Typecheck and production build passed', '10 static pages; admin dynamic'),
    ('Read-only live API', '13 rooms and availability returned 200; anonymous reservations 401', 'No signed-in writes or teacher approval'),
    ('Hosted migration', 'Same-day guard installed; 13 rooms preserved', 'SQL Editor and read-only check; no test reservations'),
    ('HTTPS PWA resources', 'Home, manifest, worker, both maps and offline page returned 200', 'Installability resources, not a phone install test'),
    ('Mobile layout / room selection', '390 × 844 layout; Classroom 206 reached review; no captured console errors', 'Limited observed browser journey, guest submit disabled'),
    ('Release pipeline', 'GitHub Actions success; Vercel READY', 'Recorded release, not a guarantee of all user journeys')
], [1.6,2.5,2.4])
h('Observed issue, revision and retest', 2)
p('The first mobile zoom increment initially changed the indicated scale without enlarging the plan because of a minimum-width interaction. Scaling that minimum width fixed it. Deployed retest: SVG width changed from 560px to 840px at 150%; document width stayed 375px at a 390px viewport.')
p('Code release: cc1527db7911e5f4b5ab48e68e8d939b954f774d. Later documentation snapshot: 941060a3b65f06d0061f6b428ed90489879847ad. No security guarantee follows from the recorded zero-advisory npm audit snapshot.')
link('Successful code-release CI run and build checks', BASE + '/actions/runs/46809075831')
link('Full verification observations, regressions and limits', EVID + 'verification.md')
p('3 December supplement: authenticated Pending, conflict rejection, saved approval and owner Confirmed readback are now supported by supplied screenshots. Exact simultaneous timing, reload sequence, direct access attacks, disconnected writes and real peer usability sessions remain unverified. See the following evidence pages.', True)

page('6. Process journal and responsible AI')
p('This is a later reconstruction from conversation and project records. It must not be presented as an original, contemporaneous student journal. Preserve genuine earlier artifacts and timestamps if they exist.')
table(['Phase', 'Request / outcome / remaining judgment'], [
    ('Database and initial app', 'SQL, authentication and room/request flow were requested; the user later reported seeing rooms and reservations. This report does not reconstruct an unobserved first setup.'),
    ('Maps and booking flow', 'Text list became floor maps and a multi-step wizard. Exact plan shapes and database room IDs replaced dummy hotspots; unresolved labs stayed list-only.'),
    ('GitHub and deployment', 'User requested a separate repository, removal of only the Desktop CampusBook folder, and Vercel integration. Private GitHub became the source of truth.'),
    ('Evidence and revisions', 'Inventory gaps, permission boundaries, status honesty, SQL guards and mobile zoom were reviewed. Automated checks and deployed read-only/browser results were recorded.'),
    ('Figma review — 2 Dec 2026', 'User requested browser control using the Is Wesley account. A later editable review file and simulated walkthrough were created, explicitly after implementation.'),
    ('Hosted screenshots — 3 Dec 2026', 'Wesley supplied Pending, conflict, admin approval and owner Confirmed views. A separately authorized test admin was created; no password is recorded in this packet.')
], [1.7,4.8])
h('Meaningful prompts preserved from the conversation', 2)
p('“The clickable areas must match the exact shape of the rooms on the map.” This led to SVG room geometry; the student must still verify school labels and eligibility.')
p('“Replace the single booking modal with a multi-step wizard (use a stepper UI at the top).” This led to selection, review and stored-result separation.')
p('“ok but not every  room cab select why?” This prompted inventory reconciliation: missing classroom shapes were added; unsupported lab locations were not guessed.')
h('AI limitation investigated', 2)
p('A generic hotspot/map approach did not resolve the mismatch between requested rooms and plan labels. Investigation distinguished central classrooms from ES classrooms and unlocated labs. The revision retained list access for all configured rooms and labeled uncertainty. Student conclusion and next human decision: [Complete in your own words].')
p('AI assisted code, testing and evidence compilation. Do not attribute generated reasoning, unobserved interviews or invented approval to the student. The work uses fictional test activity; floor-plan publication permission remains an open school decision.')
link('Reconstructed process journal and reflection fields', EVID + 'process-journal.md')

page('7. Student completion and submission checklist')
p('Use the recorded evidence and remaining tasks below to assess submission readiness. Simulated examples in the appendix illustrate possible outcomes and do not count as observed sessions.')
table(['Action', 'Evidence to add'], [
    ('Original planning', 'Genuine initial proposal and pre-coding Figma artifacts if they exist. The new Figma file is later review evidence.'),
    ('Hosted account evidence', 'Pending, cross-account conflict, saved admin approval and owner readback supplied. Still verify exact concurrency, direct unauthorized changes, explicit reload and another-device consistency.'),
    ('Network and install evidence', 'Phone screenshots supplied by Wesley show a home-screen icon and opened app. Network-loss reconciliation and the installation sequence have not been independently observed.'),
    ('Simulated feedback — joey', 'Wesley clarified that joey is a fictional name. The appendix uses this persona for a hypothetical response, not a real participant or session.'),
    ('Own reflection', 'Explain one evidence-led change, one AI limitation, a trade-off you own, what remains uncertain, and the next improvement.'),
    ('Final access check', 'Teacher can open live app, private source, Figma and evidence. Redact secrets and personal data. Keep known limitations visible.')
], [1.65,4.85])
h('Progress 1 / Checkpoint 1 still needs your work', 2)
p('The supplied checkpoint has six sections. The linked draft organizes PAS investigation, primary user/core task, five feature candidates, three priorities with two deferrals and a rough flow, peer challenge/revision, and process journal/exit ticket. It is explicitly a later reconstruction, not original student work.')
p('Preserve your actual pre-AI need statement and two initial ideas if available. Add a real partner’s feedback, one changed choice and one retained choice with reasons. Write the required 100–150-word trade-off and 100–150-word SEL perspective-taking reflection in your own voice, and answer the exit-ticket questions. The AI-assisted draft is support, not your finished individual reflection.')
link('Six-section checkpoint draft and reflection worksheet', EVID + 'checkpoint-1.md')
link('Human test protocols — recorded evidence and remaining checks', EVID + 'human-testing.md')
h('Suggested three-minute walkthrough', 2)
p('Show both floors and list-only labs; select a room and review a valid interval; demonstrate the distinction between Pending and Confirmed using authorized fictional accounts; show one documented failure and retest; then explain one design decision and the remaining limits. Do not simulate database success as a real transaction.')

page('8. Mobile installation and launch evidence')
p('Evidence supplied by Wesley on 3 December 2026. Left: an iPhone home screen includes the CampusBook icon. Right: CampusBook is open in a phone view with no browser address bar visible. These screenshots support user-provided installation and launch evidence; the installation steps and launch sequence were not independently observed.')
pics = doc.add_table(rows=1, cols=2)
pics.autofit = False
for cell, filename, label in zip(pics.rows[0].cells, ['phone-home-screen.png', 'phone-app-open.png'], ['Figure 1. CampusBook home-screen icon', 'Figure 2. Opened CampusBook app']):
    cell.width = Inches(3.25)
    cell.paragraphs[0].add_run().add_picture(str(OUT/'evidence'/filename), width=Inches(2.45))
    caption = cell.add_paragraph(label)
    for run in caption.runs: run.font.size = Pt(10)
p('Visible result: CampusBook icon present; app interface and exact prototype disclaimer displayed. Source: original screenshots provided by Wesley; capture time, device model and iOS version are not independently verified.')
p('These phone images show the signed-out app. Authenticated booking evidence is documented separately on the next pages; offline behavior and exact simultaneous submission timing remain unverified.')

page('9. Hosted request and conflict evidence')
p('Source: screenshots supplied by Wesley on 3 December 2026. The Music Rm example uses 22:30–23:30 Taipei on that date. Evidence is limited to what the images show; no click timing or request trace was captured.')
evidence_picture('pending-receipt.png', 'Figure 3. Music Rm request 3def6d8b displays Pending and the exact stored-request receipt. This is distinct from the separate Multi-purpose Rm request 4a80cbb3.')
evidence_picture('conflict-error.png', 'Figure 4. Another signed-in account requests Music Rm for the same date and interval and receives: “This room is already booked or pending for this time.” The error remains on Review; no success receipt is displayed.')
p('Observed scenario: stored request plus cross-account conflict rejection. Exact simultaneous submission is not demonstrated by still images. No request for 2F Computer Lab at 14:00 is claimed.')

page('10. Administrator approval evidence')
p('The authorized administrator reviews pending requests. The screenshots below show the state before approval and the database acknowledgement after approving Music Rm.')
evidence_picture('admin-before-approval.png', 'Figure 5. Teacher-access dashboard shows two pending requests. Music Rm is request 3def6d8b; Multi-purpose Rm is 4a80cbb3. Both belong to the displayed owner prefix 801ba2e7.')
evidence_picture('admin-approval-saved.png', 'Figure 6. After Music Rm approval, the dashboard shows one Pending and one Confirmed, with “Teacher approval was saved by the database.” The unrelated Multi-purpose Rm request remains Pending.')

page('11. Student-side Confirmed readback')
p('The same Music Rm request appears on the student My bookings page after approval. Matching room, date, interval and request ID connect this readback to the preceding Pending and administrator views.')
evidence_picture('student-confirmed.png', 'Figure 7. My bookings shows Music Rm request 3def6d8b as Confirmed, “Approval saved in database,” for 3 December 2026, 22:30–23:30 Taipei. Multi-purpose Rm request 4a80cbb3 remains Pending.')
table(['Scenario / expected', 'Recorded result', 'Status and limit'], [
    ('Submit request / Pending only', 'Exact Pending receipt; matching request ID', 'Observed in supplied screenshot'),
    ('Duplicate slot / reject', 'Another signed-in account receives exact conflict text', 'Observed rejection; exact race timing unverified'),
    ('Teacher approval / saved change', 'Admin shows saved acknowledgement and 1 Confirmed', 'Observed in supplied screenshot'),
    ('Owner reads approved record', 'Same request shown Confirmed in My bookings', 'Observed readback; reload action not captured')
], [2.0,2.4,2.1])
p('Remaining tests: two sessions submitting at an explicitly recorded same instant, direct unauthorized API changes, disconnection during submission/approval, explicit reload and second-device consistency. User-supplied images are evidence, not a claim that the compiler independently operated these sessions.')

page('12. Writing support for Wesley — review before use')
p('AI-assisted drafts for Wesley to revise. joey is a fictional persona; his feedback and the test outcomes below are hypothetical.', True)
h('Personal reflection draft', 2)
p('CampusBook shows why a booking interface needs a reliable definition of success. The map can make a room easier to find, but it cannot decide whether a request is saved or approved. The project separates Pending from Confirmed and uses database rules to prevent overlapping requests. Another limitation is the difference between requested room names and labels on the supplied plans. Keeping unresolved labs in the list is more defensible than guessing their locations. Automated checks, phone images and the Music Rm booking screenshots provide useful evidence. However, screenshots do not establish exact simultaneous timing or a disconnected-write outcome. My next steps are to verify unresolved inventory details, observe a real usability participant, and test those remaining failure conditions before claiming full validation.')
h('Trade-off draft', 2)
p('I would prioritize trustworthy request status, conflict prevention, and room discovery before adding notifications or equipment filters. A notification may help a student notice an update, but it cannot make an incorrect booking record reliable. Equipment filters also need verified school information that the project does not yet have. A shared spreadsheet is a plausible alternative because it is simpler to maintain, but people would need to resolve simultaneous requests and protect access themselves. CampusBook adds database and role-management complexity to enforce these boundaries. The trade-off is worthwhile only if the hosted tests demonstrate that requests, conflicts, and teacher approvals behave consistently. I still need to collect that evidence.')
h('joey — fictional persona feedback', 2)
p('Hypothetical response for joey: “The floor tabs and map help me find a space, and Review helps me check the date and time. I suggest making the Pending explanation more noticeable and explaining why Lab 210 and Lab 211 are only selectable from the list. Otherwise, users might think those rooms are missing from the map.”')
h('Simulated test outcomes — not executed', 2)
table(['Scenario', 'Illustrative outcome only'], [
    ('Exact same-instant submission', 'Example target: one Pending write and one rejection. Supplied conflict images do not establish submission timing.'),
    ('Connection lost during submit', 'Example: no success receipt; check My bookings after reconnecting to reconcile stored state. Not observed.'),
    ('Explicit reload after approval', 'Example target: Confirmed remains after reload. Owner readback is supplied; the reload action is not captured.')
], [2.0,4.5])

doc.save(OUT/'CampusBook_Submission_Packet.docx')
print(OUT/'CampusBook_Submission_Packet.docx')
