"use client";

import { useEffect, useState } from "react";
import { useAuth, useOnline } from "@/components/providers";
import { getSupabase } from "@/lib/supabase";
import type { BookingWithRoom } from "@/lib/database.types";
import { errorMessage } from "@/lib/bookings";

export function useBookings(teacher = false) {
  const { user } = useAuth();
  const online = useOnline();
  const [result, setResult] = useState<{ owner: string; rows: BookingWithRoom[]; checked: Date } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  useEffect(() => {
    let active = true;
    setResult(null); setError(null);
    if (!user || !online) return;
    void (async () => {
      try {
        // Read in pages so Supabase's default row cap cannot silently hide requests.
        const rows: BookingWithRoom[] = [];
        const batchSize = 200;
        for (let offset = 0; active; offset += batchSize) {
          let query = getSupabase().from("reservations").select("*, rooms(*)")
            .order("start_time", { ascending: false }).order("id")
            .range(offset, offset + batchSize - 1);
          if (!teacher) query = query.eq("user_id", user.id);
          const { data, error } = await query;
          if (error) throw error;
          rows.push(...(data as BookingWithRoom[]));
          if (data.length < batchSize) break;
        }
        if (rows.some(row => row.status !== "pending" && row.status !== "confirmed")) {
          throw new Error("The database response could not be verified. Please refresh.");
        }
        if (active) setResult({ owner: user.id, rows: [...new Map(rows.map(row => [row.id, row])).values()], checked: new Date() });
      } catch (error) { if (active) setError(errorMessage(error)); }
    })();
    return () => { active = false; };
  }, [user?.id, online, teacher, revision]);

  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") setRevision(v => v + 1); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const interval = window.setInterval(refresh, 30_000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(interval);
    };
  }, []);

  const valid = online && result?.owner === user?.id && !error;
  return { rows: valid ? result?.rows ?? [] : [], checked: valid ? result?.checked : undefined,
    loading: online && !error && !valid, error, refresh };
}
