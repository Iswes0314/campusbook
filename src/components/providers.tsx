"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { errorMessage } from "@/lib/bookings";

const AuthContext = createContext<{
  user: User | null; loading: boolean; error: string | null;
}>({ user: null, loading: true, error: null });

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnline() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

export function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    try {
      const supabase = getSupabase();
      // Keep this callback synchronous to avoid Supabase Auth lock deadlocks.
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        setUser(session?.user ?? null);
        setLoading(false);
        setError(null);
      });
      unsubscribe = () => data.subscription.unsubscribe();
      void supabase.auth.getSession().then(({ data, error }) => {
        if (!active) return;
        if (error) setError(errorMessage(error));
        setUser(data.session?.user ?? null);
        setLoading(false);
      }).catch(error => {
        if (active) { setError(errorMessage(error)); setLoading(false); }
      });
    } catch (error) {
      setError(errorMessage(error));
      setLoading(false);
    }
    return () => { active = false; unsubscribe(); };
  }, []);

  return <AuthContext.Provider value={{ user, loading, error }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
