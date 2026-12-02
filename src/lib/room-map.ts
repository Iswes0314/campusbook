import type { Room } from "./database.types";

export type Floor = 1 | 2;
export type RoomOutline = { roomName: string; points: string; planLabel: string };

// Visually traced against the supplied 04112018_L10/L20 plans, 2200 × 1555.
// Pixel coordinates, clockwise: "x,y x,y ...". These are navigation outlines,
// not surveyed boundaries. Current names and booking permission need PAS review.
// Never infer a lab location from a classroom with the same number.
export const ROOM_OUTLINES: Record<Floor, RoomOutline[]> = {
  1: [
    { roomName: "Media Center", planLabel: "Media Center · 101M",
      points: "89,1325 301,1325 294,1398 89,1398" },
    { roomName: "Music Rm", planLabel: "Music Rm · 102A",
      points: "1095,314 1206,314 1206,570 1095,570" },
    // User inventory calls this Multi-purpose Rm; the historical plan differs.
    { roomName: "Multi-purpose Rm", planLabel: "Multi-Interactive Rm · 103A",
      points: "1095,148 1390,148 1390,308 1095,308" },
  ],
  2: [
    { roomName: "Computer Lab", planLabel: "Computer Lab · 202S",
      points: "445,436 643,436 643,588 445,588" },
    { roomName: "Classroom 201", planLabel: "Classroom · 201C",
      points: "610,1023 773,1023 773,1187 610,1187" },
    { roomName: "Classroom 202", planLabel: "Classroom · 202C",
      points: "778,1023 935,1023 935,1187 778,1187" },
    { roomName: "Classroom 203", planLabel: "Classroom · 203C",
      points: "1103,1023 1259,1023 1259,1187 1103,1187" },
    { roomName: "Classroom 204", planLabel: "Classroom · 204C",
      points: "1268,1023 1423,1023 1423,1187 1268,1187" },
    { roomName: "Classroom 205", planLabel: "Classroom · 205C",
      points: "1588,1023 1748,1023 1748,1187 1588,1187" },
    { roomName: "Classroom 206", planLabel: "Classroom · 206C",
      points: "1756,1023 1915,1023 1915,1187 1756,1187" },
    { roomName: "Multi-purpose area", planLabel: "Multi-purpose area · 260E",
      points: "1705,383 1962,383 1962,587 1705,587" },
  ],
};

export function roomOutline(room: Pick<Room, "name" | "floor">) {
  if (room.floor !== 1 && room.floor !== 2) return undefined;
  return ROOM_OUTLINES[room.floor].find(item => item.roomName === room.name);
}

export function roomLocationNote(room: Pick<Room, "name" | "floor">) {
  const outline = roomOutline(room);
  if (!outline) return "Map location awaiting PAS verification";
  if (room.name === "Multi-purpose Rm") return `Plan label: ${outline.planLabel}; current name needs PAS verification`;
  return `Plan label: ${outline.planLabel}`;
}
