// Read-only connectivity checks. Does not sign up users or write reservations.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error("Set both public Supabase environment variables first.");
const headers = { apikey: key, "Content-Type": "application/json" };
const rooms = await fetch(`${url}/rest/v1/rooms?select=id,name,floor&order=floor,name`, {
  headers, cache: "no-store", signal: AbortSignal.timeout(15_000),
});
if (!rooms.ok) throw new Error(`Rooms API failed (${rooms.status}): ${(await rooms.json()).message ?? "Check the project URL and public key."}`);
const inventory = await rooms.json();
console.log(`Rooms API: ${rooms.status}; ${inventory.length} rooms; floors ${[...new Set(inventory.map(r => r.floor))].join(", ")}`);
const available = await fetch(`${url}/rest/v1/rpc/available_rooms`, {
  method: "POST", headers, cache: "no-store", signal: AbortSignal.timeout(15_000),
  body: JSON.stringify({ p_start_time: "2099-01-12T09:00:00+08:00", p_end_time: "2099-01-12T10:00:00+08:00" }),
});
if (!available.ok) throw new Error(`Availability API failed (${available.status}): ${(await available.json()).message ?? "Check the migration."}`);
console.log(`Availability RPC: ${available.status}; ${(await available.json()).length} rooms returned`);
const reservations = await fetch(`${url}/rest/v1/reservations?select=id&limit=1`, {
  headers, cache: "no-store", signal: AbortSignal.timeout(15_000),
});
if (![401, 403].includes(reservations.status)) throw new Error(`Anonymous reservation access should be denied; received ${reservations.status}.`);
console.log(`Anonymous reservation access denied: ${reservations.status}`);
