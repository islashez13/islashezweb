# Islashez Portfolio — Islam Ashraf Ezz

A dynamic portfolio for a multi-talented professional featuring project showcases, proofreading comparisons, AI chatbot (Gemini), and Firebase integration.

## 🛠 Tech Stack
- **Frontend**: React 18 + TypeScript + Vite 5
- **Routing**: React Router v6 (HashRouter)
- **Styling**: Tailwind CSS (CDN)
- **Backend Services**: Firebase (Auth, Firestore, Storage), Cloudinary
- **AI**: Google Gemini (`@google/genai`)

## 🚀 Deploy to Vercel

This project is fully configured for Vercel (`vercel.json` included).

### Option A: Via Vercel Dashboard (recommended)
1. Push this repo to GitHub (or upload it).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel auto-detects **Vite**. The defaults are already correct:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
4. *(Optional but recommended)* Add Environment Variable:
   - `GEMINI_API_KEY` = your Gemini API key
   (If not set, the key embedded in `vite.config.ts` is used as fallback.)
5. Click **Deploy**. Done ✅

### Option B: Via Vercel CLI
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

## 💻 Run Locally
```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # preview production build
```

## 📁 Project Structure
```
├── index.html            # Entry HTML (Tailwind CDN + fonts)
├── index.tsx             # React entry point
├── App.tsx               # Main app + routes (HashRouter)
├── vercel.json           # Vercel config (SPA rewrites + caching)
├── vite.config.ts        # Vite config (env-aware API key)
├── public/
│   ├── manifest.json     # PWA manifest
│   └── _redirects        # (legacy Netlify redirects, harmless)
├── pages/                # Route pages (Home, Blog, Courses, Admin...)
├── components/           # UI components (Chatbot, VideoPlayer, SEO...)
├── contexts/             # Config / Language / Toast providers
├── services/             # firebase, gemini, cloudinary, db, openai
└── translations.ts       # AR/EN translations
```

## 🔑 Environment Variables
| Variable | Purpose | Required |
|---|---|---|
| `GEMINI_API_KEY` | Gemini AI chatbot & translation | Optional (fallback embedded) |

> **Note**: Firebase config is public client-side config (protected by Firestore rules in `firestore.rules`), which is standard practice.

## ✅ Vercel Readiness Checklist
- [x] `vercel.json` with SPA rewrite (`/* → /index.html`)
- [x] Static assets moved to `public/` (manifest.json served at `/manifest.json`)
- [x] Env-var-aware build (`GEMINI_API_KEY` supported)
- [x] Code-split vendor chunks (react / firebase / ai)
- [x] Build verified: `npm run build` passes with no errors
