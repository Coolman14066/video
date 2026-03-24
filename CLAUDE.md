# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repo contains the **Rita AI Video Production** — an animated explainer video for Accenture's "Rita" agentic suite for process reinvention. There are two implementations:

1. **`rita_animation 1.html`** — A standalone HTML/CSS/JS animation with SVG scenes, CSS keyframes, and a canvas particle background. Opens directly in a browser with playback controls.
2. **`rita-video/`** — A **Remotion** (v4) project that renders the same 6-scene animation as a production MP4 video using React + TypeScript.

The PDF brief and reference PNGs in the root directory are the design source-of-truth.

## Commands (rita-video)

All commands run from the `rita-video/` directory.

```bash
# Open Remotion Studio (live preview in browser)
npm run studio

# Render MP4 video to out/rita-video.mp4
npm run render

# Render as GIF
npm run render:gif

# Export a single still frame
npm run still
```

Install dependencies: `npm install` in `rita-video/`.

## Architecture (rita-video)

- **Entry**: `src/index.ts` registers the Remotion root.
- **Root**: `src/Root.tsx` defines the single `<Composition>` named `"RitaVideo"` — 1920x1080 @ 30fps, 1200 frames (40s).
- **Main Composition**: `src/RitaVideo.tsx` — orchestrates 6 scenes via `<TransitionSeries>` with fade dissolves (~0.67s each).
- **Design Tokens**: `src/styles.ts` — all shared constants: `COLORS` (Accenture purple #A100FF, green #00C48C, dark bg), `VIDEO` dimensions, `SCENE_FRAMES` durations, `FONT`.
- **Scenes** (`src/scenes/`): Each scene is a self-contained React component:
  - `Scene1Foundation` — Document stacks converge into a central platform node (5s)
  - `Scene2MeetRita` — Rita robot character + team of 5 agents in an orbital layout (7s)
  - `Scene3Configured` — Environment configuration panel (6s)
  - `Scene4Inputs` — Structured workshop inputs feeding in (6s)
  - `Scene5FactoryLoop` — 3-pod factory loop with flowing conveyor animation (10s)
  - `Scene6Deliverables` — Output deliverables with governance stamp (6s)
- **Reusable Components** (`src/components/`):
  - `ParticleBackground` — SVG particles with deterministic motion (uses `remotion.random()`)
  - `OverlayText` — Scene subtitle overlay
  - `RobotCharacter` — SVG robot character used in Scene 2
- **Static Assets** (`public/`): Reference PNGs from the production brief.

## Key Patterns

- All animations use Remotion's `interpolate()` and `spring()` keyed to `useCurrentFrame()` — no CSS keyframes in the Remotion version.
- Particles are deterministic (seeded via `random()` with string keys) so renders are reproducible.
- Scene durations are centralized in `SCENE_FRAMES` in `styles.ts` — changing a duration there propagates everywhere.
- The Accenture brand palette (purple/green/dark) is defined once in `COLORS` — use it instead of hardcoding hex values.
