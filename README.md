# SnapMotion Studio

A browser-based studio for designing and exporting **transparent social-media motion graphics** — subscribe cards, like bursts, follower counters, notification toasts, comment threads, kinetic headlines, lower thirds and now-playing badges.

Everything is drawn on an HTML canvas with a deterministic timeline, so the live preview and the exported video are frame-for-frame identical. No server, no watermark, no external audio or image assets required.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle in dist/
npm run preview  # serve the production build
```

Requires Node 18+ and a Chromium-based browser (Chrome/Edge) for the best export support.

## Deploy

The site is live on Cloudflare Pages at **https://snapmotion-studio.pages.dev** (project `snapmotion-studio`, production branch `main`).

```bash
npm run deploy
```

That runs the production build and uploads `dist/` with Wrangler. You must be logged in first (`npx wrangler login`). `public/_headers` adds security headers and long-lived caching for hashed assets; Cloudflare Pages serves `404.html` automatically.

To connect a custom domain, add it in the Cloudflare Pages dashboard, then rebuild with `SITE_URL` set to that domain so canonicals, Open Graph URLs, `robots.txt` and `sitemap.xml` match:

```powershell
$env:SITE_URL="https://your-domain.com"; npm run deploy
```

## Graphics library

| Group | Preset | Motion |
| --- | --- | --- |
| Subscribe cards | YouTube Subscribe | Spring entrance, cursor tap, ripple, bell ring, label swap |
| Subscribe cards | Instagram Follow | Editorial light card with rotating story ring |
| Subscribe cards | Dual Combo Badge | Verified creator card for YouTube + Instagram |
| Engagement | Social Action Bar | Staggered like/comment/share/save pops + heart tap burst |
| Engagement | Like Explosion | Heart spring, shockwaves, deterministic particle confetti, count-up |
| Engagement | Follower Counter | Odometer digits, growth sparkline, avatar cluster |
| Conversation | Notification Toast | Drop-in alert, ringing bell, unread dot, follow-back tap |
| Conversation | Comment Thread | Typing dots, character reveal, heart reaction, reply bubble |
| Typography | Kinetic Headline | Per-letter mask reveal, accent underline, scrolling marquee |
| Typography | Lower Third | Gradient wipe bar for interviews and vlogs |
| Extras | Now Playing | Spinning vinyl, tonearm, floating notes, live equaliser |

## Features

- **Live 60 fps canvas preview** with timeline scrubbing and replay.
- **Transparent `.webm` export** (VP9/VP8 alpha) ready for CapCut, Premiere, DaVinci Resolve or OBS.
- **MP4 export** with a green/magenta chroma-key background for editors without alpha support.
- **PNG poster frame** export at the selected resolution.
- **Avatar upload** (or drag-and-drop onto the stage) with crop zoom; gradient avatars are generated when empty.
- **Palette presets plus an Elements panel** for per-part colour, size, visibility and micro-copy overrides — restyle or hide individual buttons, labels, icons and decorations.
- **Web Audio sound effects** synthesised at runtime (pop, click, bell, sparkle), synced to the timeline; toggle or mute them.
- **Persistent settings** in `localStorage`, plus light/dark UI.
- Keyboard shortcuts: `Space` play/pause, `R` replay.

## Export notes

- The renderer is a pure function of `(time, config)`; the exporter steps it at 60 fps and records the canvas via `MediaRecorder`.
- Export runs in real time (~4 s per clip at 1× speed) because `MediaRecorder` timestamps frames against the wall clock. Keep the tab visible while rendering.
- Transparent alpha depends on browser support; Chrome and Edge expose VP9 alpha. If MP4 recording is unavailable, the exporter falls back to a chroma-key WebM and tells you.
- The MP4 button bakes the currently selected background (green when Alpha is selected) — key it out in your editor.

## Project structure

```
src/
  App.tsx                  state, playback, sound cues, layout
  info.ts                  tiny script for the static content pages
  partials/                shared site header + footer injected into every page
  types.ts                 shared config + frame contracts
  lib/
    math.ts                easing, windows, seeded PRNG
    presets.ts             base config, per-template defaults, palettes, fields, cues
    sound.ts               Web Audio SFX synth
  canvas/
    index.ts               template registry + frame dispatcher
    background.ts          transparent / green / magenta / dark backdrops
    primitives.ts          shapes, icons, avatars, typography, cursor
    templates/             one renderer per graphic
  hooks/
    usePlayback.ts         rAF clock
    useExporter.ts         WebM / MP4 / PNG export
  components/              UI panels and stage
public/                    favicon, robots.txt, sitemap.xml, og-image.png
about/ contact/ privacy/   static content pages (multi-page Vite build)
terms/ cookies/ disclaimer/
404.html                   not-found page for static hosts
```

Adding a graphic: create a renderer in `src/canvas/templates/`, register it in `src/canvas/index.ts`, add a `TemplateId`, defaults, fields, metadata and a sound cue in `src/lib/presets.ts`.

## Content pages and SEO

The site is built as a multi-page Vite app (`appType: 'mpa'`). Every static page is a real HTML document with its own title, meta description, canonical URL, Open Graph tags and JSON-LD, so crawlers see the content even with JavaScript disabled. The home page also contains the crawlable guide, template list, FAQ and export notes outside the React root.

- Shared header and footer live in `src/partials/` and are injected at build time by the `sitePartials()` plugin in `vite.config.ts`.
- `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/cookies/` and `/disclaimer/` are the pages required for AdSense review; `404.html` is picked up automatically by Netlify, Cloudflare Pages and GitHub Pages.
- `src/info.ts` handles the current year and the active nav item. The contact page shows a monitored email address and a `mailto:` link; there is no form or backend.
- Deep links such as `/?template=lowerThird` open a template directly and then clean the query string from the address bar.

### Before you deploy

1. Set your real domain when building — `$env:SITE_URL="https://your-domain.com"; npm run build` in PowerShell, or `SITE_URL=https://your-domain.com npm run build` elsewhere — or edit the fallback in `vite.config.ts`. Every canonical tag, Open Graph URL, `robots.txt` and `sitemap.xml` is generated from that one value.
2. Replace `sananblog007@gmail.com` in `contact/index.html`, the legal pages and `src/info.ts` with the inbox you actually monitor.
3. Confirm the cookie/analytics/advertising wording once Google Analytics and AdSense are live, and publish a consent message for EEA/UK visitors from AdSense.
4. Submit `sitemap.xml` in Google Search Console after the first deploy.

Nothing else needs a server: the build output in `dist/` is completely static.

