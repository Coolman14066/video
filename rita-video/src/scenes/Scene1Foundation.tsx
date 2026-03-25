import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, TYPE } from "../styles";
import { CharacterPortrait, CHARACTER_CROPS } from "../components/CharacterPortrait";
import { fadeIn, fadeOut, slideIn } from "../utils/AnimationUtils";

/**
 * Scene 1 — The Foundation (150 frames / 5s)
 * "Built on 20+ Years of Accenture IP"
 *
 * 4 knowledge cards on the LEFT slide in, then one by one shrink and
 * fly into Rita's portrait on the RIGHT — showing she absorbs decades
 * of expertise. Smooth, cinematic, with spring physics.
 *
 * Choreography:
 *   Beat 1 (0-30f):   Title appears alone
 *   Beat 2 (15-55f):  Cards slide in from left, staggered
 *   Beat 3 (30-50f):  Rita springs in on right
 *   Beat 4 (55-120f): Cards shrink and fly into Rita, one by one
 *   Beat 5 (110-150f): Rita glows, "SYSTEM CHARGED"
 */

const CARDS = [
  { label: "PROCESS HIERARCHY", icon: "layers" },
  { label: "REQUIREMENTS", icon: "doc" },
  { label: "ART FRAMEWORK", icon: "grid" },
  { label: "CORE BANKING", icon: "bank" },
];

// ── LAYOUT ──
const CARD_X = 180;           // cards left edge
const CARD_W = 360;
const CARD_H = 80;
const CARD_GAP = 24;
const CARD_START_Y = 280;     // first card top

const RITA_X = 1380;
const RITA_Y = 500;
const RITA_R = 130;

