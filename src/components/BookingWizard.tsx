"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Building2, CalendarDays, Check, ChevronDown, Clock3, LockKeyhole, X } from "lucide-react";
import type { Reservation, Room } from "@/lib/database.types";
import { CONFLICT_MESSAGE, PENDING_NOTICE } from "@/lib/constants";
import { bookingRange, formatDate, formatTime, type TimeSelection } from "@/lib/time";
import { errorMessage, requestBooking, requireConnection } from "@/lib/bookings";
import { getSupabase } from "@/lib/supabase";
import { saveBookingDraft } from "@/lib/booking-draft";
import { roomLocationNote } from "@/lib/room-map";
import { useAuth, useOnline } from "./providers";
import { Notice, StatusBadge } from "./ui";
import { TimeFields } from "./time-fields";

export const PENDING_RESULT_MESSAGE = "Request submitted! Status is PENDING. Please wait for teacher approval.";
type Review = { room: Room; startISO: string; endISO: string };
type Receipt = { room: Room; reservation: Reservation };
const STEPS = ["Space & time", "Review details", "Result"];

export function BookingWizard({ room, rooms = [], initialTime, onClose, onBooked }: {
  room: Room; rooms?: Room[]; initialTime: TimeSelection; onClose: () => void; onBooked: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);
  const { user, loading: authLoading } = useAuth();
  const online = useOnline();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRoom, setSelectedRoom] = useState(room);
  const [time, setTime] = useState(initialTime);
  const [review, setReview] = useState<Review | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choices = [...new Map([...rooms, selectedRoom].map(item => [item.id, item])).values()];
  const visibleReceipt = receipt?.reservation.user_id === user?.id ? receipt : null;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setError(null);
    try {
      requireConnection();
      const range = bookingRange(time);
      // Read-only preflight. No reservation is created by the Next button.
      const { data, error } = await getSupabase().rpc("available_rooms", {
        p_start_time: range.startISO, p_end_time: range.endISO, p_floor: selectedRoom.floor,
      });
      if (error) throw error;
      if (!Array.isArray(data)) throw new Error("Availability could not be verified. Please try again.");
      if (!data.some(item => item.id === selectedRoom.id)) throw { code: "23P01", message: CONFLICT_MESSAGE };
      setReview({ room: selectedRoom, ...range });
      setStep(2);
    } catch (error) { setError(errorMessage(error)); }
    finally { inFlight.current = false; setBusy(false); }
  }

  async function confirm() {
    if (inFlight.current || !review || !user) return;
    inFlight.current = true;
    setBusy(true); setError(null);
    try {
      // Revalidate time at submission. PostgreSQL rechecks overlap atomically.
      bookingRange(time);
      const saved = await requestBooking(review.room.id, review.startISO, review.endISO);
      if (saved.status !== "pending" || saved.user_id !== user.id || saved.room_id !== review.room.id ||
          Date.parse(saved.start_time) !== Date.parse(review.startISO) || Date.parse(saved.end_time) !== Date.parse(review.endISO)) throw new Error("The database response could not be verified. Check My bookings before trying again.");
      // requestBooking accepts ONLY a database-returned pending row.
      // Never advance to Result or invent success before that response arrives.
      setReceipt({ room: review.room, reservation: saved });
      setStep(3);
      onBooked();
    } catch (error) { setError(errorMessage(error, true)); }
    finally { inFlight.current = false; setBusy(false); }
  }

  function back() {
    setError(null); setStep(1);
    // Preserve room/date/time so the user can edit their previous selection.
  }

  return <dialog ref={dialog} className="booking-wizard-dialog" aria-labelledby="wizard-title"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <div className="wizard-panel" aria-busy={busy}>
      <header className="wizard-header"><div><p className="eyebrow">CampusBook reservations</p><strong>Your space, one step closer.</strong></div><button type="button" className="icon-button" aria-label="Close booking wizard" disabled={busy} onClick={onClose}><X size={20} /></button></header>
      <ol className="wizard-stepper" aria-label="Booking progress">
        {STEPS.map((label, index) => {
          const number = index + 1;
          return <li key={label} aria-current={step === number ? "step" : undefined} className={step > number ? "is-complete" : step === number ? "is-current" : ""}><span className="wizard-step-number" aria-hidden="true">{step > number ? <Check size={16} /> : number}</span><span><small>Step {number}</small>{label}</span></li>;
        })}
      </ol>
      <div className="wizard-body">
        <h2 id="wizard-title" ref={heading} tabIndex={-1}>{step === 1 ? "Select space & time" : step === 2 ? "Review your details" : "Your request is in."}</h2>
        <p className="wizard-intro">{step === 1 ? "Choose a place and a time that work for you." : step === 2 ? "Take a moment to check your request before submitting." : "Keep track of teacher approval in My bookings."}</p>

        {step === 1 && <form onSubmit={next} className="wizard-form">
          <label htmlFor="wizard-room">Selected space<div className="wizard-select-wrap"><select id="wizard-room" value={selectedRoom.id} disabled={busy} onChange={event => {
            const nextRoom = choices.find(item => item.id === event.target.value);
            if (nextRoom) { setSelectedRoom(nextRoom); setError(null); }
          }}>{choices.map(item => <option key={item.id} value={item.id}>{item.name} · {item.floor}F</option>)}</select><ChevronDown size={17} aria-hidden="true" /></div></label>
          <TimeFields value={time} onChange={setTime} disabled={busy} />
          <p className="field-help">Taipei time (UTC+8). Start in the future and end on the same date.</p>
          <p className="field-help">{roomLocationNote(selectedRoom)}. Classroom testing only; current booking permission needs PAS approval.</p>
          <Notice kind="info">{PENDING_NOTICE}</Notice>
          {!online && <Notice>Connection lost. Reconnect to check the selected time.</Notice>}
          {error && <Notice>{error}</Notice>}
          <div className="wizard-actions"><button type="button" className="button button-secondary" disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={busy || !online}>{busy ? "Checking availability…" : "Next"}</button></div>
          <p className="form-footnote">This step checks availability. It does not make a booking.</p>
        </form>}

        {step === 2 && review && <div className="wizard-form">
          <div className="wizard-review-card"><div className="wizard-space-summary"><span><Building2 size={25} aria-hidden="true" /></span><div><small>Selected space · {review.room.floor}F</small><h3>{review.room.name}</h3></div></div>
            <dl className="wizard-details">
              <div><dt><CalendarDays size={17} aria-hidden="true" />Date</dt><dd>{formatDate(review.startISO)}</dd></div>
              <div><dt><Clock3 size={17} aria-hidden="true" />Time</dt><dd>{formatTime(review.startISO)}–{formatTime(review.endISO)}<small>Taipei (UTC+8)</small></dd></div>
              <div><dt>Duration</dt><dd>{(Date.parse(review.endISO) - Date.parse(review.startISO)) / 60_000} minutes</dd></div>
              <div><dt>Approval</dt><dd>Teacher review required</dd></div>
            </dl>
          </div>
          <Notice kind="info">{PENDING_NOTICE}</Notice>
          {authLoading ? <p role="status">Checking your account…</p> : !user ? <Notice kind="info"><Link className="underline" href="/login?next=/" onClick={() => saveBookingDraft(selectedRoom.id, time)}>Log in or sign up</Link> before submitting this request. Your selection will be kept in this tab for 30 minutes.</Notice> : <p className="wizard-account"><LockKeyhole size={15} aria-hidden="true" />Requesting as {user.email}</p>}
          {!online && <Notice>Connection lost. Reconnect before submitting your request.</Notice>}
          {error && <Notice>{error} <Link className="underline" href="/bookings">Check My bookings</Link>.</Notice>}
          <div className="wizard-actions"><button type="button" className="button button-secondary" disabled={busy} onClick={back}>Back</button><button type="button" className="button button-primary" disabled={busy || !online || !user || authLoading} onClick={() => void confirm()}>{busy ? "Submitting request…" : "Confirm Booking"}</button></div>
          <p className="form-footnote">Submitting creates a pending request. A teacher approves it later.</p>
        </div>}

        {step === 3 && visibleReceipt && <div className="wizard-result">
          <span className="wizard-result-icon"><Check size={32} aria-hidden="true" /></span><StatusBadge status={visibleReceipt.reservation.status} />
          <p className="wizard-result-message" role="status">{PENDING_RESULT_MESSAGE}</p>
          <div className="wizard-receipt"><h3>{visibleReceipt.room.name}</h3><p>{formatDate(visibleReceipt.reservation.start_time)}</p><p>{formatTime(visibleReceipt.reservation.start_time)}–{formatTime(visibleReceipt.reservation.end_time)} · Taipei</p><small>Request {visibleReceipt.reservation.id.slice(0, 8)}</small></div>
          <Notice kind="info">{PENDING_NOTICE}</Notice>
          <Link href="/bookings" className="button button-primary w-full" onClick={onClose}>View my bookings</Link><button type="button" className="text-button" onClick={onClose}>Explore more spaces</button>
        </div>}
        {step === 3 && !visibleReceipt && <Notice>Your account changed. <Link className="underline" href="/bookings">Open My bookings</Link> to verify the request.</Notice>}
      </div>
    </div>
  </dialog>;
}

export default BookingWizard;
