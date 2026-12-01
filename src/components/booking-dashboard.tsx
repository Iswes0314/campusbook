"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CalendarDays, Check, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import { useBookings } from "@/hooks/use-bookings";
import { useOnline } from "./providers";
import { approveBooking, errorMessage } from "@/lib/bookings";
import { formatDate, formatTime } from "@/lib/time";
import { PENDING_NOTICE } from "@/lib/constants";
import { EmptyState, Loading, Notice, StatusBadge } from "./ui";

export function BookingDashboard({ teacher = false }: { teacher?: boolean }) {
  const { rows, checked, loading, error, refresh } = useBookings(teacher);
  const online = useOnline();
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed">(teacher ? "pending" : "all");
  const [busy, setBusy] = useState<string | null>(null);
  const inFlight = useRef(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const pending = rows.filter(row => row.status === "pending").length;
  const confirmed = rows.filter(row => row.status === "confirmed").length;
  const shown = rows.filter(row => filter === "all" || row.status === filter);

  async function approve(id: string) {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(id); setActionError(null); setMessage(null);
    try {
      await approveBooking(id);
      // No optimistic status change: reload the authoritative database list.
      setMessage("Teacher approval was saved by the database.");
    } catch (error) { setActionError(errorMessage(error, true)); }
    finally { inFlight.current = false; setBusy(null); refresh(); }
  }

  return <>
    <div className="dashboard-toolbar"><div><p className="eyebrow">{teacher ? "Teacher workspace" : "Your campus, organised"}</p><h1>{teacher ? "Booking requests" : "My bookings"}</h1><p className="muted">{teacher ? "Review requests and approve the time that works." : "A little less planning. A little more creating."}</p></div>{teacher ? <span className="teacher-label"><ShieldCheck size={18} aria-hidden="true" />Teacher access</span> : <Link className="button button-primary" href="/">Find a room</Link>}</div>
    <div className="mt-7"><Notice kind="info">{PENDING_NOTICE}</Notice></div>
    <div className="stat-grid"><div><span className="stat-icon"><CalendarDays size={23} aria-hidden="true" /></span><span><strong>{checked ? rows.length : "—"}</strong>Total requests</span></div><div><span className="stat-icon pending"><Clock3 size={23} aria-hidden="true" /></span><span><strong>{checked ? pending : "—"}</strong>Awaiting approval</span></div><div><span className="stat-icon confirmed"><Check size={23} aria-hidden="true" /></span><span><strong>{checked ? confirmed : "—"}</strong>Confirmed by teacher</span></div></div>
    <section className="booking-list-section" aria-label={teacher ? "Requests to review" : "Your reservations"}>
      <div className="booking-list-toolbar"><div className="segmented" aria-label="Filter by status">{(["all", "pending", "confirmed"] as const).map(status => <button key={status} className={filter === status ? "active" : ""} aria-pressed={filter === status} onClick={() => setFilter(status)}>{status === "all" ? "All requests" : status === "pending" ? "Pending" : "Confirmed"}</button>)}</div><button className="button button-secondary button-small" onClick={() => { setMessage(null); refresh(); }} disabled={loading || Boolean(busy) || !online}><RefreshCw size={15} aria-hidden="true" />Refresh</button></div>
      {checked && <p className="last-checked">Last checked {formatTime(checked.toISOString())} Taipei · Refreshes every 30 seconds while visible</p>}
      {actionError && <div className="mb-5"><Notice>{actionError}</Notice></div>}
      {message && online && <div className="mb-5"><Notice kind="success">{message}</Notice></div>}
      {!online ? <Notice>Connection lost. Current booking statuses cannot be verified.</Notice> : error ? <Notice>{error} Use Refresh to try again.</Notice> : loading ? <Loading /> : shown.length === 0 ? <EmptyState title={filter === "pending" ? "No pending requests" : "Nothing here yet"}>{teacher ? "Requests will appear here when students submit them." : <>Find a room and submit your first request. <Link className="underline" href="/">Browse rooms</Link>.</>}</EmptyState> : <div className="booking-list">{shown.map(booking => <article className="booking-row" key={booking.id}>
        <div className="booking-room"><span className="booking-floor">{booking.rooms?.floor ?? "—"}F</span><div><h2>{booking.rooms?.name ?? "Room unavailable"}</h2><p>{formatDate(booking.start_time)}</p><span className="booking-reference">Request {booking.id.slice(0, 8)}</span></div></div>
        <div className="booking-time"><Clock3 size={16} aria-hidden="true" /><span>{formatTime(booking.start_time)}–{formatTime(booking.end_time)}<small>Taipei (UTC+8)</small></span></div>
        <div className="booking-state"><StatusBadge status={booking.status} /><span>{booking.status === "pending" ? "Waiting for teacher approval" : "Approval saved in database"}</span></div>
        {teacher && <div className="booking-approval">{booking.status === "pending" ? <button className="button button-primary button-small" disabled={Boolean(busy) || !online} onClick={() => void approve(booking.id)} aria-label={`Approve ${booking.rooms?.name ?? "room"} on ${formatDate(booking.start_time)} at ${formatTime(booking.start_time)}`}>{busy === booking.id ? "Approving…" : "Approve request"}</button> : <span className="muted">Approved</span>}<small title={booking.user_id}>User {booking.user_id.slice(0, 8)}</small></div>}
      </article>)}</div>}
    </section>
  </>;
}
