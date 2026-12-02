import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONFLICT_MESSAGE } from "./constants";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("./supabase", () => ({ getSupabase: () => ({ rpc }) }));
import { approveBooking, errorMessage, requestBooking, verifiedReservation } from "./bookings";

const row = {
  id: "booking-id", room_id: "room-id", user_id: "student-id",
  start_time: "2026-12-02T01:00:00Z", end_time: "2026-12-02T02:00:00Z",
  created_at: "2026-12-01T01:00:00Z", status: "pending",
};

beforeEach(() => { rpc.mockReset(); vi.unstubAllGlobals(); });
describe("database acknowledgement", () => {
  it("creates only through the booking RPC without client-supplied user or status", async () => {
    rpc.mockResolvedValue({ data: row, error: null });
    expect((await requestBooking("room-id", row.start_time, row.end_time)).status).toBe("pending");
    expect(rpc).toHaveBeenCalledWith("create_reservation", {
      p_room_id: "room-id", p_start_time: row.start_time, p_end_time: row.end_time,
    });
  });
  it("does not manufacture success after a network error", async () => {
    rpc.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(requestBooking("room-id", row.start_time, row.end_time)).rejects.toThrow("Failed to fetch");
  });
  it("rejects missing or unexpected status data", () => {
    expect(() => verifiedReservation(null, "confirmed")).toThrow();
    expect(() => verifiedReservation(row, "confirmed")).toThrow();
    expect(() => verifiedReservation({ status: "confirmed" }, "confirmed")).toThrow();
  });
  it("rejects a fabricated confirmed creation response", async () => {
    rpc.mockResolvedValue({ data: { ...row, status: "confirmed" }, error: null });
    await expect(requestBooking("room-id", row.start_time, row.end_time)).rejects.toThrow("could not be verified");
  });
  it("rejects acknowledgement for a different room or time", async () => {
    rpc.mockResolvedValue({ data: { ...row, room_id: "different-room" }, error: null });
    await expect(requestBooking(row.room_id, row.start_time, row.end_time)).rejects.toThrow("could not be verified");
    rpc.mockResolvedValue({ data: { ...row, end_time: "2026-12-02T03:00:00Z" }, error: null });
    await expect(requestBooking(row.room_id, row.start_time, row.end_time)).rejects.toThrow("could not be verified");
  });
  it("rejects invalid dates and nonpositive duration in a database response", () => {
    expect(() => verifiedReservation({ ...row, start_time: "not-a-date" }, "pending")).toThrow();
    expect(() => verifiedReservation({ ...row, end_time: row.start_time }, "pending")).toThrow();
  });
  it("only accepts an approval after the database returns confirmed", async () => {
    rpc.mockResolvedValue({ data: row, error: null });
    await expect(approveBooking(row.id)).rejects.toThrow();
    rpc.mockResolvedValue({ data: { ...row, status: "confirmed" }, error: null });
    expect((await approveBooking(row.id)).status).toBe("confirmed");
  });
  it("rejects an approval response for another reservation", async () => {
    rpc.mockResolvedValue({ data: { ...row, id: "other-id", status: "confirmed" }, error: null });
    await expect(approveBooking(row.id)).rejects.toThrow("could not be verified");
  });
  it("preserves database conflict rejection and exact UI wording", async () => {
    const conflict = { code: "23P01", message: "constraint conflict" };
    rpc.mockResolvedValue({ data: null, error: conflict });
    await expect(requestBooking("room-id", row.start_time, row.end_time)).rejects.toEqual(conflict);
    expect(errorMessage(conflict)).toBe(CONFLICT_MESSAGE);
  });
  it("refuses offline mutations instead of queueing them", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    await expect(approveBooking(row.id)).rejects.toThrow("Connection lost");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("describes lost acknowledgements without claiming a booking succeeded", () => {
    expect(errorMessage(new TypeError("Failed to fetch"), true)).toContain("could not be verified");
  });
});
