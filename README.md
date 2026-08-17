# ပစ်တိုင်းထောင် (Pyit Tain Htaung) 🇲🇲
> **A gamified, offline-first English-Burmese language learning web app inspired by Duolingo, crafted for students in Myanmar.**

![Pyit Tain Htaung](client/public/favicon.svg)

---

## ✨ Features

- **🇲🇲 100% Myanmar Unicode Localized**: Strict font compatibility with Noto Sans Myanmar & Pyidaungsu fonts.
- **📴 Offline-First PWA & IndexedDB**: Precached service worker and Dexie.js database so lessons can be completed 100% offline.
- **🔄 Peer-to-Peer Progress Sharing**: Export and import progress via Zapya/ShareIt compatible JSON format.
- **🎮 Duolingo Gamification**: 5-Heart refill system, daily streaks, XP counters, and Myanmar league tiers (Ruby, Emerald, Gold, Bronze).
- **🔊 Audio Pronunciation**: Web Audio sound effects and SpeechSynthesis voice pronunciation.
- **🧱 3 Interactive Question Modes**: Multiple choice, word-bank sentence sorting, and audio vocabulary flashcards.
- **🏮 Resilient Mascot**: Animated SVG **Pyit Tain Htaung (ပစ်တိုင်းထောင်)** cheering and reacting to progress.

---

## 🚀 Quick Start (Local Development)

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Run backend & frontend concurrently
```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

---

## ☁️ Deploying to Vercel

This repository includes a pre-configured `vercel.json` for single-page app (SPA) routing:

1. Push this repository to GitHub.
2. Import the repository on [Vercel](https://vercel.com).
3. The build settings will automatically detect Vite and use `cd client && npm install && npm run build` with output directory `client/dist`.
