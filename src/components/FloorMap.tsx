"use client";

import { useState } from "react";
import type { Room } from "@/lib/database.types";
import { ROOM_OUTLINES, type Floor } from "@/lib/room-map";
export { ROOM_OUTLINES } from "@/lib/room-map";
export type { Floor } from "@/lib/room-map";

export function FloorMap({ floor, rooms, unavailableRoomIds = [], selectedRoomId, onSelectRoom }: {
  floor: Floor; rooms: Room[]; unavailableRoomIds?: string[]; selectedRoomId?: string; onSelectRoom: (room: Room) => void;
}) {
  const [hovered, setHovered] = useState<Room | null>(null);
  const [zoom, setZoom] = useState(1);
  const [failedFloor, setFailedFloor] = useState<Floor | null>(null);
  const outlines = ROOM_OUTLINES[floor].flatMap(outline => {
    const room = rooms.find(item => item.floor === floor && item.name === outline.roomName);
    return room ? [{ ...outline, room }] : [];
  });

  const floorRooms = rooms.filter(room => room.floor === floor);
  const unmapped = floorRooms.filter(room => !outlines.some(outline => outline.room.id === room.id));
  return <figure className="svg-map-card">
    <div className="svg-map-heading">
      <div><h2>{floor}F floor plan</h2><p>Select a highlighted space. Use zoom to explore smaller rooms.</p></div>
      <span className={`map-room-hint ${hovered?.floor === floor ? "is-active" : ""}`} aria-live="polite">{hovered?.floor === floor ? hovered.name : "Explore the map"}</span>
    </div>
    <div className="map-controls" role="group" aria-label="Map zoom">
      <button type="button" className="button button-secondary button-small" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(value => Math.max(1, value - .5))}>−</button>
      <span aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button type="button" className="button button-secondary button-small" aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom(value => Math.min(3, value + .5))}>+</button>
      <button type="button" className="text-button" disabled={zoom === 1} onClick={() => setZoom(1)}>Fit map</button>
    </div>
    <div className="svg-map-scroll" tabIndex={0} aria-label="Floor plan. Scroll horizontally on small screens to explore.">
      <svg className="campus-svg-map" style={{ width: `${zoom * 100}%`, minWidth: `${zoom * 560}px` }} viewBox="0 0 2200 1555" xmlns="http://www.w3.org/2000/svg" role="group" aria-label={`Interactive ${floor}F campus floor plan`} onPointerLeave={() => setHovered(null)}>
        <title>{floor}F campus floor plan with selectable room outlines</title>
        <rect width="2200" height="1555" fill="white" />
        {failedFloor === floor ? <text x="1100" y="760" textAnchor="middle" fontSize="40" fill="#64748b">Floor plan unavailable. Select a space from the room list.</text> : <image key={floor} href={`/floor${floor}.png`} x="0" y="0" width="2200" height="1555" preserveAspectRatio="xMidYMid meet" onError={() => setFailedFloor(floor)} />}
        {/* ONLY SVG geometry is clickable. Edit traced points in src/lib/room-map.ts. */}
        {outlines.map(({ room, points, planLabel }) => <polygon
          key={room.id} points={points}
          className={`svg-room-shape ${selectedRoomId === room.id ? "is-selected" : ""} ${unavailableRoomIds.includes(room.id) ? "is-unavailable" : ""}`}
          vectorEffect="non-scaling-stroke" role="button" tabIndex={0}
          aria-label={`Select ${room.name} on ${floor}F`} aria-haspopup="dialog"
          aria-disabled={unavailableRoomIds.includes(room.id)}
          onPointerEnter={() => setHovered(room)} onFocus={() => setHovered(room)} onBlur={() => setHovered(null)}
          onClick={() => { if (!unavailableRoomIds.includes(room.id)) onSelectRoom(room); }}
          onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); if (!unavailableRoomIds.includes(room.id)) onSelectRoom(room); } }}
        ><title>{room.name} · {planLabel} · {unavailableRoomIds.includes(room.id) ? "Unavailable for the searched time" : "Select space and time"}</title></polygon>)}
      </svg>
    </div>
    <figcaption className="svg-map-caption">
      <span><i className="map-legend-swatch" aria-hidden="true" />Selectable room</span><span><i className="map-legend-swatch is-red" aria-hidden="true" />Hover / selected</span>
      {unavailableRoomIds.length > 0 && <span><i className="map-legend-swatch is-unavailable" aria-hidden="true" />Unavailable for searched time</span>}
      <p>{outlines.length} of {floorRooms.length} prototype spaces mapped. Outlines follow the supplied historical plan; current labels and booking permission need PAS review. Unhighlighted areas are outside this prototype’s inventory.</p>
      {unmapped.length > 0 && <p><strong>Location needs verification:</strong> {unmapped.map(room => room.name).join(", ")}. Select these spaces from the room list; no location has been guessed.</p>}
      {floor === 1 && <p>The inventory’s “Multi-purpose Rm” appears as “Multi-Interactive Rm” on this plan. This label match needs PAS confirmation.</p>}
    </figcaption>
  </figure>;
}

export default FloorMap;
