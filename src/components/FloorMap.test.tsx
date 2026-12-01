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
