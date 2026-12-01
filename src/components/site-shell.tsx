"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LogOut } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "./providers";
import { PwaControls } from "./pwa-controls";
import { Notice } from "./ui";
import { PROTOTYPE_NOTICE } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/bookings";

export function SiteShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    setSigningOut(true); setError(null);
    try {
      const { error } = await getSupabase().auth.signOut({ scope: "local" });
      if (error) throw error;
      router.replace("/"); router.refresh();
    } catch (error) { setError(errorMessage(error)); }
    finally { setSigningOut(false); }
  }

  return <div className="site-frame">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header"><div className="container header-inner">
      <Link href="/" className="brand" aria-label="CampusBook home"><span className="brand-mark"><BookOpen size={23} strokeWidth={1.8} /></span><span>Campus<span className="brand-accent">Book</span><small>Pacific American School</small></span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link href="/" aria-current={path === "/" ? "page" : undefined}>Find a room</Link>
        <Link href="/bookings" aria-current={path === "/bookings" ? "page" : undefined}>My bookings</Link>
      </nav>
      <div className="header-account">
        {loading ? <span className="muted">Checking account…</span> : user ? <>
          <span className="account-email" title={user.email}>{user.email}</span>
          <button className="icon-button" onClick={() => void signOut()} disabled={signingOut} aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
        </> : <Link className="button button-primary button-small" href="/login">Log in / Sign up</Link>}
      </div>
    </div></header>
    <PwaControls />
    {error && <div className="container pt-5"><Notice>{error}</Notice></div>}
    <main id="main-content" className="main-content">{children}</main>
    <footer className="site-footer"><div className="container footer-inner">
      <div><span className="footer-brand"><BookOpen size={17} aria-hidden="true" />CampusBook</span><p>{PROTOTYPE_NOTICE}</p></div>
      <span className="footer-timezone">Made for our campus. All times in Taipei (UTC+8).</span>
    </div></footer>
  </div>;
}
