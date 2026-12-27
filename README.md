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

## Login, credits, WhatsApp, admin panel

1. Supabase par free project banao.
2. SQL Editor mein `supabase-setup.sql` run karo.
3. Authentication > Providers > Email on rakho. Test ke liye email confirmation off kar sakte ho.
4. Project Settings > API se Project URL, anon key, service_role key lo.
5. `public/config.js` mein SUPABASE_URL, SUPABASE_ANON_KEY, WHATSAPP_NUMBER bharo.
6. Vercel Environment Variables add karo:
   - `GEMINI_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (kabhi GitHub/frontend mein nahi)
   - `ADMIN_EMAIL` (tumhari login email)
7. GitHub par updated files upload karo, Vercel auto deploy karega.
8. Website par apni admin email se sign up/login karo.
9. Admin panel: `/admin.html` — users dekho, payment ke baad +10/+30 credits approve karo.

Free limit: har naya user 3 stories. Admin unlimited.
