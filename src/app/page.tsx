"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Building2, CalendarDays, Clock3, Plus, RefreshCw, Search } from "lucide-react";
import { BookingWizard } from "@/components/BookingWizard";
import { FloorMap, type Floor } from "@/components/FloorMap";
import { useAuth, useOnline } from "@/components/providers";
import { EmptyState, Loading, Notice } from "@/components/ui";
import { TimeFields } from "@/components/time-fields";
import type { Room } from "@/lib/database.types";
import { getSupabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/bookings";
import { PENDING_NOTICE } from "@/lib/constants";
import { roomLocationNote } from "@/lib/room-map";
import { takeBookingDraft } from "@/lib/booking-draft";
import { bookingRange, defaultTimeSelection, formatDate, type TimeSelection } from "@/lib/time";

export default function HomePage() {
  const online = useOnline();
  const { user, loading: authLoading } = useAuth();
  const [floor, setFloor] = useState<Floor>(1);
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [unavailableRoomIds, setUnavailableRoomIds] = useState<string[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [time, setTime] = useState<TimeSelection>({ date: "", start: "", end: "" });
  const [appliedTime, setAppliedTime] = useState<TimeSelection | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => { setTime(defaultTimeSelection()); }, []);
  useEffect(() => {
    if (!rooms || !user || authLoading) return;
    const draft = takeBookingDraft();
    if (!draft) return;
    const room = rooms.find(item => item.id === draft.roomId);
    if (room) { setFloor(room.floor as Floor); setTime(draft.time); setSelectedRoom(room); }
  }, [rooms, user?.id, authLoading]);
  useEffect(() => {
    let active = true;
    setError(null); setRefreshing(true);
    if (!online) return;
    void (async () => {
      try {
        const client = getSupabase();
        const [response, availability] = await Promise.all([
          client.from("rooms").select("*").order("floor").order("name"),
          appliedTime ? (() => {
              const range = bookingRange(appliedTime);
              return client.rpc("available_rooms", { p_start_time: range.startISO, p_end_time: range.endISO });
            })() : Promise.resolve(null),
        ]);
        if (response.error) throw response.error;
        if (availability?.error) throw availability.error;
        if (!Array.isArray(response.data) || (availability && !Array.isArray(availability.data))) throw new Error("Room availability could not be verified. Please refresh.");
        if (active) {
          setRooms(response.data);
          setUnavailableRoomIds(availability ? response.data.filter(room => !availability.data?.some(item => item.id === room.id)).map(room => room.id) : []);
          setCheckedAt(new Date().toISOString());
        }
      } catch (error) { if (active) { setRooms(null); setCheckedAt(null); setError(errorMessage(error)); } }
      finally { if (active) setRefreshing(false); }
    })();
    return () => { active = false; };
  }, [online, appliedTime, revision]);

  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") setRevision(value => value + 1); };
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 30_000);
    return () => { window.removeEventListener("focus", refresh); window.clearInterval(interval); };
  }, []);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFormError(null);
    try {
      bookingRange(time);
      setRooms(null);
      setAppliedTime({ ...time });
    } catch (error) { setFormError(errorMessage(error)); }
  }

  function selectRoom(room: Room) {
    if (!online || unavailableRoomIds.includes(room.id)) return;
    setSelectedRoom(room);
    if (!time.date) setTime(defaultTimeSelection());
  }

  function selectFloor(value: Floor, focus = false) {
    setFloor(value);
    if (focus) document.getElementById(`floor-tab-${value}`)?.focus();
  }

  const floorRooms = rooms?.filter(room => room.floor === floor && room.name.toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  const ready = online && rooms !== null && !error;

  return (
    <div className="container booking-home">
      <header className="booking-home-header">
        <div><p className="eyebrow">Pacific American School · Campus spaces</p><h1>Find your next space.</h1><p>For focused study, big ideas, and everything you’re working on.</p></div>
        <div className="booking-campus-meta"><span><Building2 size={17} aria-hidden="true" />Two campus floors</span><span><Clock3 size={17} aria-hidden="true" />Taipei · UTC+8</span></div>
      </header>

      <section className="booking-search-card" aria-label="Search room availability">
        <form onSubmit={search} className="booking-search-form">
          <TimeFields value={time} onChange={setTime} disabled={!online} />
          <button type="submit" className="button button-primary" disabled={!online}><Search size={18} aria-hidden="true" />Find a space</button>
        </form>
        <div className="booking-search-hint"><span><CalendarDays size={15} aria-hidden="true" />All times are in Taipei. Pending requests also block the time slot.</span><span>Every request needs teacher approval.</span></div>
        {formError && <div className="mt-4"><Notice>{formError}</Notice></div>}
      </section>

      <div className="booking-results-toolbar">
        <div className="booking-floor-control">
          <span className="booking-toolbar-label">Explore by floor</span>
          <div className="segmented" role="tablist" aria-label="Campus floor">
            {([1, 2] as const).map(value => <button
              key={value} id={`floor-tab-${value}`} type="button" role="tab"
              aria-selected={floor === value} aria-controls={`floor-panel-${value}`}
              tabIndex={floor === value ? 0 : -1} className={floor === value ? "active" : ""}
              onClick={() => selectFloor(value)}
              onKeyDown={event => {
                if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
                  event.preventDefault();
                  selectFloor(event.key === "Home" ? 1 : event.key === "End" ? 2 : value === 1 ? 2 : 1, true);
                }
              }}
            >{value}F</button>)}
          </div>
        </div>
        <div className="booking-results-actions">
          {appliedTime && <button className="text-button" onClick={() => { setRooms(null); setAppliedTime(null); setFormError(null); }}>Show all spaces</button>}
          <button className="text-button" disabled={!online} onClick={() => setRevision(value => value + 1)}><RefreshCw size={15} aria-hidden="true" />Refresh</button>
        </div>
      </div>

      {appliedTime && <p className="booking-applied-filter">Availability for {formatDate(`${appliedTime.date}T${appliedTime.start}:00+08:00`)} · {appliedTime.start}–{appliedTime.end}. Unavailable rooms remain visible in gray. Availability is rechecked before submission.</p>}
      {checkedAt && <p className="last-checked" role="status">Room data checked at {new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(new Date(checkedAt))} Taipei · Refreshes every 30 seconds while visible</p>}
      {refreshing && rooms && online && <p className="last-checked" role="status">Refreshing availability… Selection is checked again before submission.</p>}

      <div className="booking-workspace">
        <section className="booking-map-column" aria-label="Interactive floor map">
          {([1, 2] as const).map(value => <div key={value} id={`floor-panel-${value}`} role="tabpanel" aria-labelledby={`floor-tab-${value}`} hidden={floor !== value}>
            {floor === value && (
              !online ? <Notice>Connection lost. Current room availability cannot be loaded.</Notice>
              : error ? <Notice>{error} Use Refresh to try again.</Notice>
              : !rooms ? <div className="booking-map-loading"><Loading label="Finding campus spaces…" /></div>
              : <FloorMap floor={floor} rooms={rooms} unavailableRoomIds={unavailableRoomIds} selectedRoomId={selectedRoom?.id} onSelectRoom={selectRoom} />
            )}
          </div>)}
          <div className="booking-approval-note"><Clock3 size={20} aria-hidden="true" /><div><strong>A request is the first step.</strong><p>{PENDING_NOTICE}</p></div></div>
        </section>

        <aside className="booking-space-list" aria-labelledby="space-list-title">
          <div className="booking-space-list-heading"><div><p className="eyebrow">Choose your space</p><h2 id="space-list-title">Spaces on {floor}F</h2></div><span aria-live="polite">{ready ? floorRooms.length : "—"}</span></div>
          <p className="booking-space-list-hint">Select a room here or on the floor plan.</p>
          <label className="room-search-label" htmlFor="room-search">Find by name<input id="room-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="e.g. Classroom 206" /></label>
          {!online || error ? <p className="booking-space-list-hint">Room selection is currently unavailable.</p>
            : !rooms ? <Loading label="Loading spaces…" />
            : floorRooms.length === 0 ? <EmptyState title="No matching spaces">Try another floor or change the selected time.</EmptyState>
            : <div className="booking-space-results">{floorRooms.map(room => <button key={room.id} type="button" disabled={unavailableRoomIds.includes(room.id)} className={`space-result-card ${selectedRoom?.id === room.id ? "is-selected" : ""}`} aria-haspopup="dialog" onClick={() => selectRoom(room)}>
              <span className="space-result-icon"><Building2 size={20} aria-hidden="true" /></span>
              <span className="space-result-copy"><strong>{room.name}</strong><small>{unavailableRoomIds.includes(room.id) ? "Unavailable for searched time" : "Teacher approval required"}</small><small>{roomLocationNote(room)}</small>{room.equipment.length > 0 && <small>{room.equipment.join(" · ")}</small>}</span>
              <span className="space-result-open"><Plus size={17} aria-hidden="true" /></span>
            </button>)}</div>}
          <p className="booking-space-list-footnote">Select a space, review your details, then send your request.</p>
        </aside>
      </div>

      {selectedRoom && <BookingWizard
        key={`${selectedRoom.id}-${user?.id ?? "guest"}`}
        room={selectedRoom} rooms={rooms ?? [selectedRoom]}
        initialTime={time.date ? time : defaultTimeSelection()}
        onClose={() => setSelectedRoom(null)}
        onBooked={() => setRevision(value => value + 1)}
      />}
    </div>
  );
}
