# Carousel Generator

Design social media carousels slide by slide, preview them in a phone frame,
and export every slide as a 1080×1350 PNG. Bold editorial identity: Christmas red
and deep green with cream and gold accents, swipe-arrow motifs everywhere.

**Live demo:** https://monitacodes.github.io/carousel-generator/

![Demo: editing slides and previewing in the phone frame](screenshots/demo.gif)

| Desktop | Mobile |
| --- | --- |
| ![Desktop view](screenshots/desktop.png) | ![Mobile view](screenshots/mobile.png) |

## Features

- Six slide types: hook, point, quote, list, stat, call to action.
- Add, delete, duplicate and reorder slides with drag handles or arrow buttons.
- Live phone-frame preview with swipe dots, slide counter, prev/next,
  keyboard arrows and touch swipe.
- Four theme packs (Bold, Minimal, Playful, Elegant) with distinct colours
  and font stacks, plus per-slide background, text size and alignment.
- Brand kit: handle, logo text and colours applied to every slide footer.
- Export one slide or all slides as 1080×1350 PNGs, drawn on canvas by hand
  (no html2canvas), so exports match the preview anywhere.
- Caption helper with hashtags and one-tap copy; print/PDF contact sheet.
- Play mode: auto-advancing preview with filling progress segments, pause on
  hover/tap, click left/right zones to navigate.
- Template gallery: Christmas cozy, Tips that work, Quote set, Product
  launch — one click loads a full slide set.
- Per-slide stickers (curated emoji row, up to 3), background patterns
  (dots, grid, waves, confetti) and gradient presets, all in preview and
  PNG export.
- Headline-size and spacing sliders with live preview, character counter
  with per-type sweet spot, and a live hook/readability score meter.
- Shuffle style button, undo/redo (Ctrl+Z / Ctrl+Shift+Z), keyboard
  shortcuts (N new slide, D duplicate, Space play/pause, ? help).
- Sample carousel built in (“5 Cozy Christmas Ideas”); standalone demo
  saves to localStorage.
- Accounts with hashed passwords and JWT; saved projects and brand kit per user.

## CSS craft

- Slide-in transitions, animated gradient progress bar, hover lift on cards
  and buttons, ghost swipe arrows, dashed add-slide buttons, focus-visible
  rings, `prefers-reduced-motion` support, designed print stylesheet.

## Two modes

1. **Standalone (github.io):** sample carousel, editing, export and caption
   helper run fully in the browser; work persists in localStorage.
2. **Full-stack (local):** Express API adds accounts, saved projects,
   brand-kit sync and most-used-theme stats.

## Tech stack

- React + Vite frontend, shared logic in `shared/carousel.mjs`
- Node/Express API, bcrypt + JWT auth
- MongoDB via Mongoose (`MONGO_URI`), local JSON fallback when unset.
  Slides are embedded documents inside each project; see `LEARN.md`.
  Honest note: the Mongoose path mirrors the tested JSON path but has not
  been run against a real Atlas cluster yet.

## Run locally

```bash
npm install
npm run dev    # API on :4000, web on :5173
npm test
```

Pages build (what GitHub Pages serves from `docs/`):

```bash
VITE_BASE=/carousel-generator/ npm run build:pages
```

## Architecture

```
client/   React app: editor, phone preview, canvas PNG export
server/   Express API: auth, projects CRUD, brand kit, theme stats
shared/   Themes, slide types, validation, sample project (browser + API)
docs/     Built site served by GitHub Pages (main branch, /docs)
```

## What I learned

Embedded documents vs references in MongoDB, updating nested arrays,
aggregation for most-used themes, and hand-drawn canvas export. Details and
VS Code exercises in [LEARN.md](LEARN.md).
