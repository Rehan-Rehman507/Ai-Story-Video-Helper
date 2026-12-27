// Backend: keeps the Gemini API key hidden on the server.
// The key is read from the GEMINI_API_KEY environment variable (set in Vercel).
// Never put the key in frontend code or in GitHub.

import { supabaseConfigured, getUserFromRequest, getOrCreateProfile, setCredits, isAdmin } from "./_supabase.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function buildPrompt({ idea, language, characters, lengthMinutes }) {
  const chars = (characters || [])
    .filter((c) => c && c.name)
    .map((c, i) => `${i + 1}. ${c.name} (${c.type || "person"}${c.look ? ", " + c.look : ""})`)
    .join("\n");

  return `You are an expert YouTube story writer for AI story video channels.

Write a complete story pack for this idea: "${idea}"

Story language for script, voice-over, title, thumbnail text, description and tags: ${language}
Target video length: about ${lengthMinutes || 6} minutes.
Characters (keep exactly these, do not invent extra main characters):
${chars || "Invent 2 fitting characters."}

Return ONLY valid JSON with exactly these fields:
{
  "title": "catchy YouTube title in the story language",
  "thumbnailText": "2-4 big words for the thumbnail, in the story language",
  "script": "full story script with dialogues, in the story language, long enough for the target length",
  "voiceOver": "narration text to read aloud, in the story language, matching the target length",
  "scenePrompts": ["English image/video prompt for scene 1, including the exact character descriptions", "... 24 to 40 prompts, one per scene, in story order"],
  "description": "YouTube description in the story language",
  "tags": ["tag1", "tag2", "... 15 tags"]
}

Rules:
- The story must be about the user's exact idea, even if it is unusual.
- Every scene prompt must repeat the same character descriptions word for word so characters stay consistent.
- Never put character look descriptions in brackets inside the script or voice-over narration; introduce characters naturally by name and role.
- Scene count must match the target length: about 4 scenes per minute (6 minutes = 24 scenes), in every language.
- Script and voice-over length must match the target minutes in every language, including Urdu.
- Scene prompts must be in English (AI image/video tools understand English best).
- No markdown, no explanation outside the JSON.`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!supabaseConfigured()) {
    return res.status(500).json({ error: "Login system is not configured yet." });
  }
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Please log in first. New users get 3 free stories." });
  let profile;
  try { profile = await getOrCreateProfile(user); } catch (e) { console.error(e); return res.status(500).json({ error: "Could not load your credits." }); }
  if (!isAdmin(user) && (profile.credits || 0) <= 0) {
    return res.status(402).json({ error: "Your free stories are finished. Please contact us on WhatsApp to buy more credits.", code: "NO_CREDITS" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is not configured yet (missing GEMINI_API_KEY)." });
  }

  const { idea, language = "English", characters = [], lengthMinutes = 6 } = req.body || {};
  if (!idea || String(idea).trim().length < 3) {
    return res.status(400).json({ error: "Please write a story idea first." });
  }
  if (String(idea).length > 500) {
    return res.status(400).json({ error: "Idea is too long. Keep it under 500 characters." });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt({ idea, language, characters, lengthMinutes }) }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini error", response.status, detail.slice(0, 500));
      if (response.status === 429) {
        return res.status(429).json({ error: "Free AI limit reached for now. Please try again later." });
      }
      return res.status(502).json({ error: "AI service error. Please try again." });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    let pack;
    try {
      pack = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: "AI returned an unreadable story. Please try again." });
    }

    let creditsLeft = profile.credits;
    if (!isAdmin(user)) {
      const updated = await setCredits(user.id, Math.max(0, (profile.credits || 0) - 1));
      creditsLeft = updated.credits;
    }
    return res.status(200).json({ pack, creditsLeft });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
