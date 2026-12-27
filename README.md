# AI Story Video Helper — Real AI version

Simple 3-step website: idea → language/characters → AI story pack.
The Gemini API key stays hidden on the server (backend), never in the browser.

## Files
- `public/index.html` — the website (simple 3-step UI)
- `api/generate.js` — backend that calls Google Gemini with the hidden key
- `package.json` — project settings

## Deploy on Vercel (free)
1. Create a new GitHub repo, e.g. `ai-story-video-helper`, and upload these files.
   - NEVER upload your API key or a `.env` file to GitHub.
2. Go to vercel.com → Add New → Project → import the GitHub repo.
3. Before deploying, open **Environment Variables** and add:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key (paste it only in Vercel, nowhere else)
4. Click **Deploy**. Vercel gives you a live link like `ai-story-video-helper.vercel.app`.
5. Open the link, write an idea, click Generate. The AI writes a real new story.

## Cost
- Gemini free tier: no card needed, daily limit applies.
- Paid later: roughly Rs. 5–10 per story pack on a Flash-Lite model.
- If the free limit ends, generation stops with a clear message — no surprise bill
  unless billing is turned on by the account owner.

## Later (Phase 2)
- Login + credits so one user cannot use up the whole free limit
- JazzCash/Easypaisa payment
- Custom domain
