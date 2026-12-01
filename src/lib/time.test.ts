import { describe, expect, it } from "vitest";
import { bookingRange, defaultTimeSelection, safeNextPath, taipeiDateKey } from "./time";

const now = new Date("2026-12-01T00:00:00Z");
describe("Taipei booking times", () => {
  it("converts campus time to UTC independently of the visitor timezone", () => {
    expect(bookingRange({ date: "2026-12-02", start: "09:00", end: "10:00" }, now))
      .toEqual({ startISO: "2026-12-02T01:00:00.000Z", endISO: "2026-12-02T02:00:00.000Z" });
  });
  it("uses Taipei date across the UTC day boundary", () => {
    expect(taipeiDateKey(new Date("2026-12-01T17:00:00Z"))).toBe("2026-12-02");
  });
  it.each([
    { date: "2026-12-02", start: "10:00", end: "09:00" },
    { date: "2026-12-02", start: "09:00", end: "09:00" },
    { date: "2026-02-31", start: "09:00", end: "10:00" },
    { date: "2026-12-02", start: "24:00", end: "25:00" },
    { date: "", start: "09:00", end: "10:00" },
    { date: "2026-11-30", start: "09:00", end: "10:00" },
  ])("rejects invalid, backwards, and past times: %j", value => {
    expect(() => bookingRange(value, now)).toThrow();
  });
  it("defaults to a future slot without crossing midnight", () => {
    const late = new Date("2026-12-01T15:40:00Z");
    const value = defaultTimeSelection(late);
    expect(value.date).toBe("2026-12-02");
    expect(() => bookingRange(value, late)).not.toThrow();
  });
});

describe("authentication redirects", () => {
  it.each(["https://example.com", "//example.com", "/\\example.com", "/admin/../../", null])("rejects an unapproved redirect: %s", path => {
    expect(safeNextPath(path)).toBe("/bookings");
  });
  it.each(["/", "/admin", "/reset-password", "/dashboard", "/bookings"])("keeps an approved local path: %s", path => {
    expect(safeNextPath(path)).toBe(path);
  });
});
