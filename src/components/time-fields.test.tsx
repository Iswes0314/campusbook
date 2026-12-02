import { expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { TimeFields } from "./time-fields";

it("produces identical server markup across calendar days for the same selection", () => {
  vi.useFakeTimers();
  try {
    const props = { value: { date: "2099-01-12", start: "09:00", end: "10:00" }, onChange: () => {} };
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    const before = renderToString(<TimeFields {...props} />);
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
    expect(renderToString(<TimeFields {...props} />)).toBe(before);
  } finally { vi.useRealTimers(); }
});
