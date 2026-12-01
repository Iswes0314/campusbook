"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";
import { errorMessage, requireConnection } from "@/lib/bookings";
import { Notice } from "./ui";
import { useOnline } from "./providers";

export function ResetPasswordForm() {
  const online = useOnline();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setError(null);
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setBusy(true);
    try {
      requireConnection();
      const { data, error } = await getSupabase().auth.updateUser({ password });
      if (error) throw error;
      if (!data.user) throw new Error("The password update could not be verified.");
      setDone(true); setPassword(""); setConfirmation("");
    } catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  }
  return <div className="auth-card reset-card"><h2>Choose a new password</h2>{done ? <div className="space-y-5 mt-6"><Notice kind="success">Your password has been updated.</Notice><Link className="button button-primary" href="/bookings">View my bookings</Link></div> : <form className="space-y-5 mt-6" onSubmit={submit}>
    <label htmlFor="new-password">New password<input id="new-password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} disabled={busy} value={password} onChange={e => setPassword(e.target.value)} /></label>
    <label htmlFor="confirm-password">Confirm new password<input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} disabled={busy} value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label>
    {error && <Notice>{error}</Notice>}<button className="button button-primary w-full" disabled={busy || !online}>{busy ? "Updating…" : "Update password"}</button>
  </form>}</div>;
}
