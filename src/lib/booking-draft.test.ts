// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { saveBookingDraft, takeBookingDraft } from "./booking-draft";
const time = { date: "2099-01-12", start: "09:00", end: "10:00" };
afterEach(() => { sessionStorage.clear(); vi.useRealTimers(); vi.restoreAllMocks(); });
it("restores selection once, without storing a status or identity", () => {
  saveBookingDraft("room-1", time);
  expect(takeBookingDraft()).toMatchObject({ roomId: "room-1", time });
  expect(takeBookingDraft()).toBeNull();
});
it("discards expired and invalid draft times", () => {
  vi.useFakeTimers();
  saveBookingDraft("room-1", time);
  vi.advanceTimersByTime(31 * 60_000);
  expect(takeBookingDraft()).toBeNull();
  saveBookingDraft("room-1", { ...time, end: "08:00" });
  expect(takeBookingDraft()).toBeNull();
});
it("does not block authentication when browser storage is unavailable", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
  expect(() => saveBookingDraft("room-1", time)).not.toThrow();
});
