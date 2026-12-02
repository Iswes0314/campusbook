// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Room } from "@/lib/database.types";
const mocks = vi.hoisted(() => ({ rooms: [] as Room[], available: [] as Room[], rpc: vi.fn(), failure: false }));
vi.mock("@/components/providers", () => ({ useOnline: () => true, useAuth: () => ({ user: null, loading: false }) }));
vi.mock("@/lib/supabase", () => ({ getSupabase: () => ({
  rpc: mocks.rpc,
  from: () => ({ select: () => ({ order: () => ({ order: async () => ({ data: mocks.failure ? null : mocks.rooms, error: mocks.failure ? { message: "Failed to fetch" } : null }) }) }) }),
}) }));
import HomePage from "./page";

beforeEach(() => {
  mocks.failure = false;
  mocks.rooms = ["Media Center", "Music Rm", "Multi-purpose Rm"].map((name, i) => ({ id: `room-${i}`, name, floor: 1, equipment: [] }));
  mocks.available = [];
  mocks.rpc.mockReset().mockImplementation(async () => ({ data: mocks.available, error: null }));
});
afterEach(cleanup);
it("keeps unavailable rooms on the map and in the list, then clears the availability filter", async () => {
  render(<HomePage />);
  await screen.findByText("Media Center", { selector: "strong" });
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2099-01-12" } });
  fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "09:00" } });
  fireEvent.change(screen.getByLabelText("End time"), { target: { value: "10:00" } });
  fireEvent.click(screen.getByRole("button", { name: "Find a space" }));
  await screen.findAllByText("Unavailable for searched time", { selector: "small" });
  const unavailable = screen.getByText("Media Center", { selector: "strong" }).closest("button")!;
  expect((unavailable as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByRole("button", { name: "Select Media Center on 1F" }).getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Show all spaces" }));
  const available = (await screen.findByText("Media Center", { selector: "strong" })).closest("button")!;
  expect((available as HTMLButtonElement).disabled).toBe(false);
});
it("searches the room list by name without removing map geometry", async () => {
  render(<HomePage />);
  await screen.findByText("Media Center", { selector: "strong" });
  fireEvent.change(screen.getByLabelText("Find by name"), { target: { value: "music" } });
  expect(screen.queryByText("Media Center", { selector: "strong" })).toBeNull();
  expect(screen.getByRole("button", { name: "Select Media Center on 1F" })).toBeTruthy();
  expect(screen.getByText("Music Rm", { selector: "strong" })).toBeTruthy();
});
it("hides selectable room data after a failed refresh", async () => {
  render(<HomePage />);
  await screen.findByText("Media Center", { selector: "strong" });
  mocks.failure = true;
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Connection lost"));
  expect(screen.queryByText("Media Center", { selector: "strong" })).toBeNull();
});
