# GitHub + Vercel Deploy Guide (Zero White Screen!)

This is a **Next.js 15 App Router** app with API routes (`/api/ai-write`, `/api/local-books`, and optional Python PDF API `/api/py`).

> **Important:** Do **not** deploy this repo using **GitHub Pages** — GitHub Pages only hosts plain static HTML, which causes a **white screen / 404** for Next.js apps. Push your code to **GitHub**, then import the GitHub repo into **Vercel** (free & made for Next.js!).

## Step 1: Push to GitHub
1. Upload/push all project files (never commit `.env.local`, `.local-store/`, `node_modules/`, or `.next/` — `.gitignore` already excludes them!).

## Step 2: Deploy on Vercel (Zero White Screen)
1. Go to https://vercel.com/new and sign in with GitHub.
2. Import your repository.
3. Under **Environment Variables**, add these two keys **before** clicking Deploy:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://wmkctswgdwdaihdnnnvs.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your `sb_publishable_...` key from Supabase **Settings → API Keys**
   - *(Optional, for live Gemini/OpenAI/Groq AI Auto-Edit)*: add `GEMINI_API_KEY` or `OPENAI_API_KEY` or `GROQ_API_KEY`.
4. Click **Deploy** — Vercel builds both Next.js and `api/index.py` automatically (`vercel.json` is ready).

## Step 3: Supabase Redirect URL
In Supabase → **Authentication → URL Configuration**:
- Set **Site URL** to your live Vercel URL (e.g. `https://your-app.vercel.app`).
- Add `https://your-app.vercel.app/**` to **Redirect URLs**.

## Step 4: Supabase Auth Providers
In Supabase → **Authentication → Providers**:
- **Email:** **Enable Email provider = ON**, **Confirm email = OFF** (for instant signup/login without rate-limit waiting).
- **Phone:** **Enable Phone provider = ON**, **SMS Provider = Twilio** (already enabled!).

## White-Screen Protection Included
- `app/error.tsx` and `app/global-error.tsx` (inline fallback UI even if styles fail)
- `app/not-found.tsx` (custom Doraemon 404 page)
- `app/loading.tsx` (smooth loading state)
- Safe Supabase fallback in `lib/supabase.ts` so missing env vars never crash builds
- Service worker `public/sw.js` (`pq-v4`) clears stale caches cleanly on updates
