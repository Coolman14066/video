import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, TYPE } from "../styles";
import { Card } from "../components/Card";
import { GlowCircle } from "../components/GlowCircle";
import { staggeredSpring, fadeIn, slideIn } from "../utils/AnimationUtils";

/**
 * Scene 1 — The Foundation (150 frames / 5s)
 * "Purpose-built on Accenture IP"
 *
 * Four large knowledge pillar cards. Thick glowing convergence lines
 * pulse down to RITA CORE. Burst rings on completion.
 */

const PILLARS = [
  { title: "HPB Process Hierarchy", lines: ["Process taxonomy", "Level mapping", "Capability index"] },
  { title: "Requirements Libraries", lines: ["Regulatory standards", "Compliance rules", "Control templates"] },
  { title: "ART Framework", lines: ["Agile release trains", "PI planning models", "Delivery cadence"] },
  { title: "Core Banking Reference", lines: ["Product catalogue", "Service blueprints", "Integration specs"] },
];

// Cards bigger, pushed down slightly so they sit in upper-middle of screen
const CARD_W = 380;
const CARD_H = 260;
const CARD_GAP = 25;
const TOTAL_W = PILLARS.length * CARD_W + (PILLARS.length - 1) * CARD_GAP;
const CARDS_START_X = LAYOUT.centerX - TOTAL_W / 2;
const CARDS_Y = 180;

const CORE_CX = LAYOUT.centerX;
const CORE_CY = 810;
const CORE_R = 65;

