// Server-side Supabase helpers. Service role key stays in Vercel env only.
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function supabaseConfigured() {
  return Boolean(SUPABASE_URL && SERVICE_KEY);
}

async function sb(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${String(text).slice(0, 200)}`);
  return data;
}

export async function getUserFromRequest(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getOrCreateProfile(user) {
  const rows = await sb(`/rest/v1/profiles?id=eq.${user.id}&select=*`);
  if (rows && rows[0]) return rows[0];
  const created = await sb(`/rest/v1/profiles`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ id: user.id, email: user.email, credits: 3 }),
  });
  return created[0];
}

export async function setCredits(userId, credits) {
  const rows = await sb(`/rest/v1/profiles?id=eq.${userId}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ credits }),
  });
  return rows[0];
}

export async function listProfiles() {
  return sb(`/rest/v1/profiles?select=*&order=created_at.desc`);
}

export function isAdmin(user) {
  const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
  return Boolean(user && adminEmail && String(user.email || "").toLowerCase() === adminEmail);
}
