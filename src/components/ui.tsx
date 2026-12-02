import { AlertCircle, Check, Clock3, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { PROTOTYPE_NOTICE } from "@/lib/constants";
import type { Reservation } from "@/lib/database.types";

export function Notice({ children, kind = "error" }: { children: ReactNode; kind?: "error" | "info" | "success" }) {
  return <div role={kind === "error" ? "alert" : "status"} className={`notice notice-${kind}`}>
    {kind === "success" ? <Check size={19} aria-hidden="true" /> : <AlertCircle size={19} aria-hidden="true" />}
    <div>{children}</div>
  </div>;
}

export function PrototypeNotice() {
  return <div className="prototype-notice"><span className="prototype-tag">Classroom prototype</span><span>{PROTOTYPE_NOTICE}</span></div>;
}

export function StatusBadge({ status }: { status: Reservation["status"] }) {
  if (status !== "pending" && status !== "confirmed") return <span className="status-badge">Status unavailable</span>;
  return <span className={`status-badge status-${status}`}>
    {status === "pending" ? <Clock3 size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
    {status === "pending" ? "Pending" : "Confirmed"}
  </span>;
}

export function Loading({ label = "Loading current data…" }: { label?: string }) {
  return <div className="loading-state" role="status"><LoaderCircle size={22} className="animate-spin" aria-hidden="true" />{label}</div>;
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Clock3 size={26} aria-hidden="true" /></div><h3>{title}</h3><p>{children}</p></div>;
}
