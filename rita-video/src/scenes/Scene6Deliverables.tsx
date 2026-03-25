import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, TYPE } from "../styles";
import { Card } from "../components/Card";
import { FlowArrow } from "../components/FlowArrow";
import { GlowCircle } from "../components/GlowCircle";
import { fadeIn, slideIn } from "../utils/AnimationUtils";

/**
 * Scene 6 — What Comes Out (180 frames / 6s)
 *
 * Mirrors Scene 4: a green Output Hub on the left EMITS deliverable cards
 * one at a time (reverse of Scene 4's absorption). Cards grow from hub,
 * fan out to positions. Traceability line connects them. Engineering Handoff resolves.
 */

// ── OUTPUT HUB ──
const HUB_X = 120;
const HUB_Y = 500;
const HUB_R = 60;

// ── LAYOUT — symmetric, evenly spaced ──
// Title at y=120. Content area: y=200 to y=960.
//
// Vertical stack (top to bottom):
//   Cards zone:      300px
//   gap:              35px
//   Trace line+label:  30px
//   gap:              35px
//   Handoff+arrow:     50px
//   ─────────────────────
//   Total:           450px
//
// Center = (200 + 960) / 2 = 580
// Top = 580 - 225 = 355.  Bottom = 580 + 225 = 805.
// Space above: 355 - 200 = 155.  Space below: 960 - 805 = 155.  ✓
const CONTENT_CY = 580;
const CARDS_ZONE_H = 300;
const GAP = 35;  // uniform gap between every section

// Card dimensions
const CARD1_W = 300;
const CARD1_H = 200;
const CARD2_W = 500;
const CARD2_H = CARDS_ZONE_H;
const CARD3_W = 300;
const CARD3_H = 200;

// Horizontal — symmetric margins
const H_MARGIN = 100;
const CARD1_X = H_MARGIN;
const CARD2_X = LAYOUT.centerX - CARD2_W / 2;
const CARD3_X = 1920 - H_MARGIN - CARD3_W;

// Vertical — hero top-aligned at content top, flankers centered with hero
const CARD2_Y = CONTENT_CY - CARDS_ZONE_H / 2;  // 430
const CARD1_Y = CARD2_Y + (CARD2_H - CARD1_H) / 2;  // vertically centered
const CARD3_Y = CARD1_Y;

// Card centers
const CARD_CENTERS = [
  { x: CARD1_X + CARD1_W / 2, y: CARD1_Y + CARD1_H / 2 },
  { x: CARD2_X + CARD2_W / 2, y: CARD2_Y + CARD2_H / 2 },
  { x: CARD3_X + CARD3_W / 2, y: CARD3_Y + CARD3_H / 2 },
];

// Traceability line — 35px below cards
const TRACE_Y = CARD2_Y + CARD2_H + GAP;
const TRACE_X1 = CARD1_X + 50;
const TRACE_X2 = CARD3_X + CARD3_W - 50;
const TRACE_LEN = TRACE_X2 - TRACE_X1;
// "FULL TRACEABILITY" label sits 25px BELOW the trace line (at TRACE_Y + 25)
// Then 50px gap before handoff section

// Handoff — 75px below trace line (25 for label + 50 gap)
const HANDOFF_TITLE_Y = TRACE_Y + 80;
const HANDOFF_ARROW_Y = HANDOFF_TITLE_Y + 40;

// ── EMISSION TIMING ──
const EMIT_1_START = 15;
const EMIT_2_START = 40;
const EMIT_3_START = 65;
const EMIT_DURATION = 25;

