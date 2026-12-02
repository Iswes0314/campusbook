"use client";

import { useEffect, useId, useState } from "react";
import { taipeiDateKey, type TimeSelection } from "@/lib/time";

export function TimeFields({ value, onChange, disabled = false }: {
  value: TimeSelection; onChange: (value: TimeSelection) => void; disabled?: boolean;
}) {
  const id = useId();
  // Static pages may be served days after building. Do not bake today's date
  // into server HTML: that would disagree with hydration after midnight.
  const [minimumDate, setMinimumDate] = useState("");
  useEffect(() => {
    const update = () => setMinimumDate(taipeiDateKey());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="time-fields">
    <label htmlFor={`${id}-date`}>Date<input id={`${id}-date`} type="date" min={minimumDate || undefined} value={value.date} required disabled={disabled} onChange={e => onChange({ ...value, date: e.target.value })} /></label>
    <label htmlFor={`${id}-start`}>Start time<input id={`${id}-start`} type="time" step="60" value={value.start} required disabled={disabled} onChange={e => onChange({ ...value, start: e.target.value })} /></label>
    <label htmlFor={`${id}-end`}>End time<input id={`${id}-end`} type="time" step="60" value={value.end} required disabled={disabled} onChange={e => onChange({ ...value, end: e.target.value })} /></label>
  </div>;
}
