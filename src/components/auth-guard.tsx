"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth, useOnline } from "./providers";
import { Loading, Notice } from "./ui";
import { getSupabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/bookings";

export function AuthGuard({ children, teacherOnly = false }: { children: ReactNode; teacherOnly?: boolean }) {
  const { user, loading, error } = useAuth();
  const online = useOnline();
  const [permission, setPermission] = useState<{ userId: string; allowed: boolean } | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setPermission(null); setPermissionError(null);
    if (teacherOnly && user && online) {
      void (async () => {
        try {
          const { data, error } = await getSupabase().rpc("is_teacher");
          if (error) throw error;
          if (active) setPermission({ userId: user.id, allowed: data === true });
        } catch (error) { if (active) setPermissionError(errorMessage(error)); }
      })();
    }
    return () => { active = false; };
  }, [teacherOnly, user?.id, online, retry]);

  if (loading) return <Loading label="Checking your account…" />;
  if (error) return <Notice>{error}</Notice>;
  if (!user) return <div className="auth-required"><h2>Log in to continue</h2><p>Your bookings stay connected to your account.</p><Link className="button button-primary" href={`/login?next=${teacherOnly ? "/admin" : "/bookings"}`}>Log in / Sign up</Link></div>;
  if (!online) return <Notice>Connection lost. Current bookings and teacher permissions cannot be verified. Reconnect to continue.</Notice>;
  if (teacherOnly) {
    if (permissionError) return <div className="space-y-4"><Notice>{permissionError}</Notice><button className="button button-secondary" onClick={() => setRetry(v => v + 1)}>Check access again</button></div>;
    if (!permission || permission.userId !== user.id) return <Loading label="Checking teacher access…" />;
    if (!permission.allowed) return <Notice>This page is for teachers. Ask the project administrator to assign teacher access to your account.</Notice>;
  }
  return children;
}
