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
- **Palette presets**, per-element colour pickers, typography (Inter / Playfair Display / Archivo Black), scale, radius, shadows and particle density.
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
```

Adding a graphic: create a renderer in `src/canvas/templates/`, register it in `src/canvas/index.ts`, add a `TemplateId`, defaults, fields, metadata and a sound cue in `src/lib/presets.ts`.
