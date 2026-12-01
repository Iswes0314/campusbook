"use client";

import { useId } from "react";
import { taipeiDateKey, type TimeSelection } from "@/lib/time";

export function TimeFields({ value, onChange, disabled = false }: {
  value: TimeSelection; onChange: (value: TimeSelection) => void; disabled?: boolean;
}) {
  const id = useId();
  return <div className="time-fields">
    <label htmlFor={`${id}-date`}>Date<input id={`${id}-date`} type="date" min={taipeiDateKey()} value={value.date} required disabled={disabled} onChange={e => onChange({ ...value, date: e.target.value })} /></label>
    <label htmlFor={`${id}-start`}>Start time<input id={`${id}-start`} type="time" step="60" value={value.start} required disabled={disabled} onChange={e => onChange({ ...value, start: e.target.value })} /></label>
    <label htmlFor={`${id}-end`}>End time<input id={`${id}-end`} type="time" step="60" value={value.end} required disabled={disabled} onChange={e => onChange({ ...value, end: e.target.value })} /></label>
  </div>;
}
