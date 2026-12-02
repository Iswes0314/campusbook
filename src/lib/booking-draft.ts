import { bookingRange, type TimeSelection } from "./time";

const KEY = "campusbook.booking-draft.v1";
type Draft = { roomId: string; time: TimeSelection; expires: number };

// Convenience only: this stores room/time, never identity, status or credentials.
// A recovered selection must still pass availability, Auth and database checks.
export function saveBookingDraft(roomId: string, time: TimeSelection) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ roomId, time, expires: Date.now() + 30 * 60_000 }));
  } catch { /* Storage restrictions must not prevent sign-in. */ }
}

export function takeBookingDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (typeof draft.roomId !== "string" || !Number.isFinite(draft.expires) || draft.expires <= Date.now()) return null;
    bookingRange(draft.time);
    return draft;
  } catch { return null; }
}