export const Scene6Deliverables: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ═══════════════════════════════════════════
  // ── TITLE (top-anchored, persists through scene, fades out at end) ──
  // ═══════════════════════════════════════════
  const titleOpacity = fadeIn(frame, 0, 15);
  const titleSlide = slideIn(frame, 0, 12, 15);
  const titleFadeEnd = interpolate(frame, [155, 180], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  // Cinematic letter-spacing tighten
  const titleLetterSpacing = interpolate(frame, [5, 30], [0.15, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Accent line draw-in
  const titleAccentLineWidth = interpolate(frame, [15, 40], [0, 60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ═══════════════════════════════════════════
  // ── OUTPUT HUB ──
  // ═══════════════════════════════════════════
  const hubScale = spring({
    fps,
    frame: frame - 5,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 25,
  });
  // Hub fades out after all cards emitted
  const hubFade = interpolate(frame, [80, 100], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hubShrink = interpolate(frame, [80, 100], [1, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ═══════════════════════════════════════════
  // ── CARD EMISSIONS (reverse of Scene 4 absorption) ──
  // ═══════════════════════════════════════════

  // Card 1 — gentle emission
  const emit1 = interpolate(frame, [EMIT_1_START, EMIT_1_START + EMIT_DURATION], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card1Scale = interpolate(emit1, [0, 1], [0.15, 1]);
  const card1MoveX = (1 - emit1) * (HUB_X - CARD_CENTERS[0].x);
  const card1MoveY = (1 - emit1) * (HUB_Y - CARD_CENTERS[0].y);
  const card1Op = emit1;

  // Card 2 — hero bounce emission
  const emit2Raw = interpolate(frame, [EMIT_2_START, EMIT_2_START + EMIT_DURATION], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const emit2Spring = spring({
    fps,
    frame: frame - EMIT_2_START,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });
  const card2Scale = interpolate(emit2Spring, [0, 1], [0.15, 1], { extrapolateRight: "clamp" });
  const card2MoveX = (1 - emit2Raw) * (HUB_X - CARD_CENTERS[1].x);
  const card2MoveY = (1 - emit2Raw) * (HUB_Y - CARD_CENTERS[1].y);
  const card2Op = interpolate(emit2Raw, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Card 3 — gentle emission
  const emit3 = interpolate(frame, [EMIT_3_START, EMIT_3_START + EMIT_DURATION], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card3Scale = interpolate(emit3, [0, 1], [0.15, 1]);
  const card3MoveX = (1 - emit3) * (HUB_X - CARD_CENTERS[2].x);
  const card3MoveY = (1 - emit3) * (HUB_Y - CARD_CENTERS[2].y);
  const card3Op = emit3;

  // ═══════════════════════════════════════════
  // ── EMISSION RIPPLES (mirrors Scene 4 absorption ripples) ──
  // ═══════════════════════════════════════════
  const emissionRipples = [
    { start: EMIT_1_START },
    { start: EMIT_2_START },
    { start: EMIT_3_START },
  ];

  // ═══════════════════════════════════════════
  // ── BREATHING GLOWS ──
  // ═══════════════════════════════════════════
  // Glow hierarchy (P8): flankers at Level 0, hero at Level 2
  const card1Glow = 0.03; // Level 0 — rest, minimal glow
  const card2Glow = 0.25 + 0.1 * Math.sin(frame * 0.05 + 1.2); // Level 2 — hero bloom
  const card3Glow = 0.03; // Level 0 — rest, minimal glow

  // ═══════════════════════════════════════════
  // ── APPROVED STAMP ──
  // ═══════════════════════════════════════════
  const STAMP_FRAME = 58;
  const stampOpacity = fadeIn(frame, STAMP_FRAME, 10);
  const stampRotate = interpolate(frame, [STAMP_FRAME, STAMP_FRAME + 15], [-15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.elastic(1.2)),
  });
  const stampScale = spring({
    fps,
    frame: frame - STAMP_FRAME,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 20,
  });

  // ═══════════════════════════════════════════
  // ── TRACEABILITY ──
  // ═══════════════════════════════════════════
  const traceProgress = interpolate(frame, [95, 125], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Pulse particle
  const tracePulseT = interpolate(frame, [100, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tracePulseX = TRACE_X1 + tracePulseT * TRACE_LEN;

  // Traceability text
  const traceTextOpacity = fadeIn(frame, 115, 18);
  const traceTextSlide = slideIn(frame, 115, 10, 18);

  // ═══════════════════════════════════════════
  // ── ENGINEERING HANDOFF ──
  // ═══════════════════════════════════════════
  const handoffOpacity = fadeIn(frame, 125, 20);
  const handoffSlide = slideIn(frame, 125, 15, 20);
  const handoffArrowProgress = interpolate(frame, [133, 158], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ═══════════════════════════════════════════
  // ── CAMERA PUSH-IN (P5: subtle 1.5% zoom over scene) ──
  // ═══════════════════════════════════════════
  const cameraScale = interpolate(frame, [0, 180], [1, 1.015], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Process flow node content stagger (Card 1)
  const nodeDelay = (i: number) => EMIT_1_START + EMIT_DURATION + 2 + i * 6;

  // Backlog item stagger (Card 3)
  const listDelay = (i: number) => EMIT_3_START + EMIT_DURATION + 2 + i * 5;

  // Progress bar fill (Card 3)
  const progressFill = interpolate(
    frame,
    [EMIT_3_START + EMIT_DURATION + 5, EMIT_3_START + EMIT_DURATION + 25],
    [0, 0.75],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* ── CAMERA WRAP — subtle push-in (P5) ── */}
        <g transform={`translate(${LAYOUT.centerX},${LAYOUT.centerY}) scale(${cameraScale}) translate(${-LAYOUT.centerX},${-LAYOUT.centerY})`}>
        {/* ── SVG FILTER DEFINITIONS (Scene 5 pattern) ── */}
        <defs>
          <filter id="s6g" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="s6m" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="14" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="s6b" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="22" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Radial gradient for hero background glow */}
          <radialGradient id="s6-hero-glow" cx="50%" cy="40%" r="45%">
            <stop offset="0%" stopColor={COLORS.green} stopOpacity="0.06" />
            <stop offset="100%" stopColor={COLORS.green} stopOpacity="0" />
          </radialGradient>
          {/* Vignette gradient — very subtle corner darkening only */}
          <radialGradient id="s6-vignette" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity="0" />
            <stop offset="90%" stopColor={COLORS.bg} stopOpacity="0" />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity="0.35" />
          </radialGradient>
        </defs>

        {/* ═══════════════════════════════════════════ */}
        {/* ── BACKGROUND DEPTH LAYER (Z-0) ── */}
        {/* ═══════════════════════════════════════════ */}
        {/* Large ambient glow field behind hero card — atmospheric depth */}
        <rect
          x={0} y={0} width={1920} height={1080}
          fill="url(#s6-hero-glow)"
          opacity={interpolate(frame, [20, 60], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
        {/* Soft green nebula behind hero position */}
        <ellipse
          cx={LAYOUT.centerX}
          cy={340}
          rx={450}
          ry={300}
          fill={COLORS.green}
          opacity={0.025 + 0.01 * Math.sin(frame * 0.03)}
          filter="url(#s6b)"
        />

        {/* ═══════════════════════════════════════════ */}
        {/* ── TITLE ── */}
        {/* ═══════════════════════════════════════════ */}
        {/* ── TITLE — top-anchored, persists through scene ── */}
        {(() => {
          const titleScale = spring({
            fps,
            frame: frame - 5,
            config: SPRING_CONFIG.slow,
            durationInFrames: 30,
          });
          const titleVis = titleOpacity * titleFadeEnd;
          return (
            <g
              opacity={titleVis}
              transform={`translate(${LAYOUT.centerX},${120}) scale(${titleScale}) translate(${-LAYOUT.centerX},${-120})`}
            >
              <text
                x={LAYOUT.centerX}
                y={120}
                textAnchor="middle"
                fill={COLORS.white}
                fontSize={80}
                fontWeight={700}
                letterSpacing={`${titleLetterSpacing}em`}
              >
                What Comes Out
              </text>
              {/* Accent line removed for consistency */}
            </g>
          );
        })()}

        {/* ═══════════════════════════════════════════ */}
        {/* ── OUTPUT HUB (mirrors Scene 4 Rita Hub) ── */}
        {/* ═══════════════════════════════════════════ */}
        <g
          transform={`translate(${HUB_X},${HUB_Y}) scale(${hubScale * hubShrink}) translate(${-HUB_X},${-HUB_Y})`}
          opacity={hubFade}
        >
          {/* Atmospheric glow behind hub */}
          <circle
            cx={HUB_X}
            cy={HUB_Y}
            r={HUB_R + 40}
            fill={COLORS.green}
            opacity={0.06}
            filter="url(#s6b)"
          />

          <GlowCircle
            cx={HUB_X}
            cy={HUB_Y}
            r={HUB_R}
            color={COLORS.green}
            pulseSpeed={0.08}
            pulseRange={[0.12, 0.35]}
            strokeWidth={2.5}
            filled
            fillOpacity={0.12}
          />

          {/* Arrow icon inside hub → "output" */}
          <path
            d={`M ${HUB_X - 14} ${HUB_Y} L ${HUB_X + 14} ${HUB_Y}`}
            stroke={COLORS.green}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path
            d={`M ${HUB_X + 6} ${HUB_Y - 8} L ${HUB_X + 14} ${HUB_Y} L ${HUB_X + 6} ${HUB_Y + 8}`}
            fill="none"
            stroke={COLORS.green}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />
        </g>

        {/* ── EMISSION RIPPLES ── */}
        {emissionRipples.map((ripple, ri) => {
          const rProgress = interpolate(
            frame,
            [ripple.start, ripple.start + 20],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          if (rProgress <= 0 || hubFade <= 0) return null;
          return (
            <circle
              key={ri}
              cx={HUB_X}
              cy={HUB_Y}
              r={HUB_R + rProgress * 80}
              fill="none"
              stroke={COLORS.green}
              strokeWidth={2}
              opacity={(1 - rProgress) * 0.4 * hubFade}
            />
          );
        })}

        {/* ═══════════════════════════════════════════ */}
        {/* ── GLOW HALOS BEHIND CARDS ── */}
        {/* ═══════════════════════════════════════════ */}
        {[
          { cx: CARD_CENTERS[0].x, cy: CARD_CENTERS[0].y, w: CARD1_W, h: CARD1_H, op: card1Op, i: 0 },
          { cx: CARD_CENTERS[1].x, cy: CARD_CENTERS[1].y, w: CARD2_W, h: CARD2_H, op: card2Op, i: 1 },
          { cx: CARD_CENTERS[2].x, cy: CARD_CENTERS[2].y, w: CARD3_W, h: CARD3_H, op: card3Op, i: 2 },
        ].map((c) => (
          <ellipse
            key={c.i}
            cx={c.cx}
            cy={c.cy}
            rx={c.w / 2 + 30}
            ry={c.h / 2 + 20}
            fill={COLORS.green}
            opacity={c.op * (0.04 + 0.02 * Math.sin(frame * 0.04 + c.i * 1.5))}
            filter="url(#s6b)"
          />
        ))}

        {/* ═══════════════════════════════════════════ */}
        {/* ── CARD 1: TARGET STATE PROCESS MODEL ── */}
        {/* ═══════════════════════════════════════════ */}
        <g
          transform={`translate(${CARD_CENTERS[0].x + card1MoveX},${CARD_CENTERS[0].y + card1MoveY}) scale(${card1Scale}) rotate(-0.8) translate(${-CARD_CENTERS[0].x},${-CARD_CENTERS[0].y})`}
          opacity={card1Op}
        >
          <Card
            x={CARD1_X}
            y={CARD1_Y}
            width={CARD1_W}
            height={CARD1_H}
            title="TARGET STATE PROCESS MODEL"
            variant="deliverable"
            glowIntensity={card1Glow}
          >
            {/* ── Abstract process flow: 3 glowing nodes + curved lines ── */}
            {(() => {
              const nodes = [
                { nx: 70, ny: 105 },
                { nx: CARD1_W / 2 - 15, ny: 105 },
                { nx: CARD1_W - 100, ny: 105 },
              ];
              const nodeR = 20;

              return (
                <g>
                  {/* Flowing connection lines between nodes */}
                  {nodes.slice(0, -1).map((n, i) => {
                    const next = nodes[i + 1];
                    const lineOpacity = fadeIn(frame, nodeDelay(i) + 4, 10);
                    const mx = (n.nx + next.nx) / 2;
                    const my = n.ny - 18; // slight upward curve
                    const pathD = `M ${n.nx + nodeR + 2} ${n.ny} Q ${mx} ${my} ${next.nx - nodeR - 2} ${next.ny}`;
                    return (
                      <g key={`line-${i}`} opacity={lineOpacity}>
                        {/* Glow stroke behind */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke={COLORS.green}
                          strokeWidth={7}
                          opacity={0.12}
                          strokeLinecap="round"
                        />
                        {/* Main stroke */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke={COLORS.green}
                          strokeWidth={2.5}
                          opacity={0.6}
                          strokeLinecap="round"
                        />
                        {/* Arrowhead at destination */}
                        <polygon
                          points={`${next.nx - nodeR - 2},${next.ny} ${next.nx - nodeR - 12},${next.ny - 5} ${next.nx - nodeR - 12},${next.ny + 5}`}
                          fill={COLORS.green}
                          opacity={0.5}
                        />
                      </g>
                    );
                  })}

                  {/* Glowing circular nodes */}
                  {nodes.map((n, i) => {
                    const nOp = fadeIn(frame, nodeDelay(i), 8);
                    const innerPulse = 0.3 + 0.15 * Math.sin(frame * 0.07 + i * 2);
                    return (
                      <g key={`node-${i}`} opacity={nOp}>
                        {/* Outer glow */}
                        <circle
                          cx={n.nx}
                          cy={n.ny}
                          r={nodeR + 8}
                          fill={COLORS.green}
                          opacity={0.06}
                          filter="url(#s6g)"
                        />
                        {/* Main circle */}
                        <circle
                          cx={n.nx}
                          cy={n.ny}
                          r={nodeR}
                          fill={COLORS.green}
                          opacity={0.18}
                          stroke={COLORS.green}
                          strokeWidth={2}
                        />
                        {/* Inner glow */}
                        <circle
                          cx={n.nx}
                          cy={n.ny}
                          r={nodeR * 0.5}
                          fill={COLORS.green}
                          opacity={innerPulse}
                        />
                        {/* Label removed — visual metaphor is self-explanatory (P0: Show Don't Tell) */}
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </Card>
        </g>

        {/* ═══════════════════════════════════════════ */}
        {/* ── CARD 2: GOVERNANCE-APPROVED PRODUCT BRIEF (HERO) ── */}
        {/* ═══════════════════════════════════════════ */}
        <g
          transform={`translate(${CARD_CENTERS[1].x + card2MoveX},${CARD_CENTERS[1].y + card2MoveY}) scale(${card2Scale}) translate(${-CARD_CENTERS[1].x},${-CARD_CENTERS[1].y})`}
          opacity={card2Op}
        >
          <Card
            x={CARD2_X}
            y={CARD2_Y}
            width={CARD2_W}
            height={CARD2_H}
            title="GOVERNANCE-APPROVED PRODUCT BRIEF"
            variant="deliverable"
            glowIntensity={card2Glow}
          >
            {/* ── Document suggestion lines ── */}
            {[
              { w: 320, y: 22, op: 0.18 },
              { w: 250, y: 38, op: 0.14 },
              { w: 290, y: 54, op: 0.12 },
              { w: 200, y: 76, op: 0.1 },
              { w: 340, y: 92, op: 0.08 },
            ].map((line, i) => (
              <rect
                key={i}
                x={35 + (i % 2 === 1 ? 15 : 0)}
                y={line.y}
                width={line.w}
                height={4}
                rx={2}
                fill={COLORS.green}
                opacity={line.op}
              />
            ))}

            {/* ── APPROVED STAMP (the centerpiece) ── */}
            <g
              transform={`translate(${CARD2_W / 2}, 200) rotate(${stampRotate}) scale(${interpolate(stampScale, [0, 1], [0.5, 1], { extrapolateRight: "clamp" })})`}
              opacity={stampOpacity}
            >
              {/* GlowCircle behind stamp */}
              <circle
                cx={0}
                cy={0}
                r={65}
                fill={COLORS.green}
                opacity={0.08 + 0.06 * Math.sin(frame * 0.06)}
                filter="url(#s6m)"
              />
              {/* Outer ring */}
              <circle
                cx={0}
                cy={0}
                r={55}
                fill="none"
                stroke={COLORS.green}
                strokeWidth={2.5}
                opacity={0.8}
              />
              {/* Inner ring */}
              <circle
                cx={0}
                cy={0}
                r={47}
                fill="none"
                stroke={COLORS.green}
                strokeWidth={1.5}
                opacity={0.4}
              />
              {/* APPROVED text */}
              <text
                x={0}
                y={-8}
                textAnchor="middle"
                fill={COLORS.green}
                fontSize={16}
                fontWeight={700}
                letterSpacing="0.1em"
              >
                APPROVED
              </text>
              {/* Checkmark */}
              <path
                d="M -10 12 L -4 18 L 10 4"
                fill="none"
                stroke={COLORS.green}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* ── STAMP BURST RINGS ── */}
            {[0, 1].map((ri) => {
              const burstStart = STAMP_FRAME + 2 + ri * 4;
              const burstT = interpolate(frame, [burstStart, burstStart + 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              if (burstT <= 0) return null;
              return (
                <circle
                  key={ri}
                  cx={CARD2_W / 2}
                  cy={200}
                  r={55 + burstT * 80}
                  fill="none"
                  stroke={COLORS.green}
                  strokeWidth={2.5 * (1 - burstT)}
                  opacity={(1 - burstT) * 0.5}
                />
              );
            })}
          </Card>
        </g>

        {/* ═══════════════════════════════════════════ */}
        {/* ── CARD 3: TRACEABLE BACKLOG ── */}
        {/* ═══════════════════════════════════════════ */}
        <g
          transform={`translate(${CARD_CENTERS[2].x + card3MoveX},${CARD_CENTERS[2].y + card3MoveY}) scale(${card3Scale}) rotate(0.8) translate(${-CARD_CENTERS[2].x},${-CARD_CENTERS[2].y})`}
          opacity={card3Op}
        >
          <Card
            x={CARD3_X}
            y={CARD3_Y}
            width={CARD3_W}
            height={CARD3_H}
            title="TRACEABLE BACKLOG"
            variant="deliverable"
            glowIntensity={card3Glow}
          >
            {/* ── Abstract backlog rows — visual only, no readable text (P0) ── */}
            {[0, 1, 2, 3].map((i) => {
              const itemOp = fadeIn(frame, listDelay(i), 8);
              const iy = 40 + i * 42;
              const filled = i === 0 || i === 2;
              const barWidth = [220, 170, 260, 140][i];

              return (
                <g key={i} opacity={itemOp}>
                  {/* Status dot */}
                  <circle
                    cx={42}
                    cy={iy}
                    r={5}
                    fill={filled ? COLORS.green : "none"}
                    stroke={COLORS.green}
                    strokeWidth={filled ? 0 : 1.5}
                    opacity={filled ? 0.7 : 0.35}
                  />
                  {/* Abstract content bar */}
                  <rect
                    x={58}
                    y={iy - 3}
                    width={barWidth}
                    height={6}
                    rx={3}
                    fill={COLORS.green}
                    opacity={filled ? 0.2 : 0.1}
                  />
                </g>
              );
            })}

            {/* ── Progress bar ── */}
            <g>
              {/* Track */}
              <rect
                x={30}
                y={CARD3_H - 110}
                width={280}
                height={6}
                rx={3}
                fill={COLORS.green}
                opacity={0.08}
              />
              {/* Fill */}
              <rect
                x={30}
                y={CARD3_H - 110}
                width={280 * progressFill}
                height={6}
                rx={3}
                fill={COLORS.green}
                opacity={0.5}
              />
              {/* Label removed — progress bar is self-explanatory (P0) */}
            </g>
          </Card>
        </g>

        {/* ═══════════════════════════════════════════ */}
        {/* ── TRACEABILITY LINE (3-layer, Scene 1 pattern) ── */}
        {/* ═══════════════════════════════════════════ */}

        {/* Layer 1: atmospheric glow */}
        <line
          x1={TRACE_X1}
          y1={TRACE_Y}
          x2={TRACE_X2}
          y2={TRACE_Y}
          stroke={COLORS.green}
          strokeWidth={10}
          opacity={0.08 * traceProgress}
          strokeLinecap="round"
          strokeDasharray={TRACE_LEN}
          strokeDashoffset={TRACE_LEN * (1 - traceProgress)}
          filter="url(#s6m)"
        />
        {/* Layer 2: main stroke */}
        <line
          x1={TRACE_X1}
          y1={TRACE_Y}
          x2={TRACE_X2}
          y2={TRACE_Y}
          stroke={COLORS.green}
          strokeWidth={3}
          opacity={0.6 * traceProgress}
          strokeLinecap="round"
          strokeDasharray={TRACE_LEN}
          strokeDashoffset={TRACE_LEN * (1 - traceProgress)}
        />
        {/* Layer 3: bright core */}
        <line
          x1={TRACE_X1}
          y1={TRACE_Y}
          x2={TRACE_X2}
          y2={TRACE_Y}
          stroke={COLORS.white}
          strokeWidth={1}
          opacity={0.2 * traceProgress}
          strokeLinecap="round"
          strokeDasharray={TRACE_LEN}
          strokeDashoffset={TRACE_LEN * (1 - traceProgress)}
        />

        {/* ── GLOW CIRCLE NODE MARKERS ── */}
        {CARD_CENTERS.map((c, i) => {
          const nodeOp = fadeIn(frame, 103 + i * 8, 10);
          return (
            <g key={i} opacity={nodeOp}>
              <GlowCircle
                cx={c.x}
                cy={TRACE_Y}
                r={12}
                color={COLORS.green}
                pulseSpeed={0.06}
                pulseRange={[0.2, 0.5]}
                filled
                fillOpacity={0.3}
              />
            </g>
          );
        })}

        {/* ── PULSE PARTICLE WITH COMET TRAIL ── */}
        {tracePulseT > 0 && tracePulseT < 1 && (
          <g>
            {/* Trailing particles */}
            {[35, 60, 80].map((offset, i) => (
              <circle
                key={i}
                cx={tracePulseX - offset}
                cy={TRACE_Y}
                r={5 - i * 1.5}
                fill={COLORS.green}
                opacity={0.4 - i * 0.12}
              />
            ))}
            {/* Glow halo */}
            <circle
              cx={tracePulseX}
              cy={TRACE_Y}
              r={16}
              fill={COLORS.green}
              opacity={0.25}
              filter="url(#s6g)"
            />
            {/* Core */}
            <circle
              cx={tracePulseX}
              cy={TRACE_Y}
              r={7}
              fill={COLORS.green}
              opacity={0.9}
            />
          </g>
        )}

        {/* ── TRACEABILITY LABEL — short, cinematic (P0, P10) ── */}
        <text
          x={LAYOUT.centerX}
          y={TRACE_Y + 30 + traceTextSlide}
          textAnchor="middle"
          fill={COLORS.green}
          fontSize={20}
          fontWeight={600}
          opacity={traceTextOpacity * 0.7}
          letterSpacing="0.12em"
        >
          FULL TRACEABILITY
        </text>

        {/* ═══════════════════════════════════════════ */}
        {/* ── ENGINEERING HANDOFF ── */}
        {/* ═══════════════════════════════════════════ */}
        <g opacity={handoffOpacity}>
          {/* Atmospheric glow */}
          <ellipse
            cx={LAYOUT.centerX}
            cy={HANDOFF_ARROW_Y - 10}
            rx={350}
            ry={55}
            fill={COLORS.green}
            opacity={0.04 + 0.02 * Math.sin(frame * 0.04)}
            filter="url(#s6b)"
          />

          {/* Title */}
          <text
            x={LAYOUT.centerX}
            y={HANDOFF_TITLE_Y + handoffSlide}
            textAnchor="middle"
            fill={COLORS.white}
            fontSize={30}
            fontWeight={700}
            letterSpacing="0.04em"
          >
            Engineering Handoff
          </text>

          {/* Glow arrow behind */}
          <line
            x1={LAYOUT.centerX - 250}
            y1={HANDOFF_ARROW_Y}
            x2={LAYOUT.centerX + 250}
            y2={HANDOFF_ARROW_Y}
            stroke={COLORS.green}
            strokeWidth={12}
            opacity={0.15 * handoffArrowProgress}
            strokeLinecap="round"
            strokeDasharray={500}
            strokeDashoffset={500 * (1 - handoffArrowProgress)}
            filter="url(#s6m)"
          />

          {/* Main arrow */}
          <FlowArrow
            x1={LAYOUT.centerX - 250}
            y1={HANDOFF_ARROW_Y}
            x2={LAYOUT.centerX + 250}
            y2={HANDOFF_ARROW_Y}
            progress={handoffArrowProgress}
            color={COLORS.green}
            opacity={0.8}
            width={4}
            arrowHead
            arrowSize={16}
          />

          {/* GlowCircle at arrow destination */}
          {handoffArrowProgress > 0.85 && (
            <GlowCircle
              cx={LAYOUT.centerX + 250}
              cy={HANDOFF_ARROW_Y}
              r={18}
              color={COLORS.green}
              pulseSpeed={0.07}
              pulseRange={[0.15, 0.4]}
              filled
              fillOpacity={0.2}
              opacity={interpolate(handoffArrowProgress, [0.85, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
          )}

          {/* Burst rings at arrow tip */}
          {[0, 1, 2].map((ri) => {
            const burstStart = 150 + ri * 4;
            const burstT = interpolate(frame, [burstStart, burstStart + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            if (burstT <= 0) return null;
            return (
              <circle
                key={ri}
                cx={LAYOUT.centerX + 250}
                cy={HANDOFF_ARROW_Y}
                r={18 + burstT * 70}
                fill="none"
                stroke={COLORS.green}
                strokeWidth={2 * (1 - burstT)}
                opacity={(1 - burstT) * 0.45}
              />
            );
          })}

          {/* Sub-label */}
          <text
            x={LAYOUT.centerX}
            y={HANDOFF_ARROW_Y + 45}
            textAnchor="middle"
            fill={COLORS.textMuted}
            fontSize={15}
            fontWeight={400}
            opacity={fadeIn(frame, 155, 15) * 0.6}
          >
            Ready for execution
          </text>
        </g>
        {/* ═══════════════════════════════════════════ */}
        {/* ── FOREGROUND DEPTH LAYER (Z-2) — vignette + edge accents ── */}
        {/* ═══════════════════════════════════════════ */}
        <rect
          x={0} y={0} width={1920} height={1080}
          fill="url(#s6-vignette)"
          opacity={0.5}
        />
        {/* Soft edge glow accents — subtle foreground blur shapes */}
        <ellipse
          cx={-40} cy={540} rx={120} ry={400}
          fill={COLORS.green} opacity={0.015} filter="url(#s6b)"
        />
        <ellipse
          cx={1960} cy={540} rx={120} ry={400}
          fill={COLORS.green} opacity={0.015} filter="url(#s6b)"
        />

        </g>{/* close camera wrap */}
      </svg>
    </AbsoluteFill>
  );
};
