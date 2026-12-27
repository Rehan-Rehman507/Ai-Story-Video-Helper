import { supabaseConfigured, getUserFromRequest, isAdmin, listProfiles, setCredits } from "./_supabase.js";

export default async function handler(req, res) {
  if (!supabaseConfigured()) return res.status(500).json({ error: "Supabase is not configured yet." });
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Please log in first." });
  if (!isAdmin(user)) return res.status(403).json({ error: "Admin only." });

  try {
    if (req.method === "GET") {
      const users = await listProfiles();
      return res.status(200).json({ users });
    }
    if (req.method === "POST") {
      const { userId, addCredits } = req.body || {};
      const amount = Number(addCredits);
      if (!userId || !Number.isFinite(amount) || amount === 0) {
        return res.status(400).json({ error: "Choose a user and credit amount." });
      }
      const users = await listProfiles();
      const target = users.find((u) => u.id === userId);
      if (!target) return res.status(404).json({ error: "User not found." });
      const updated = await setCredits(userId, Math.max(0, (target.credits || 0) + amount));
      return res.status(200).json({ user: updated });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Admin action failed." });
  }
}
