# Pop the Question

A wedding / personal proposal app. Write a proposal in sections with a rich text editor, share a private link, and get a signed answer back. Download the proposal as a PDF.

**Stack:**
- **JavaScript / TypeScript:** Next.js 15 (App Router), Tailwind CSS, Tiptap editor, Supabase client (frontend)
- **Python:** FastAPI + ReportLab + httpx (backend in `api/index.py`: PDF generation)
- **Database / Auth:** Supabase (Postgres + Auth)

## Run locally (two terminals)

```bash
# Terminal 1: Python API (needs Python 3.10+)
pip install -r requirements.txt
npm run api            # http://127.0.0.1:8000  (API docs: /api/py/docs)

# Terminal 2: JavaScript frontend
npm install
npm run dev            # http://localhost:3000
```

In development Next.js forwards `/api/py/*` to the Python server on port 8000.
If the Python server is not running, the "Download PDF" button falls back to the browser's print dialog.

Python API endpoints: `GET /api/py/health`, `GET /api/py/proposals/{slug}/pdf`, `GET /api/py/demo.pdf` (sample, no database needed).

**PDF limitation:** the Python PDF uses built-in fonts, so only Western (Latin) characters are supported. Tamil or emoji text shows as `?`. For those, use the print option (open the share page and press Ctrl+P / Save as PDF), which uses your browser's fonts.

## Features

- Email/password sign up and login (Supabase Auth)
- Dashboard with all your proposals and the answers received
- 3 templates (Classic Romantic, Playful Plan, Blank)
- Section-based editor with rich text (bold, italic, headings, lists, quotes), reorder and delete sections
- Publish / unpublish, and a private share link at `/p/<slug>`
- Recipient can answer "Yes" (with drawn e-signature) or "I need some time"
- Download PDF: opens the proposal and uses the browser's "Save as PDF" print dialog
- "Our story" card: both names, both birthdays, where and when you met (with days-together counter), anniversary date and place
- Unique, friendly share links like `/p/wish-cloud-k7x2q` (random words + 5 random characters; the database enforces uniqueness and the app retries on a clash)
- Sky-blue, white, red and yellow cheerful theme with floating clouds, stars and hearts
- Installable app (PWA) that works offline: pages you opened are cached, edits are saved on the device and sync automatically when you are back online, and a banner shows when you are offline
- Autosave every few seconds

## Setup

> **Already done for you:** a Supabase project (`pop-the-question`) was created, `supabase/schema.sql` was applied, and `.env.local` is filled in. You can skip to step 5 (optional) and then just run `npm install && npm run dev`. The steps below are for setting up your own project from scratch.

1. Create a free project at https://supabase.com
2. In Supabase, open **SQL Editor**, paste the contents of `supabase/schema.sql` and run it
3. In **Project Settings > API**, copy the Project URL and the anon public key
4. Copy `.env.example` to `.env.local` and fill both values
5. (Optional, easier testing) In **Authentication > Providers > Email**, turn off "Confirm email"
6. Run:

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy

Push to GitHub, import the repo in Vercel, and add the same two environment variables.
Vercel builds the Next.js app and also deploys `api/index.py` as a Python serverless function (`requirements.txt` and `vercel.json` are already set up), so JavaScript and Python go live together.
After deploying, open `https://YOUR-SITE/api/py/health` to confirm the Python side is running.
Then in Supabase **Authentication > URL Configuration**, add your Vercel URL as the Site URL.

## Security notes

- Row Level Security is enabled: you can only read and edit your own proposals; anyone can read a *published* proposal by its link and submit a response; only you can read responses.
- Proposal HTML is sanitised with DOMPurify before it is shown to visitors.
- The share link is unguessable but not password protected. Anyone with the link can answer.

## Ideas for next steps

- Email notification when someone answers (Resend + a Supabase database webhook)
- Photos / cover image (Supabase Storage)
- Server-side PDF with Puppeteer or react-pdf
- Custom themes and fonts per proposal
