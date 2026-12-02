# Three substantial design decisions

These records explain implemented engineering decisions. They do not replace the
student's independent reasoning. Fill in the student fields in your own words,
including disagreements with the AI. Test results are linked, not invented.

## 1. Database arbitration instead of an interface-only conflict check

**Alternative:** query availability, then insert if the UI thinks the room is free.
**Evidence:** two clients can both observe availability before either inserts.
The PostgreSQL GiST exclusion constraint covers overlapping `[start,end)` ranges
for the same room, including pending requests. RLS separately limits access.
**Trade-off:** pending requests block the slot; there is no cancellation or expiry
in the two-state schema. A teacher must agree this is acceptable for classroom use.
**Verification:** SQL fixture tests reject identical, partial, contained and
enclosing overlaps, allow back-to-back requests, and deny unauthorized approval.
They are not a hosted simultaneous-transaction test; see verification report.
**Student reasoning / AI suggestion accepted, changed or rejected:** to complete.

## 2. Pending receipt after database acknowledgement instead of instant success

**Alternative:** optimistically show “Confirmed” on click, or queue offline writes.
**Evidence:** the brief requires teacher approval, and a network response can be
lost after a transaction commits. Clicks and preflight checks cannot establish
ownership. Request creation accepts only the database's pending response with the
correct room/time/user; approval accepts only a stored confirmed response.
**Trade-off:** the interface waits for the network and uncertain writes require
checking My bookings. This is less convenient than optimistic success but avoids
a false promise and discourages duplicate retries.
**Verification:** deferred-response UI tests show no receipt before acknowledgement;
network errors and conflicts retain review; changed room/time/user responses are
rejected. Actual disconnected hosted submission remains a human test.
**Student reasoning / AI suggestion accepted, changed or rejected:** to complete.

## 3. Trace evidenced rooms and disclose unknown locations

**Alternative:** draw plausible polygons for every seed name, including Lab 210/211,
or remove the map and use only a list.
**Evidence:** the supplied L20 image labels labs 203S–206S, while 210C and 211C are
classrooms. Earlier guessed lab hotspots were misleading. The user's question
also established that incomplete map selection was confusing.
**Trade-off:** 11 of 13 prototype rooms have map outlines. Two unresolved lab
locations remain list-only. A historical label alias on 1F is explicitly shown.
This makes uncertainty visible but requires PAS follow-up. All six 2F classrooms
now have outlines; searchable cards and zoom improve reachability.
**Verification:** SVG tests cover every 201–206 classroom, actual database-ID
selection, disabled unavailable geometry and map zoom/reset. Browser results and
remaining source limitations are recorded separately.
**Student reasoning / AI suggestion accepted, changed or rejected:** to complete.

An additional reliability fix enforces same-day Taipei times at the database
boundary, so bypassing the form cannot submit an overnight request.
