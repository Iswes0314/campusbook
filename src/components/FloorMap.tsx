"use client";

import { useState } from "react";
import type { Room } from "@/lib/database.types";

export type Floor = 1 | 2;
type RoomOutline = { roomName: string; points: string };

// COORDINATE GUIDE
// Both PNGs are 2200 x 1555 pixels. The SVG uses that same coordinate system:
// (0, 0) = top-left; (2200, 1555) = bottom-right. No percentage conversion needed.
// Replace each `points` string below with your traced room corners, in order:
// points="x1,y1 x2,y2 x3,y3 ...". SVG closes the last corner automatically.
// Add as many corners as needed for an L-shaped or irregular room.
// These are PLACEHOLDER OUTLINES, not verified architectural boundaries.
// Keep roomName identical to the corresponding Supabase rooms.name value.
export const ROOM_OUTLINES: Record<Floor, RoomOutline[]> = {
  1: [
    {
      roomName: "Media Center",
      // REPLACE THESE POINTS with the Media Center's exact boundary.
      points: "88,1320 305,1320 290,1405 88,1405",
    },
    {
      roomName: "Music Rm",
      // REPLACE THESE POINTS with the Music Rm's exact boundary.
      points: "1090,310 1215,310 1215,520 1190,520 1190,575 1090,575",
    },
    {
      roomName: "Multi-purpose Rm",
      // REPLACE THESE POINTS with the Multi-purpose Rm's exact boundary.
      points: "1090,145 1390,145 1390,310 1090,310",
    },
  ],
  2: [
    {
      roomName: "Lab 210",
      // REPLACE THESE POINTS with Lab 210's exact boundary.
      points: "440,260 610,260 610,380 650,380 650,435 440,435",
    },
    {
      roomName: "Lab 211",
      // REPLACE THESE POINTS with Lab 211's exact boundary.
      points: "615,260 775,260 775,380 615,380",
    },
    {
      roomName: "Computer Lab",
      // REPLACE THESE POINTS with the Computer Lab's exact boundary.
      points: "440,440 650,440 650,595 440,595",
    },
    {
      roomName: "Classroom 201",
      // REPLACE THESE POINTS with Classroom 201's exact boundary.
      points: "610,1020 785,1020 785,1195 610,1195",
    },
  ],
};

export function FloorMap({ floor, rooms, selectedRoomId, onSelectRoom }: {
  floor: Floor; rooms: Room[]; selectedRoomId?: string; onSelectRoom: (room: Room) => void;
}) {
  const [hovered, setHovered] = useState<Room | null>(null);
  const [failedFloor, setFailedFloor] = useState<Floor | null>(null);
  const outlines = ROOM_OUTLINES[floor].flatMap(outline => {
    const room = rooms.find(item => item.floor === floor && item.name === outline.roomName);
    return room ? [{ ...outline, room }] : [];
  });

  return <figure className="svg-map-card">
    <div className="svg-map-heading">
      <div><h2>{floor}F floor plan</h2><p>Hover over a highlighted room, or select it to start a request.</p></div>
      <span className={`map-room-hint ${hovered?.floor === floor ? "is-active" : ""}`} aria-live="polite">{hovered?.floor === floor ? hovered.name : "Explore the map"}</span>
    </div>
    <div className="svg-map-scroll" tabIndex={0} aria-label="Floor plan. Scroll horizontally on small screens to explore.">
      <svg className="campus-svg-map" viewBox="0 0 2200 1555" xmlns="http://www.w3.org/2000/svg" role="group" aria-label={`Interactive ${floor}F campus floor plan`} onPointerLeave={() => setHovered(null)}>
        <title>{floor}F campus floor plan with selectable room outlines</title>
        <rect width="2200" height="1555" fill="white" />
        {failedFloor === floor ? <text x="1100" y="760" textAnchor="middle" fontSize="40" fill="#64748b">Floor plan unavailable. Select a space from the room list.</text> : <image key={floor} href={`/floor${floor}.png`} x="0" y="0" width="2200" height="1555" preserveAspectRatio="xMidYMid meet" onError={() => setFailedFloor(floor)} />}
        {/* ONLY SVG geometry is clickable. Edit ROOM_OUTLINES.points above. */}
        {outlines.map(({ room, points }) => <polygon
          key={room.id} points={points}
          className={`svg-room-shape ${selectedRoomId === room.id ? "is-selected" : ""}`}
          vectorEffect="non-scaling-stroke" role="button" tabIndex={0}
          aria-label={`Select ${room.name} on ${floor}F`} aria-haspopup="dialog"
          onPointerEnter={() => setHovered(room)} onFocus={() => setHovered(room)} onBlur={() => setHovered(null)}
          onClick={() => onSelectRoom(room)}
          onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelectRoom(room); } }}
        ><title>{room.name} · Select space and time</title></polygon>)}
      </svg>
    </div>
    <figcaption className="svg-map-caption">
      <span><i className="map-legend-swatch" aria-hidden="true" />Selectable room</span><span><i className="map-legend-swatch is-red" aria-hidden="true" />Hover / selected</span>
      <p>Room outlines are placeholders until their coordinates are traced. All spaces are also listed beside the map.</p>
    </figcaption>
  </figure>;
}

export default FloorMap;