export const Scene1Foundation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Title
  const titleOpacity = fadeIn(frame, 0, 15);

  // Core entrance
  const coreScale = spring({
    fps,
    frame: frame - 62,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });

  // Core pulse
  const corePulse = 0.45 + 0.35 * Math.sin(frame * 0.07);

  // "System charged" text
  const readyOpacity = fadeIn(frame, 105, 20);
  const readyY = slideIn(frame, 105, 8, 20);

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">

        {/* ── TITLE ── */}
        <text
          x={LAYOUT.centerX}
          y={75}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={38}
          fontWeight={700}
          opacity={titleOpacity}
          letterSpacing="0.02em"
        >
          Purpose-Built on Accenture IP
        </text>

        {/* ── FOUR PILLAR CARDS ── */}
        {PILLARS.map((pillar, i) => {
          const cardX = CARDS_START_X + i * (CARD_W + CARD_GAP);
          const s = staggeredSpring(frame, fps, i, SPRING_CONFIG.gentle, 8);

          const cardOpacity = interpolate(s, [0, 1], [0, 1], { extrapolateRight: "clamp" });
          const cardTransY = interpolate(s, [0, 1], [30, 0], { extrapolateRight: "clamp" });
          const cardScale = interpolate(s, [0, 1], [0.88, 1], { extrapolateRight: "clamp" });

          const cardCenterX = cardX + CARD_W / 2;

          return (
            <g
              key={i}
              transform={`translate(${cardCenterX}, ${CARDS_Y + CARD_H / 2}) scale(${cardScale}) translate(${-cardCenterX}, ${-(CARDS_Y + CARD_H / 2)})`}
              opacity={cardOpacity}
            >
              <g transform={`translate(0, ${cardTransY})`}>
                <Card
                  x={cardX}
                  y={CARDS_Y}
                  width={CARD_W}
                  height={CARD_H}
                  title={pillar.title}
                  variant="knowledge"
                  glowIntensity={0.15 + 0.1 * Math.sin(frame * 0.05 + i)}
                >
                  {/* Content lines — centered in card, white text, bigger */}
                  {pillar.lines.map((line, li) => (
                    <g key={li}>
                      {/* Bullet dot */}
                      <circle
                        cx={CARD_W / 2 - 100}
                        cy={40 + li * 42}
                        r={4}
                        fill={COLORS.purple}
                        opacity={0.6}
                      />
                      {/* Line text — white, readable */}
                      <text
                        x={CARD_W / 2 - 85}
                        y={45 + li * 42}
                        fill={COLORS.white}
                        fontSize={16}
                        fontWeight={400}
                        opacity={0.85}
                      >
                        {line}
                      </text>
                    </g>
                  ))}
                </Card>
              </g>
            </g>
          );
        })}

        {/* ── CONVERGENCE LINES (thick, glowing, pulsing) ── */}
        {PILLARS.map((_, i) => {
          const cardCenterX = CARDS_START_X + i * (CARD_W + CARD_GAP) + CARD_W / 2;
          const cardBottomY = CARDS_Y + CARD_H + 8;
          const arrowDelay = 46 + i * 6;

          const progress = interpolate(frame, [arrowDelay, arrowDelay + 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.cubic),
          });

          // Pulse brightness on the line
          const linePulse = frame > arrowDelay + 22
            ? 0.5 + 0.2 * Math.sin(frame * 0.1 + i)
            : 0.5;

          // Control point for curve
          const mx = (cardCenterX + CORE_CX) / 2;
          const my = (cardBottomY + CORE_CY - CORE_R) / 2;
          const offset = (i - 1.5) * 25;
          const cpx = mx + offset;
          const cpy = my;

          const pathD = `M ${cardCenterX} ${cardBottomY} Q ${cpx} ${cpy} ${CORE_CX} ${CORE_CY - CORE_R - 10}`;

          // Approximate path length
          const dx = CORE_CX - cardCenterX;
          const dy = (CORE_CY - CORE_R - 10) - cardBottomY;
          const pathLen = Math.sqrt(dx * dx + dy * dy) * 1.2;

          // Pulse particle
          const particleT = interpolate(frame, [arrowDelay + 8, arrowDelay + 32], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          // Particle position on bezier
          const pt = particleT > 0 && particleT < 1 ? getQuadPoint(
            cardCenterX, cardBottomY, cpx, cpy, CORE_CX, CORE_CY - CORE_R - 10, particleT
          ) : null;

          return (
            <g key={i}>
              {/* Main line — thick, visible */}
              <path
                d={pathD}
                fill="none"
                stroke={COLORS.purple}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={progress * linePulse}
                strokeDasharray={pathLen}
                strokeDashoffset={pathLen * (1 - progress)}
              />

              {/* Glow line behind (wider, dimmer) */}
              <path
                d={pathD}
                fill="none"
                stroke={COLORS.purple}
                strokeWidth={8}
                strokeLinecap="round"
                opacity={progress * linePulse * 0.15}
                strokeDasharray={pathLen}
                strokeDashoffset={pathLen * (1 - progress)}
              />

              {/* Traveling pulse particle */}
              {pt && particleT > 0.02 && particleT < 0.98 && (
                <>
                  <circle cx={pt.x} cy={pt.y} r={6} fill={COLORS.purple} opacity={0.9} />
                  <circle cx={pt.x} cy={pt.y} r={14} fill={COLORS.purple} opacity={0.2} />
                </>
              )}
            </g>
          );
        })}

        {/* ── CENTRAL PLATFORM CORE ── */}
        <g
          transform={`translate(${CORE_CX}, ${CORE_CY}) scale(${coreScale}) translate(${-CORE_CX}, ${-CORE_CY})`}
        >
          {/* Ground shadow */}
          <ellipse cx={CORE_CX} cy={CORE_CY + CORE_R + 28} rx={150} ry={18} fill={COLORS.purple} opacity={0.12} />

          <GlowCircle
            cx={CORE_CX}
            cy={CORE_CY}
            r={CORE_R + 20}
            color={COLORS.purple}
            pulseRange={[0.1, 0.25]}
            strokeWidth={1.5}
          />

          <circle
            cx={CORE_CX}
            cy={CORE_CY}
            r={CORE_R}
            fill={COLORS.purpleDarker}
            stroke={COLORS.purple}
            strokeWidth={3}
          />

          <circle
            cx={CORE_CX}
            cy={CORE_CY}
            r={CORE_R * 0.55}
            fill={COLORS.purple}
            opacity={corePulse}
          />

          <text
            x={CORE_CX}
            y={CORE_CY + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fill={COLORS.white}
            fontSize={14}
            fontWeight={700}
            letterSpacing="0.12em"
            opacity={0.9}
          >
            RITA CORE
          </text>
        </g>

        {/* ── BURST RINGS ── */}
        {[0, 1, 2, 3].map((ri) => {
          const burstStart = 90 + ri * 4;
          const burstProgress = interpolate(frame, [burstStart, burstStart + 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (burstProgress <= 0) return null;
          return (
            <circle
              key={ri}
              cx={CORE_CX}
              cy={CORE_CY}
              r={CORE_R + burstProgress * 120}
              fill="none"
              stroke={COLORS.purple}
              strokeWidth={2}
              opacity={(1 - burstProgress) * 0.5}
            />
          );
        })}

        {/* ── "SYSTEM CHARGED — READY" ── */}
        <text
          x={CORE_CX}
          y={CORE_CY + CORE_R + 65 + readyY}
          textAnchor="middle"
          fill={COLORS.purple}
          fontSize={TYPE.h3.size + 2}
          fontWeight={TYPE.h3.weight}
          opacity={readyOpacity}
          letterSpacing="0.04em"
        >
          System charged — ready
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Quadratic bezier point at t */
function getQuadPoint(
  x1: number, y1: number,
  cx: number, cy: number,
  x2: number, y2: number,
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
    y: mt * mt * y1 + 2 * mt * t * cy + t * t * y2,
  };
}
