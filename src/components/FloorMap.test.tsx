// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FloorMap } from "./FloorMap";
import type { Room } from "@/lib/database.types";

afterEach(cleanup);

it("renders PNG-backed SVG polygons and opens the actual database room by keyboard", () => {
  const room: Room = { id: "actual-database-uuid", name: "Media Center", floor: 1, equipment: [] };
  const onSelect = vi.fn();
  const { container } = render(<FloorMap floor={1} rooms={[room]} onSelectRoom={onSelect} />);
  expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 2200 1555");
  expect(container.querySelector("image")?.getAttribute("href")).toBe("/floor1.png");
  const shape = screen.getByRole("button", { name: "Select Media Center on 1F" });
  expect(shape.tagName.toLowerCase()).toBe("polygon");
  fireEvent.keyDown(shape, { key: "Enter" });
  expect(onSelect).toHaveBeenCalledWith(room);
});

it("does not manufacture clickable rooms absent from the database response", () => {
  render(<FloorMap floor={2} rooms={[]} onSelectRoom={vi.fn()} />);
  expect(screen.queryByRole("button", { name: /Select Lab/ })).toBeNull();
});

it("maps all six numbered classrooms without guessing locations for unverified labs", () => {
  const rooms: Room[] = [...Array.from({ length: 6 }, (_, i) => ({ id: `class-${i}`, name: `Classroom ${201 + i}`, floor: 2, equipment: [] })),
    { id: "lab", name: "Lab 210", floor: 2, equipment: [] }];
  render(<FloorMap floor={2} rooms={rooms} onSelectRoom={vi.fn()} />);
  for (let i = 201; i <= 206; i++) expect(screen.getByRole("button", { name: `Select Classroom ${i} on 2F` })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Select Lab 210 on 2F" })).toBeNull();
  expect(screen.getByText(/Lab 210.*Select these spaces/)).toBeTruthy();
});

it("keeps unavailable geometry visible and refuses both click and keyboard selection", () => {
  const room: Room = { id: "room-1", name: "Computer Lab", floor: 2, equipment: [] };
  const select = vi.fn();
  render(<FloorMap floor={2} rooms={[room]} unavailableRoomIds={[room.id]} onSelectRoom={select} />);
  const shape = screen.getByRole("button", { name: "Select Computer Lab on 2F" });
  expect(shape.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(shape); fireEvent.keyDown(shape, { key: "Enter" });
  expect(select).not.toHaveBeenCalled();
});

it("zooms the image and polygons together and supports resetting the view", () => {
  const { container } = render(<FloorMap floor={1} rooms={[]} onSelectRoom={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
  expect(container.querySelector("svg")?.style.width).toBe("150%");
  expect(container.querySelector("svg")?.style.minWidth).toBe("840px");
  fireEvent.click(screen.getByRole("button", { name: "Fit map" }));
  expect(container.querySelector("svg")?.style.width).toBe("100%");
});
