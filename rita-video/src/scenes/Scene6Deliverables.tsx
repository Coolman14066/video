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

// ── OUTPUT HUB (mirrors Scene 4's Rita Hub) ──
const HUB_X = 120;
const HUB_Y = 400;
const HUB_R = 60;

// ── CARD DIMENSIONS ──
const CARD1_W = 440;
const CARD1_H = 340;
const CARD2_W = 500;
const CARD2_H = 400; // Hero card — bigger
const CARD3_W = 440;
const CARD3_H = 340;

// ── CARD FINAL POSITIONS ──
const CARD1_X = 330;
const CARD1_Y = 115;
const CARD2_X = 830;
const CARD2_Y = 120;
const CARD3_X = 1370;
const CARD3_Y = 115;

// ── CARD CENTERS (for traceability nodes) ──
const CARD_CENTERS = [
  { x: CARD1_X + CARD1_W / 2, y: CARD1_Y + CARD1_H / 2 },
  { x: CARD2_X + CARD2_W / 2, y: CARD2_Y + CARD2_H / 2 },
  { x: CARD3_X + CARD3_W / 2, y: CARD3_Y + CARD3_H / 2 },
];

// ── TRACEABILITY & HANDOFF ──
const TRACE_Y = 580;
const TRACE_X1 = 200;
const TRACE_X2 = 1720;
const TRACE_LEN = TRACE_X2 - TRACE_X1;

const HANDOFF_TITLE_Y = 740;
const HANDOFF_ARROW_Y = 780;

// ── EMISSION TIMING ──
const EMIT_1_START = 15;
const EMIT_2_START = 40;
const EMIT_3_START = 65;
const EMIT_DURATION = 25;

export const Scene6Deliverables: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ═══════════════════════════════════════════
  // ── TITLE ──
  // ═══════════════════════════════════════════
  const titleOpacity = fadeIn(frame, 0, 15);
  const titleSlide = slideIn(frame, 0, 12, 15);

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
  const card1Glow = 0.15 + 0.1 * Math.sin(frame * 0.05);
  const card2Glow = 0.18 + 0.12 * Math.sin(frame * 0.05 + 1.2);
  const card3Glow = 0.15 + 0.1 * Math.sin(frame * 0.05 + 2.4);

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
        </defs>

        {/* ═══════════════════════════════════════════ */}
        {/* ── TITLE ── */}
        {/* ═══════════════════════════════════════════ */}
        <g opacity={titleOpacity} transform={`translate(0,${titleSlide})`}>
          <text
            x={LAYOUT.centerX}
            y={70}
            textAnchor="middle"
            fill={COLORS.white}
            fontSize={38}
            fontWeight={700}
            letterSpacing="0.02em"
          >
            What Comes Out
          </text>
          <line
            x1={LAYOUT.centerX - 80}
            y1={88}
            x2={LAYOUT.centerX + 80}
            y2={88}
            stroke={COLORS.green}
            strokeWidth={3}
            opacity={0.5}
            strokeLinecap="round"
          />
        </g>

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
                { label: "Intake", nx: 70, ny: 105 },
                { label: "Process", nx: CARD1_W / 2 - 15, ny: 105 },
                { label: "Output", nx: CARD1_W - 100, ny: 105 },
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
                        {/* Label */}
                        <text
                          x={n.nx}
                          y={n.ny + nodeR + 22}
                          textAnchor="middle"
                          fill={COLORS.textSecondary}
                          fontSize={13}
                          fontWeight={500}
                        >
                          {n.label}
                        </text>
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
            {/* ── Epic header ── */}
            <text
              x={30}
              y={28}
              fill={COLORS.green}
              fontSize={15}
              fontWeight={600}
            >
              Epic: User Onboarding
            </text>
            <line
              x1={30}
              y1={38}
              x2={230}
              y2={38}
              stroke={COLORS.green}
              strokeWidth={1}
              opacity={0.3}
            />

            {/* ── Status rows with dots ── */}
            {[
              { text: "Login flow", filled: true, done: false },
              { text: "KYC check", filled: false, done: false },
              { text: "Account setup", filled: true, done: true },
              { text: "Onboarding", filled: false, done: false },
            ].map((item, i) => {
              const itemOp = fadeIn(frame, listDelay(i), 8);
              const iy = 62 + i * 36;

              return (
                <g key={i} opacity={itemOp}>
                  {/* Status dot */}
                  {item.filled ? (
                    <circle
                      cx={42}
                      cy={iy}
                      r={5}
                      fill={COLORS.green}
                      opacity={item.done ? 0.9 : 0.6}
                    />
                  ) : (
                    <circle
                      cx={42}
                      cy={iy}
                      r={5}
                      fill="none"
                      stroke={COLORS.green}
                      strokeWidth={1.5}
                      opacity={0.4}
                    />
                  )}
                  {/* Item text */}
                  <text
                    x={58}
                    y={iy + 5}
                    fill={item.done ? COLORS.white : COLORS.textSecondary}
                    fontSize={14}
                    fontWeight={item.done ? 500 : 400}
                  >
                    {item.text}
                  </text>
                  {/* Done checkmark */}
                  {item.done && (
                    <path
                      d={`M ${58 + item.text.length * 7.5 + 10} ${iy - 3} L ${58 + item.text.length * 7.5 + 14} ${iy + 1} L ${58 + item.text.length * 7.5 + 22} ${iy - 7}`}
                      fill="none"
                      stroke={COLORS.green}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.7}
                    />
                  )}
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
              {/* Label */}
              <text
                x={310}
                y={CARD3_H - 104}
                textAnchor="end"
                fill={COLORS.textDim}
                fontSize={11}
                fontWeight={500}
              >
                {`${Math.round(progressFill / 0.75 * 75)}% traced`}
              </text>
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

        {/* ── TRACEABILITY TEXT ── */}
        <text
          x={LAYOUT.centerX}
          y={TRACE_Y + 45 + traceTextSlide}
          textAnchor="middle"
          fill={COLORS.green}
          fontSize={17}
          fontWeight={600}
          opacity={traceTextOpacity * 0.85}
          letterSpacing="0.03em"
        >
          Every requirement traces from governance sign-off to backlog ticket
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
      </svg>
    </AbsoluteFill>
  );
};
