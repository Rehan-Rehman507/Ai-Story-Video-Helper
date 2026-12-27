import { supabaseConfigured, getUserFromRequest, getOrCreateProfile, isAdmin } from "./_supabase.js";

export default async function handler(req, res) {
  if (!supabaseConfigured()) return res.status(500).json({ error: "Supabase is not configured yet." });
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Please log in first." });
  try {
    const profile = await getOrCreateProfile(user);
    return res.status(200).json({ email: user.email, credits: profile.credits, isAdmin: isAdmin(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not load your account." });
  }
}
