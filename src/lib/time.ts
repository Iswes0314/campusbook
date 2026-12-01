import { TIME_ZONE } from "./constants";

function datePart(date: Date, part: Intl.DateTimeFormatPartTypes) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date).find(p => p.type === part)?.value ?? "";
}

export function taipeiDateKey(date = new Date()) {
  return `${datePart(date, "year")}-${datePart(date, "month")}-${datePart(date, "day")}`;
}

export type TimeSelection = { date: string; start: string; end: string };

export function defaultTimeSelection(now = new Date()): TimeSelection {
  let start = new Date(Math.ceil((now.getTime() + 60_000) / 1_800_000) * 1_800_000);
  let end = new Date(start.getTime() + 3_600_000);
  if (taipeiDateKey(start) !== taipeiDateKey(end)) {
    start = new Date(`${taipeiDateKey(end)}T09:00:00+08:00`);
    end = new Date(start.getTime() + 3_600_000);
  }
  const time = (d: Date) => new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(d);
  return { date: taipeiDateKey(start), start: time(start), end: time(end) };
}

export function bookingRange(selection: TimeSelection, now = new Date()) {
  const { date, start, end } = selection;
  const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !clock.test(start) || !clock.test(end)) {
    throw new Error("Choose a valid date, start time, and end time.");
  }
  const from = new Date(`${date}T${start}:00+08:00`);
  const to = new Date(`${date}T${end}:00+08:00`);
  if (!Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime()) || taipeiDateKey(from) !== date) {
    throw new Error("Choose a valid calendar date.");
  }
  if (to <= from) throw new Error("End time must be after start time on the same day.");
  if (from <= now) throw new Error("Choose a booking time in the future.");
  return { startISO: from.toISOString(), endISO: to.toISOString() };
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE, weekday: "short", month: "short", day: "numeric", year: "numeric",
  }).format(new Date(value));
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(new Date(value));
}

export function safeNextPath(value: string | null) {
  const allowed = ["/", "/bookings", "/dashboard", "/admin", "/reset-password"];
  return value && allowed.includes(value) ? value : "/bookings";
}
