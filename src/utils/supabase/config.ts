export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase configuration is missing. Set both public environment variables.");
  }
  return { url: url.replace(/\/rest\/v1\/?$/, ""), key };
}