export const Scene1Foundation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── CAMERA PUSH-IN ──
  const cameraScale = interpolate(frame, [0, 149], [1.0, 1.015], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── TITLE ──
  const titleIn = fadeIn(frame, 5, 20);
  const titleOut = fadeOut(frame, 125, 25);
  const titleOpacity = Math.min(titleIn, titleOut);
  const titleY = interpolate(frame, [5, 25], [140, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleLetterSpacing = interpolate(frame, [5, 30], [0.12, -0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const accentLineWidth = interpolate(frame, [20, 45], [0, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── RITA ENTRANCE ──
  const ritaSpring = spring({
    fps,
    frame: frame - 30,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });
  const ritaScale = interpolate(ritaSpring, [0, 1], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ritaOpacity = interpolate(ritaSpring, [0, 0.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rita glow intensifies as cards absorb into her
  const absorbGlow = interpolate(frame, [55, 130], [0.05, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ritaBreathing = 1 + Math.sin(frame * 0.05) * 0.015;

  // ── READY TEXT ──
  const readyOpacity = fadeIn(frame, 115, 20);
  const readyY = slideIn(frame, 115, 8, 20);

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          {/* Background glow behind Rita */}
          <radialGradient id="s1-rita-glow" cx="72%" cy="46%" r="35%">
            <stop offset="0%" stopColor={COLORS.purple} stopOpacity={0.1} />
            <stop offset="60%" stopColor={COLORS.purple} stopOpacity={0.03} />
            <stop offset="100%" stopColor={COLORS.purple} stopOpacity={0} />
          </radialGradient>
          {/* Vignette */}
          <radialGradient id="s1-vignette" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity={0} />
            <stop offset="85%" stopColor={COLORS.bg} stopOpacity={0} />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0.5} />
          </radialGradient>
        </defs>

        {/* Background glow centered on Rita */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s1-rita-glow)" />

        {/* Camera push-in */}
        <g transform={`translate(${LAYOUT.centerX}, ${LAYOUT.centerY}) scale(${cameraScale}) translate(${-LAYOUT.centerX}, ${-LAYOUT.centerY})`}>

          {/* ── TITLE ── */}
          <text
            x={LAYOUT.centerX}
            y={titleY}
            textAnchor="middle"
            fill={COLORS.white}
            fontSize={80}
            fontWeight={700}
            opacity={titleOpacity}
            letterSpacing={`${titleLetterSpacing}em`}
          >
            Built on 20+ Years of Accenture IP
          </text>
          {accentLineWidth > 0 && (
            <line
              x1={LAYOUT.centerX - accentLineWidth}
              y1={titleY + 18}
              x2={LAYOUT.centerX + accentLineWidth}
              y2={titleY + 18}
              stroke={COLORS.purple}
              strokeWidth={1.5}
              opacity={titleOpacity * 0.4}
              strokeLinecap="round"
            />
          )}

          {/* ── FOUR KNOWLEDGE CARDS (left side) ── */}
          {CARDS.map((card, i) => {
            const cardCX = CARD_X + CARD_W / 2;
            const cardCY = CARD_START_Y + i * (CARD_H + CARD_GAP) + CARD_H / 2;

            // Card slides in from left with stagger
            const enterDelay = 18 + i * 8;
            const enterSpring = spring({
              fps,
              frame: frame - enterDelay,
              config: SPRING_CONFIG.gentle,
              durationInFrames: 25,
            });
            const enterX = interpolate(enterSpring, [0, 1], [-400, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const enterOp = interpolate(enterSpring, [0, 0.3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            // Card absorbs into Rita — shrinks and flies right
            const absorbStart = 60 + i * 15;
            const absorbProgress = interpolate(frame, [absorbStart, absorbStart + 20], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.in(Easing.cubic),
            });

            // Interpolate position from card to Rita
            const moveX = absorbProgress * (RITA_X - cardCX);
            const moveY = absorbProgress * (RITA_Y - cardCY);
            const absorbScale = interpolate(absorbProgress, [0, 1], [1, 0.08], {
              extrapolateRight: "clamp",
            });
            const absorbOp = 1 - absorbProgress;

            // Card is fully gone after absorption
            if (absorbProgress >= 1) return null;

            // Activation glow just before absorption starts
            const activationGlow = interpolate(
              frame,
              [absorbStart - 8, absorbStart, absorbStart + 5],
              [0, 0.4, 0.1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            // Small icon on the left side of the card
            const iconX = CARD_X + 35;
            const iconY = cardCY;

            return (
              <g
                key={i}
                opacity={enterOp * absorbOp}
                transform={`translate(${cardCX + enterX + moveX}, ${cardCY + moveY}) scale(${absorbScale}) translate(${-cardCX}, ${-cardCY})`}
              >
                {/* Card glow on activation */}
                {activationGlow > 0 && (
                  <rect
                    x={CARD_X - 6}
                    y={cardCY - CARD_H / 2 - 6}
                    width={CARD_W + 12}
                    height={CARD_H + 12}
                    rx={20}
                    fill={COLORS.purple}
                    opacity={activationGlow * 0.15}
                  />
                )}

                {/* Card background */}
                <rect
                  x={CARD_X}
                  y={cardCY - CARD_H / 2}
                  width={CARD_W}
                  height={CARD_H}
                  rx={14}
                  fill={COLORS.purpleDarker}
                  stroke={COLORS.purple}
                  strokeWidth={1.5}
                  strokeOpacity={0.5 + activationGlow}
                />

                {/* Inner subtle gradient bar */}
                <rect
                  x={CARD_X + 3}
                  y={cardCY - CARD_H / 2 + 3}
                  width={6}
                  height={CARD_H - 6}
                  rx={3}
                  fill={COLORS.purple}
                  opacity={0.35 + activationGlow}
                />

                {/* Small icon */}
                <g transform={`translate(${iconX}, ${iconY})`} opacity={0.5}>
                  {card.icon === "layers" && (
                    <>
                      <rect x={-8} y={-8} width={16} height={5} rx={1} fill={COLORS.purpleLight} opacity={0.6} />
                      <rect x={-8} y={-1} width={16} height={5} rx={1} fill={COLORS.purpleLight} opacity={0.4} />
                      <rect x={-8} y={6} width={16} height={5} rx={1} fill={COLORS.purpleLight} opacity={0.25} />
                    </>
                  )}
                  {card.icon === "doc" && (
                    <>
                      <rect x={-7} y={-10} width={14} height={20} rx={2} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.2} />
                      <line x1={-3} y1={-4} x2={5} y2={-4} stroke={COLORS.purpleLight} strokeWidth={1} />
                      <line x1={-3} y1={0} x2={3} y2={0} stroke={COLORS.purpleLight} strokeWidth={1} />
                      <line x1={-3} y1={4} x2={4} y2={4} stroke={COLORS.purpleLight} strokeWidth={1} />
                    </>
                  )}
                  {card.icon === "grid" && (
                    <>
                      <rect x={-9} y={-9} width={8} height={8} rx={1} fill={COLORS.purpleLight} opacity={0.5} />
                      <rect x={1} y={-9} width={8} height={8} rx={1} fill={COLORS.purpleLight} opacity={0.4} />
                      <rect x={-9} y={1} width={8} height={8} rx={1} fill={COLORS.purpleLight} opacity={0.3} />
                      <rect x={1} y={1} width={8} height={8} rx={1} fill={COLORS.purpleLight} opacity={0.5} />
                    </>
                  )}
                  {card.icon === "bank" && (
                    <>
                      <rect x={-10} y={3} width={20} height={3} rx={1} fill={COLORS.purpleLight} opacity={0.5} />
                      <line x1={-8} y1={-6} x2={0} y2={-10} stroke={COLORS.purpleLight} strokeWidth={1.2} />
                      <line x1={0} y1={-10} x2={8} y2={-6} stroke={COLORS.purpleLight} strokeWidth={1.2} />
                      <rect x={-7} y={-6} width={3} height={9} rx={1} fill={COLORS.purpleLight} opacity={0.4} />
                      <rect x={-1} y={-6} width={3} height={9} rx={1} fill={COLORS.purpleLight} opacity={0.4} />
                      <rect x={5} y={-6} width={3} height={9} rx={1} fill={COLORS.purpleLight} opacity={0.4} />
                    </>
                  )}
                </g>

                {/* Card label */}
                <text
                  x={CARD_X + 60}
                  y={cardCY + 1}
                  textAnchor="start"
                  dominantBaseline="central"
                  fill={COLORS.white}
                  fontSize={18}
                  fontWeight={600}
                  letterSpacing="0.06em"
                  opacity={0.9}
                >
                  {card.label}
                </text>
              </g>
            );
          })}

          {/* ── FLOW TRAIL — particle streams from cards to Rita ── */}
          {CARDS.map((_, i) => {
            const cardCY = CARD_START_Y + i * (CARD_H + CARD_GAP) + CARD_H / 2;
            const absorbStart = 60 + i * 15;

            // Trail particle appears during absorption
            const trailProgress = interpolate(frame, [absorbStart, absorbStart + 20], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.in(Easing.cubic),
            });

            if (trailProgress <= 0 || trailProgress >= 1) return null;

            // 3 trailing particles along the path
            return [0.6, 0.75, 0.9].map((offset, pi) => {
              const t = trailProgress * offset;
              if (t <= 0) return null;
              const px = CARD_X + CARD_W / 2 + t * (RITA_X - CARD_X - CARD_W / 2);
              const py = cardCY + t * (RITA_Y - cardCY);
              return (
                <circle
                  key={`trail-${i}-${pi}`}
                  cx={px}
                  cy={py}
                  r={3 - pi}
                  fill={COLORS.purpleLight}
                  opacity={0.6 - pi * 0.15}
                />
              );
            });
          })}

          {/* ── RITA PORTRAIT — HERO (right side) ── */}
          <g transform={`translate(${RITA_X}, ${RITA_Y}) scale(${ritaScale * ritaBreathing}) translate(${-RITA_X}, ${-RITA_Y})`}>
            {/* L2 hero glow — grows as cards absorb */}
            <circle
              cx={RITA_X} cy={RITA_Y} r={RITA_R + 50}
              fill={COLORS.purple}
              opacity={absorbGlow}
            />
            <circle
              cx={RITA_X} cy={RITA_Y} r={RITA_R + 30}
              fill={COLORS.purple}
              opacity={absorbGlow * 1.2}
            />

            <CharacterPortrait
              x={RITA_X}
              y={RITA_Y}
              radius={RITA_R}
              id="s1-rita"
              accentColor={COLORS.purple}
              ringWidth={3.5}
              ringOpacity={ritaOpacity * 0.9}
              glowRadius={RITA_R + 15}
              glowOpacity={absorbGlow * 0.5}
              opacity={ritaOpacity}
              label="RITA"
              {...CHARACTER_CROPS.rita}
            />
          </g>

          {/* ── ABSORPTION BURST RINGS ── */}
          {CARDS.map((_, i) => {
            const burstFrame = 60 + i * 15 + 18; // when card reaches Rita
            const burstProgress = interpolate(frame, [burstFrame, burstFrame + 15], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            if (burstProgress <= 0) return null;
            return (
              <circle
                key={`burst-${i}`}
                cx={RITA_X}
                cy={RITA_Y}
                r={RITA_R + burstProgress * 60}
                fill="none"
                stroke={COLORS.purple}
                strokeWidth={2}
                opacity={(1 - burstProgress) * 0.4}
              />
            );
          })}

          {/* ── SYSTEM CHARGED ── */}
          <text
            x={RITA_X}
            y={RITA_Y + RITA_R + 55 + readyY}
            textAnchor="middle"
            fill={COLORS.purple}
            fontSize={TYPE.h3.size}
            fontWeight={TYPE.h3.weight}
            opacity={readyOpacity * 0.7}
            letterSpacing="0.08em"
          >
            SYSTEM CHARGED
          </text>

          {/* ── THIN CONNECTING LINE — visual guide from card area to Rita ── */}
          {(() => {
            const lineProgress = interpolate(frame, [45, 65], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            if (lineProgress <= 0) return null;
            const startX = CARD_X + CARD_W + 30;
            const endX = RITA_X - RITA_R - 30;
            const drawnX = startX + (endX - startX) * lineProgress;
            const midY = RITA_Y;
            return (
              <g opacity={0.15}>
                <line
                  x1={startX} y1={midY}
                  x2={drawnX} y2={midY}
                  stroke={COLORS.purple}
                  strokeWidth={1}
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                />
                {/* Arrow tip */}
                {lineProgress > 0.9 && (
                  <polygon
                    points={`${drawnX},${midY} ${drawnX - 8},${midY - 5} ${drawnX - 8},${midY + 5}`}
                    fill={COLORS.purple}
                    opacity={0.4}
                  />
                )}
              </g>
            );
          })()}

        </g>{/* end camera */}

        {/* Vignette */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s1-vignette)" />
      </svg>
    </AbsoluteFill>
  );
};
