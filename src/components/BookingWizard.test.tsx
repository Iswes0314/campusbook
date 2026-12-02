// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import type { Reservation, Room } from "@/lib/database.types";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(), requestBooking: vi.fn(), online: true,
  user: { id: "student-1", email: "student@example.com" } as { id: string; email: string } | null,
}));
vi.mock("./providers", () => ({
  useAuth: () => ({ user: mocks.user, loading: false, error: null }),
  useOnline: () => mocks.online,
}));
vi.mock("@/lib/supabase", () => ({ getSupabase: () => ({ rpc: mocks.rpc }) }));
vi.mock("@/lib/bookings", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/bookings")>(),
  requestBooking: mocks.requestBooking,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => <a href={href} {...props}>{children}</a>,
}));
import { BookingWizard, PENDING_RESULT_MESSAGE } from "./BookingWizard";

const room: Room = { id: "room-1", name: "Media Center", floor: 1, equipment: [] };
const other: Room = { id: "room-2", name: "Music Rm", floor: 1, equipment: [] };
const time = { date: "2099-01-12", start: "09:00", end: "10:00" };
const saved: Reservation = {
  id: "reservation-1", user_id: "student-1", room_id: "room-1",
  start_time: "2099-01-12T01:00:00.000Z", end_time: "2099-01-12T02:00:00.000Z",
  created_at: "2026-12-01T01:00:00Z", status: "pending",
};

beforeAll(() => {
  // jsdom has no native modal focus/inert behavior. Browser QA covers that.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
beforeEach(() => {
  mocks.rpc.mockReset().mockResolvedValue({ data: [room, other], error: null });
  mocks.requestBooking.mockReset().mockResolvedValue(saved);
  mocks.user = { id: "student-1", email: "student@example.com" };
  mocks.online = true;
});
afterEach(cleanup);

function mount() {
  const onBooked = vi.fn();
  render(<BookingWizard room={room} rooms={[room, other]} initialTime={time} onClose={vi.fn()} onBooked={onBooked} />);
  return onBooked;
}
async function review() {
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByRole("heading", { name: "Review your details" });
}

describe("booking wizard", () => {
  it("checks availability without writing, and Back preserves edited space and time", async () => {
    mount();
    fireEvent.change(screen.getByLabelText("Selected space"), { target: { value: other.id } });
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "10:15" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "11:15" } });
    await review();
    expect(mocks.requestBooking).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith("available_rooms", {
      p_start_time: "2099-01-12T02:15:00.000Z", p_end_time: "2099-01-12T03:15:00.000Z", p_floor: 1,
    });
    expect(screen.getByRole("heading", { name: other.name })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect((screen.getByLabelText("Selected space") as HTMLSelectElement).value).toBe(other.id);
    expect((screen.getByLabelText("Start time") as HTMLInputElement).value).toBe("10:15");
    expect((screen.getByLabelText("End time") as HTMLInputElement).value).toBe("11:15");
  });

  it("does not reach Result until the database acknowledges, and prevents duplicate submissions", async () => {
    let acknowledge!: (booking: Reservation) => void;
    mocks.requestBooking.mockImplementation(() => new Promise<Reservation>(resolve => { acknowledge = resolve; }));
    const onBooked = mount();
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    expect(screen.queryByText(PENDING_RESULT_MESSAGE)).toBeNull();
    const submitting = screen.getByRole("button", { name: "Submitting request…" }) as HTMLButtonElement;
    expect(submitting.disabled).toBe(true);
    fireEvent.click(submitting);
    expect(mocks.requestBooking).toHaveBeenCalledTimes(1);
    expect(onBooked).not.toHaveBeenCalled();
    await act(async () => { acknowledge(saved); });
    expect(await screen.findByText(PENDING_RESULT_MESSAGE)).toBeTruthy();
    expect(screen.getByText("Pending", { exact: true })).toBeTruthy();
    expect(screen.queryByText("Confirmed", { exact: true })).toBeNull();
    expect(onBooked).toHaveBeenCalledTimes(1);
  });

  it("keeps the review open and shows an error after a lost acknowledgement", async () => {
    mocks.requestBooking.mockRejectedValue(new TypeError("Failed to fetch"));
    const onBooked = mount();
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    await screen.findByText(/booking change could not be verified/);
    expect(screen.getByRole("heading", { name: "Review your details" })).toBeTruthy();
    expect(screen.queryByText(PENDING_RESULT_MESSAGE)).toBeNull();
    expect(onBooked).not.toHaveBeenCalled();
  });

  it("rejects a preflight conflict before review or any write", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("This room is already booked or pending for this time.");
    expect(screen.queryByRole("button", { name: "Confirm Booking" })).toBeNull();
    expect(mocks.requestBooking).not.toHaveBeenCalled();
  });

  it("handles a conflict that appears after preflight without displaying success", async () => {
    mocks.requestBooking.mockRejectedValue({ code: "23P01" });
    mount();
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    await screen.findByText(/This room is already booked or pending for this time/);
    expect(screen.queryByText(PENDING_RESULT_MESSAGE)).toBeNull();
  });

  it("requires login to submit even if availability can be reviewed publicly", async () => {
    mocks.user = null;
    mount();
    await review();
    expect(screen.getByRole("link", { name: "Log in or sign up" })).toBeTruthy();
    const confirm = screen.getByRole("button", { name: "Confirm Booking" }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    fireEvent.click(confirm);
    expect(mocks.requestBooking).not.toHaveBeenCalled();
  });

  it("disables Next when offline", () => {
    mocks.online = false;
    mount();
    const next = screen.getByRole("button", { name: "Next" }) as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    fireEvent.click(next);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("does not display another user's database response as a successful request", async () => {
    mocks.requestBooking.mockResolvedValue({ ...saved, user_id: "another-student" });
    const onBooked = mount();
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    await waitFor(() => expect(screen.queryByText(/database response could not be verified/)).not.toBeNull());
    expect(screen.queryByText(PENDING_RESULT_MESSAGE)).toBeNull();
    expect(onBooked).not.toHaveBeenCalled();
  });
  it("does not display success for changed times in an otherwise valid response", async () => {
    mocks.requestBooking.mockResolvedValue({ ...saved, end_time: "2099-01-12T03:00:00Z" });
    const onBooked = mount();
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    await screen.findByText(/database response could not be verified/);
    expect(screen.queryByText(PENDING_RESULT_MESSAGE)).toBeNull();
    expect(onBooked).not.toHaveBeenCalled();
  });
});
