"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "./config";
import { freshFetch } from "./fetch";

export function createClient() {
  const { url, key } = supabaseConfig();
  return createBrowserClient<Database>(url, key, {
    isSingleton: true,
    auth: { detectSessionInUrl: false },
    global: { fetch: freshFetch },
  });
}
