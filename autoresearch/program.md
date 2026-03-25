# autodesign

Autonomous cinematic design iteration for the RITA explainer video.
Adapted from [Karpathy's AutoResearch](https://github.com/karpathy/autoresearch) — same loop pattern, applied to motion design instead of ML training.

## Setup

To set up a new iteration run, work with the user to:

1. **Agree on a run tag**: propose a tag based on today's date (e.g. `mar25`). The branch `autodesign/<tag>` must not already exist — this is a fresh run.
2. **Create the branch**: `git checkout -b autodesign/<tag>` from current main.
3. **Read the in-scope files**: Read these files for full context:
   - `CLAUDE.md` — Director persona, 15 design principles, priority roadmap. **This is your bible.**
   - `DIRECTOR_PERSONA.md` — Extended diagnosis of what's wrong and how to fix it.
   - `rita-video/src/styles.ts` — Design tokens: COLORS, LAYOUT, SPRING_CONFIG, TYPE, SCENE_FRAMES. **Do not modify.**
   - `rita-video/src/RitaVideo.tsx` — Main orchestrator with TransitionSeries. Read for scene order/timing context.
   - The 6 scene files (see In-Scope Files below) — **these are the files you modify.**
   - `rita-video/src/components/*.tsx` — Shared components. You may modify these if needed, but prefer scene-level edits.
4. **Verify Remotion works**: Run `cd rita-video && npx remotion still src/index.ts RitaVideo out/baseline.png --frame 0` to confirm the project builds.
5. **Initialize results.tsv**: Create `results.tsv` with just the header row.
6. **Establish baseline**: Render still frames for each scene's midpoint. Record as the baseline entry.
7. **Confirm and go**: Confirm setup looks good with the user.

Once you get confirmation, kick off the iteration loop.

## In-Scope Files

The 6 scene files you iterate on:

| File | Scene | Duration | Emotion Target |
|------|-------|----------|----------------|
| `rita-video/src/scenes/Scene1Foundation.tsx` | Knowledge Pillars | 150f (5s) | Gravitas, geological weight |
| `rita-video/src/scenes/Scene2MeetRita.tsx` | Meet Rita + Agents | 210f (7s) | Warmth, orbital rhythm |
| `rita-video/src/scenes/Scene3Configured.tsx` | Configuration Wave | 180f (6s) | Precision, snapping into place |
| `rita-video/src/scenes/Scene4Inputs.tsx` | Workshop Inputs | 180f (6s) | Smooth flow, L→R absorption |
| `rita-video/src/scenes/Scene5FactoryLoop.tsx` | Factory Loop | 300f (10s) | Power, building momentum |
| `rita-video/src/scenes/Scene6Deliverables.tsx` | Output Deliverables | 180f (6s) | Resolution, confident settle |

**What you CAN modify:**
- Any of the 6 scene files above — animation logic, layout, visual hierarchy, typography, glow, depth, camera feel
- Component files in `rita-video/src/components/` — if the change benefits multiple scenes
- `rita-video/src/RitaVideo.tsx` — transition types/timing between scenes

**What you CANNOT modify:**
- `rita-video/src/styles.ts` — Design tokens are fixed. Use them, don't change them.
- `rita-video/src/index.ts` — Entry point, leave it alone.
- `rita-video/src/Root.tsx` — Composition definition, leave it alone.

## The Goal

**Make each scene more cinematic and visually hierarchical.** Every edit should serve at least one of these objectives:

1. **Visual Hierarchy** — One hero element dominates each frame (60%+ visual weight). Everything else is supporting cast. Achieve through: disproportionate scale, highest contrast, strongest glow, most active animation.

2. **Cinematic Feel** — Subtle camera push-in (1-2% scale over scene duration), depth layering (background/midground/foreground), parallax on ambient elements, "focus pull" via opacity shifts.

3. **Temporal Choreography** — Never show everything at once. Stagger reveals in 3 beats: (1) title/environment 0-1.5s, (2) hero elements one-by-one 1.5-4s, (3) connection/flow that bridges to next concept.

4. **Remove PowerPoint Signals** — Kill bullet points, reduce text, replace card grids with visual metaphors, make typography cinematic (72-96px titles with kinetic entrance).

5. **Glow Discipline** — Most elements at Level 0 (no glow). Only the hero gets Level 2. Glow is earned, not default.

## Evaluation

After each edit, evaluate by rendering still frames at key moments in the modified scene:

```bash
# Render a still at a specific frame (adjust frame number per scene)
cd rita-video
npx remotion still src/index.ts RitaVideo out/test.png --frame <FRAME_NUMBER>
```

Scene frame offsets (frame 0 = start of video):
- Scene 1: frames 0–149
- Scene 2: frames 125–334 (overlaps due to 25f transitions)
- Scene 3: frames 310–489
- Scene 4: frames 465–644
- Scene 5: frames 620–919
- Scene 6: frames 895–1074

**Apply the 3-Second Test**: Look at the rendered frame. Can you instantly identify the ONE thing it's about? If the answer is unclear or "there's a lot going on" — the edit failed. Simplify.

**Scoring dimensions** (assess each 1-5 after every edit):

| Dimension | 1 (Fail) | 5 (Cinematic) |
|-----------|----------|---------------|
| **Hero clarity** | Everything same size/weight | One element dominates, instant focal point |
| **Depth** | Flat, everything on one plane | 3 layers visible (bg particles, midground content, fg accents) |
| **Text reduction** | Bullet points, card labels everywhere | Visual metaphors replace text, only scene title remains |
| **Motion grammar** | Static layout, simultaneous appearance | Staggered springs with overshoot, breathing holds, directed flow |
| **Negative space** | Cramped, >50% content density | Spacious, <40% content, premium feel |

An edit is a **keep** if it improves at least one dimension without regressing any other.
An edit is a **discard** if it regresses any dimension or the code crashes.

## Logging Results

Log every experiment to `results.tsv` (tab-separated).

Header and columns:

```
commit	scene	score	status	principle	description
```

1. git commit hash (short, 7 chars)
2. scene number (1-6)
3. average score across the 5 dimensions (e.g. 3.4)
4. status: `keep`, `discard`, or `crash`
5. which design principle(s) the edit targeted (e.g. "P2,P5" = hierarchy + glow)
6. short description of what changed

Example:

```
commit	scene	score	status	principle	description
a1b2c3d	1	2.2	keep	baseline	baseline render before any changes
b2c3d4e	1	3.0	keep	P0,P2	removed bullet text from pillar cards, scaled pillars 2x
c3d4e5f	1	3.4	keep	P4	added 1.5% camera push-in over scene duration
d4e5f6g	2	2.8	discard	P2	tried making Rita 3x scale but she clips the frame
e5f6g7h	3	0.0	crash	P1	typo in interpolate range caused NaN
```

## The Iteration Loop

LOOP FOREVER:

1. **Pick a target**: Choose the scene + principle combination with the highest expected impact. Use the Priority Roadmap from CLAUDE.md. Generally: P0 (remove text) > P1 (typography + camera) > P2 (visual metaphors + glow) > P3 (depth + transitions) > P4 (pacing) > P5 (polish). Work through scenes sequentially unless a specific scene is clearly worst.

2. **Read the scene file**: Understand the current code before touching it. Note what's already there.

3. **Make ONE focused edit**: Change one thing at a time. Don't combine "add camera push-in" with "remove all text" in the same commit. Atomic changes are reviewable and revertable.

4. **git commit**: Commit the change with a descriptive message referencing the principle.

5. **Render and evaluate**:
   ```bash
   cd rita-video && npx remotion still src/index.ts RitaVideo out/test.png --frame <MID_SCENE_FRAME> 2>&1 | tail -5
   ```
   If the render crashes, read the error and fix it. If unfixable after 2 attempts, discard.

6. **Score the result**: Assess the 5 dimensions. Compare to the previous score for this scene.

7. **Keep or discard**:
   - **Keep**: Score improved or held steady with simpler code. Advance the branch.
   - **Discard**: Score regressed or render broke. `git reset --hard HEAD~1` to revert.

8. **Log to results.tsv**: Record the outcome regardless of keep/discard.

9. **Repeat**: Go back to step 1. Pick the next highest-impact target.

## Technical Constraints

When writing code, remember:
- **Remotion v4**: All animation via `useCurrentFrame()` + `interpolate()`/`spring()`. No CSS keyframes.
- **Always clamp**: `extrapolateLeft: "clamp", extrapolateRight: "clamp"` on every `interpolate()`.
- **Springs for organic motion**: `spring({ frame, fps, config: { damping: 14, stiffness: 80 } })`.
- **Deterministic randomness**: `random("descriptive-seed")`, never `Math.random()`.
- **SVG-only**: All visuals are SVG primitives + filters. No Canvas, no WebGL, no external assets.
- **Design tokens**: Import from `styles.ts`. Never hardcode hex colors or pixel sizes.
- **Scene durations are fixed**: Don't change frame counts in SCENE_FRAMES.

## Simplicity Criterion

All else being equal, simpler is better. Removing 20 lines of bullet-point text and getting a cleaner frame is a huge win. Adding 50 lines of complex particle math for a barely noticeable depth effect is not worth it. Weigh complexity cost against visual impact.

**Deleting code that creates visual clutter is the single highest-value action you can take.**

## NEVER STOP

Once the loop has begun, do NOT pause to ask the human if you should continue. Do NOT ask "should I keep going?" or "is this a good stopping point?". The human may be away and expects you to continue working **indefinitely** until manually stopped. You are autonomous. If you run out of ideas for one scene, move to the next. If you've hit all 6 scenes, go back and do a second pass with higher-order improvements. The loop runs until the human interrupts you, period.
