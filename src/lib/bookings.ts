import type { Reservation } from "./database.types";
import { CONFLICT_MESSAGE } from "./constants";
import { getSupabase } from "./supabase";

export function requireConnection() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("Connection lost. Connect to the internet and try again.");
  }
}

export function errorMessage(error: unknown, mutation = false) {
  const detail = error as { code?: string; message?: string; name?: string } | null;
  if (detail?.code === "23P01") return CONFLICT_MESSAGE;
  if (detail?.code === "42501") return "You do not have permission. Sign in again or contact your teacher.";
  if (detail?.code === "P0002") return "This request has changed. Refresh the list before trying again.";
  if (detail?.code === "23514" || detail?.code === "22023") {
    return detail.message || "Choose a valid booking time.";
  }
  if ((typeof navigator !== "undefined" && navigator.onLine === false) ||
      !detail?.message || /fetch|network|abort|timeout|connection|load failed/i.test(detail.message)) {
    return mutation
      ? "Connection lost. The booking change could not be verified. Refresh your bookings before trying again."
      : "Connection lost. We could not load current data. Please try again.";
  }
  return detail.message;
}

export function verifiedReservation(value: unknown, expected: Reservation["status"]): Reservation {
  const record = (Array.isArray(value) ? value[0] : value) as Partial<Reservation> | null;
  if (!record?.id || !record.room_id || !record.user_id || !record.start_time || !record.end_time ||
      !record.created_at || record.status !== expected ||
      !Number.isFinite(Date.parse(record.start_time)) || !Number.isFinite(Date.parse(record.end_time)) ||
      !Number.isFinite(Date.parse(record.created_at)) || Date.parse(record.end_time) <= Date.parse(record.start_time)) {
    throw new Error("The database response could not be verified. Refresh your bookings before trying again.");
  }
  return record as Reservation;
}

export async function requestBooking(roomId: string, startISO: string, endISO: string) {
  requireConnection();
  const { data, error } = await getSupabase().rpc("create_reservation", {
    p_room_id: roomId, p_start_time: startISO, p_end_time: endISO,
  });
  if (error) throw error;
  const booking = verifiedReservation(data, "pending");
  if (booking.room_id !== roomId || Date.parse(booking.start_time) !== Date.parse(startISO) || Date.parse(booking.end_time) !== Date.parse(endISO)) {
    throw new Error("The database response could not be verified. Refresh your bookings before trying again.");
  }
  return booking;
}

export async function approveBooking(id: string) {
  requireConnection();
  const { data, error } = await getSupabase().rpc("approve_reservation", { p_reservation_id: id });
  if (error) throw error;
  const booking = verifiedReservation(data, "confirmed");
  if (booking.id !== id) throw new Error("The database response could not be verified. Refresh the list.");
  return booking;
}
