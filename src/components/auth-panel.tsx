"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BookOpen, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { errorMessage, requireConnection } from "@/lib/bookings";
import { safeNextPath } from "@/lib/time";
import { useAuth, useOnline } from "./providers";
import { Notice } from "./ui";

export function AuthPanel({ initialMode = "login" }: { initialMode?: "login" | "signup" | "reset" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const online = useOnline();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const next = safeNextPath(params.get("next"));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(null); setMessage(null);
    try {
      requireConnection();
      const supabase = getSupabase();
      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) throw new Error("Your login could not be verified. Please try again.");
        router.replace(next); router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
        });
        if (error) throw error;
        if (data.session) { router.replace(next); router.refresh(); }
        else setMessage("Check your email for a confirmation link. Open it in this browser on this device, then log in. If you already have an account, log in instead.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (error) throw error;
        setMessage("If an account exists for this email, a password reset link will be sent. Open it in this browser on this device.");
      }
    } catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  }

  return <section className="auth-layout container">
    <div className="auth-story"><p className="eyebrow">Your campus, connected</p><h1>A place to learn.<br /><span>A space to belong.</span></h1><p>Keep your room requests in one place, from the first idea to teacher approval.</p><div className="auth-story-bottom"><BookOpen size={38} strokeWidth={1.3} aria-hidden="true" /><span>CampusBook<br /><small>Pacific American School</small></span></div></div>
    <div className="auth-card"><span className="auth-lock"><LockKeyhole size={23} aria-hidden="true" /></span>
      <h2>{mode === "signup" ? "Join CampusBook" : mode === "reset" ? "Reset your password" : "Welcome back"}</h2>
      <p className="muted">{mode === "reset" ? "We’ll send you a link to choose a new password." : "Your next great idea starts with a little space."}</p>
      {mode !== "reset" && <div className="auth-tabs" aria-label="Account action">{(["login", "signup"] as const).map(value => <button type="button" key={value} disabled={busy} aria-pressed={mode === value} className={mode === value ? "active" : ""} onClick={() => { setMode(value); setError(null); setMessage(null); }}>{value === "login" ? "Log in" : "Sign up"}</button>)}</div>}
      {user && mode !== "reset" && <div className="mb-5"><Notice kind="info">You’re signed in as {user.email}. <Link href={next} className="underline">Continue</Link>.</Notice></div>}
      <form onSubmit={submit} className="space-y-5 mt-6">
        <label htmlFor="auth-email">Email address<input id="auth-email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} disabled={busy} /></label>
        {mode !== "reset" && <label htmlFor="auth-password">Password<div className="password-input"><input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : undefined} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} /><button className="password-toggle" type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{mode === "signup" && <span className="field-help">Use at least 8 characters.</span>}</label>}
        {!online && <Notice>Connection lost. Reconnect to access your account.</Notice>}
        {error && <Notice>{error}</Notice>}{message && <Notice kind="success">{message}</Notice>}
        <button className="button button-primary w-full" type="submit" disabled={busy || !online}>{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
      </form>
      <div className="auth-help">{mode === "reset" ? <Link href="/login">Back to log in</Link> : <Link href="/forgot-password">Forgot your password?</Link>}</div>
      <p className="form-footnote">Classroom prototype. Booking requests need teacher approval.</p>
    </div>
  </section>;
}
