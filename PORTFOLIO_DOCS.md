# Portfolio App Documentation

> Note: `README.md` is intentionally kept as the **GitHub Profile README** for `Periyannan35/Periyannan35` and must not be overwritten with app docs.

This repository hosts both your GitHub Profile (`README.md`) and the interactive React + Vite portfolio deployed to **https://periyannan35.github.io/Periyannan35/** via GitHub Actions.

## Features

- **Interactive WebGL Particle Tuner Hero** — Morph between custom text, orb, wave, and uploaded images with live physics sliders, click-bounce, drag-draw, and double-click scatter (with 2D Canvas fallback).
- **Full-Screen Scroll-Snap Showcase** — Dedicated screens for `PeRit`, `KaalamSakhi`, `GitUpX`, `PycMind`, Archive ledger, and About timeline with vertical dot pagination.
- **3D Tilt & Flip Cards + Tabbed Case Study Modal** — Smooth mouse-perspective tilt, quick spec flip, and centered tabbed modal.
- **Live Embedded Experiments Playground** — Connects to the public GitHub API (`Periyannan35`) and runs deployed apps directly inside the frame with Prev/Next switching, reload, and inline expand mode (plus local Web Audio Synth, Shannon Entropy Inspector, and FAO-56 ET₀ calculator labs).
- **Unified Custom Cursor & Cosmic Starfield** — Concentric dot-and-ring spring cursor with click bounce pulses, liquid ribbon trail, and cursor-reactive sparse starfield.

## Local Development

```bash
npm install
npm run dev
```

Runs locally on `http://localhost:3000`.

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run typecheck` | Run TypeScript checking (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview `dist/` locally on port 3000 |
| `npm run clean` | Remove `dist/` |

## Publishing to `Periyannan35/Periyannan35` (Safe with Profile README)

1. Push to `main` — your existing `README.md` is preserved byte-for-byte in this project, so your GitHub profile page stays identical.
2. Go to **Repo Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions**.
4. `.github/workflows/deploy.yml` runs `npm run typecheck`, `npm run build`, and deploys only `dist/` to **https://periyannan35.github.io/Periyannan35/** — keeping your profile `README.md` untouched.

## Google Search Console

Your existing verification token (`tfiZ34ag_-FrjW-_RBsmj3-0O8kKeZ4P8bTNiIA4k5I`) from `Periyannan35/Periyannan35` is already preserved in `index.html`, along with:
- `<link rel="canonical" href="https://periyannan35.github.io/Periyannan35/" />`
- `public/sitemap.xml` pointing to `https://periyannan35.github.io/Periyannan35/`
- `public/robots.txt` referencing `https://periyannan35.github.io/Periyannan35/sitemap.xml`
- Schema.org `Person`, `WebSite`, and `ProfilePage` JSON-LD

If you ever move to a custom domain (e.g., Vercel or Netlify), set `VITE_SITE_URL` (and optionally `VITE_GSC_VERIFICATION`) in your host's environment variables or GitHub Actions variables (`SITE_URL` / `GSC_VERIFICATION`) to override them automatically during build without editing code.

---

Designed by Vaelqir · © 2026 Periyannan M
