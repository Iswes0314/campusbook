"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/bookings";
import { safeNextPath } from "@/lib/time";
import { Loading, Notice } from "./ui";

export function AuthCallback() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    // PKCE codes are single-use. React Strict Mode must not exchange twice.
    if (started.current) return;
    started.current = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    void (async () => {
      try {
        if (params.get("error") || !code) throw new Error("This confirmation link is missing or expired. Request a new link, or try logging in.");
        const { data, error } = await getSupabase().auth.exchangeCodeForSession(code);
        if (error) throw error;
        if (!data.session) throw new Error("Your session could not be verified. Please log in again.");
        router.replace(safeNextPath(params.get("next"))); router.refresh();
      } catch (error) { setError(`${errorMessage(error)} Open email links in the same browser and device where you requested them.`); }
    })();
  }, [router]);
  return <div className="container narrow-page">{error ? <div className="space-y-5"><Notice>{error}</Notice><Link className="button button-primary" href="/login">Back to log in</Link></div> : <Loading label="Verifying your email link…" />}</div>;
}
