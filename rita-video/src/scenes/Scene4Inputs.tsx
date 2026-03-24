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
import { RobotCharacter } from "../components/RobotCharacter";
import { FlowArrow } from "../components/FlowArrow";
import { GlowCircle } from "../components/GlowCircle";
import { fadeIn } from "../utils/AnimationUtils";

/**
 * Scene 4 — Structured Inputs Feed In (180 frames / 6s)
 *
 * Clear left-to-right narrative:
 *   Workshop (left) → Input Cards (center) → Rita Hub (right)
 *
 * Three zones with breathing room. Cards are properly spaced,
 * readable, and get absorbed into Rita with smooth animations.
 */

// ── LAYOUT CONSTANTS ──
const WORKSHOP_CENTER_X = 250;
const WORKSHOP_CENTER_Y = 460;

const CARDS_X = 700;
const CARD_W = 320;
const CARD_H = 150;
const CARD_GAP = 55;
// 3 cards (150px each) + 2 gaps (55px each) = 560px total
// Centered at y=540 → top = 540 - 280 = 260
const CARD_1_Y = 260;
const CARD_2_Y = CARD_1_Y + CARD_H + CARD_GAP; // 465
const CARD_3_Y = CARD_2_Y + CARD_H + CARD_GAP; // 670

const RITA_X = 1380;
const RITA_Y = 540;

// Card content bullets
const DOMAIN_ITEMS = ["Industry terminology", "Regulatory context", "Product catalogue"];
const PROCESS_ITEMS = ["Current-state mapping", "Pain points & gaps", "Target-state vision"];

export const Scene4Inputs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── TITLE ──
  const titleOpacity = fadeIn(frame, 0, 15);

  // ── WORKSHOP ENTRANCE ──
  const workshopScale = spring({
    fps,
    frame: frame - 5,
    config: SPRING_CONFIG.gentle,
    durationInFrames: 30,
  });
  const workshopOpacity = interpolate(workshopScale, [0, 1], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ── RITA ENTRANCE ──
  const ritaScale = spring({
    fps,
    frame: frame - 10,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });

  // ── DOMAIN CARD (slides from left) ──
  const domainEnterX = interpolate(frame, [20, 50], [-300, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const domainEnterOp = interpolate(frame, [20, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const domainAbsorb = interpolate(frame, [100, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const domainCX = CARDS_X + CARD_W / 2;
  const domainCY = CARD_1_Y + CARD_H / 2;
  const domainMoveX = domainAbsorb * (RITA_X - domainCX);
  const domainMoveY = domainAbsorb * (RITA_Y - domainCY);
  const domainScale = interpolate(domainAbsorb, [0, 1], [1, 0.15], {
    extrapolateRight: "clamp",
  });
  const domainOp = domainEnterOp * (1 - domainAbsorb);

  // ── PROCESS CARD (slides from left, staggered) ──
  const processEnterX = interpolate(frame, [35, 65], [-300, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const processEnterOp = interpolate(frame, [35, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const processAbsorb = interpolate(frame, [110, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const processCX = CARDS_X + CARD_W / 2;
  const processCY = CARD_2_Y + CARD_H / 2;
  const processMoveX = processAbsorb * (RITA_X - processCX);
  const processMoveY = processAbsorb * (RITA_Y - processCY);
  const processScale = interpolate(processAbsorb, [0, 1], [1, 0.15], {
    extrapolateRight: "clamp",
  });
  const processOp = processEnterOp * (1 - processAbsorb);

  // ── PROCESS MAP (drops from top) ──
  const mapEnterY = interpolate(frame, [50, 80], [-200, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const mapEnterOp = interpolate(frame, [50, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mapAbsorb = interpolate(frame, [120, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const mapCX = CARDS_X + CARD_W / 2;
  const mapCY = CARD_3_Y + CARD_H / 2;
  const mapMoveX = mapAbsorb * (RITA_X - mapCX);
  const mapMoveY = mapAbsorb * (RITA_Y - mapCY);
  const mapScale = interpolate(mapAbsorb, [0, 1], [1, 0.15], {
    extrapolateRight: "clamp",
  });
  const mapOp = mapEnterOp * (1 - mapAbsorb);

  // ── FLOW ARROWS ──
  // Workshop → Card area
  const workshopArrowProgress = interpolate(frame, [30, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const workshopArrowPulse = interpolate(frame, [40, 85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Card → Rita arrows (staggered draw-in, fade out during absorption)
  const cardArrowBase = 55;
  const domainArrowProgress = interpolate(frame, [cardArrowBase, cardArrowBase + 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const processArrowProgress = interpolate(frame, [cardArrowBase + 5, cardArrowBase + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const mapArrowProgress = interpolate(frame, [cardArrowBase + 10, cardArrowBase + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Ripples on absorption
  const ripples = [
    { start: 108 },
    { start: 121 },
    { start: 134 },
  ];

  // Bottom label
  const bottomLabelOpacity = fadeIn(frame, 140, 20);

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
          Structured Inputs Feed In
        </text>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── ZONE 1: WORKSHOP (left) ── */}
        {/* ═══════════════════════════════════════════════ */}
        <g
          transform={`translate(${WORKSHOP_CENTER_X}, ${WORKSHOP_CENTER_Y}) scale(${workshopScale}) translate(${-WORKSHOP_CENTER_X}, ${-WORKSHOP_CENTER_Y})`}
          opacity={workshopOpacity}
        >
          <Card
            x={100}
            y={300}
            width={300}
            height={320}
            title="AI-led Workshops"
            variant="knowledge"
            glowIntensity={0.15}
          >
            {/* Whiteboard */}
            <rect
              x={30} y={15} width={200} height={90} rx={6}
              fill={COLORS.purpleMuted} stroke={COLORS.purple}
              strokeWidth={0.6} opacity={0.4}
            />
            {/* Whiteboard lines */}
            <rect x={48} y={35} width={150} height={3} rx={1.5} fill={COLORS.purpleLight} opacity={0.3} />
            <rect x={48} y={48} width={120} height={3} rx={1.5} fill={COLORS.purpleLight} opacity={0.25} />
            <rect x={48} y={61} width={140} height={3} rx={1.5} fill={COLORS.purpleLight} opacity={0.25} />
            <rect x={48} y={74} width={100} height={3} rx={1.5} fill={COLORS.purpleLight} opacity={0.2} />

            {/* People silhouettes */}
            <circle cx={100} cy={145} r={14} fill={COLORS.purple} opacity={0.35} />
            <rect x={90} y={161} width={20} height={28} rx={6} fill={COLORS.purple} opacity={0.25} />
            <circle cx={170} cy={145} r={14} fill={COLORS.purple} opacity={0.35} />
            <rect x={160} y={161} width={20} height={28} rx={6} fill={COLORS.purple} opacity={0.25} />

            {/* Table */}
            <rect x={60} y={200} width={180} height={6} rx={3} fill={COLORS.purple} opacity={0.2} />

            {/* Caption inside card */}
            <text x={150} y={240} textAnchor="middle" fill={COLORS.textMuted} fontSize={12} fontWeight={500}>
              Structured, repeatable intake
            </text>
          </Card>

          {/* Caption below card */}
          <text
            x={250} y={650}
            textAnchor="middle"
            fill={COLORS.textMuted}
            fontSize={13}
            fontWeight={500}
          >
            Minimal SME time required
          </text>
        </g>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── FLOW: Workshop → Cards ── */}
        {/* ═══════════════════════════════════════════════ */}
        <FlowArrow
          x1={420} y1={460}
          x2={680} y2={540}
          progress={workshopArrowProgress}
          curved curveOffset={-30}
          color={COLORS.purple} opacity={0.4} width={2.5}
          pulseParticle pulseProgress={workshopArrowPulse}
        />

        {/* ═══════════════════════════════════════════════ */}
        {/* ── ZONE 2: INPUT CARDS (center) ── */}
        {/* ═══════════════════════════════════════════════ */}

        {/* Domain Card */}
        <g
          transform={`translate(${domainCX + domainEnterX + domainMoveX}, ${domainCY + domainMoveY}) scale(${domainScale}) translate(${-domainCX}, ${-domainCY})`}
          opacity={domainOp}
        >
          <Card
            x={CARDS_X} y={CARD_1_Y}
            width={CARD_W} height={CARD_H}
            title="Domain Card"
            variant="knowledge"
            glowIntensity={0.2}
          >
            {/* Bullet list content */}
            {DOMAIN_ITEMS.map((item, i) => (
              <g key={i}>
                <circle cx={24} cy={22 + i * 26} r={3} fill={COLORS.purple} opacity={0.5} />
                <text x={36} y={26 + i * 26} fill={COLORS.white} fontSize={12} fontWeight={400} opacity={0.85}>
                  {item}
                </text>
              </g>
            ))}
          </Card>
        </g>

        {/* Process Card */}
        <g
          transform={`translate(${processCX + processEnterX + processMoveX}, ${processCY + processMoveY}) scale(${processScale}) translate(${-processCX}, ${-processCY})`}
          opacity={processOp}
        >
          <Card
            x={CARDS_X} y={CARD_2_Y}
            width={CARD_W} height={CARD_H}
            title="Process Card"
            variant="knowledge"
            glowIntensity={0.2}
          >
            {PROCESS_ITEMS.map((item, i) => (
              <g key={i}>
                <circle cx={24} cy={22 + i * 26} r={3} fill={COLORS.purple} opacity={0.5} />
                <text x={36} y={26 + i * 26} fill={COLORS.white} fontSize={12} fontWeight={400} opacity={0.85}>
                  {item}
                </text>
              </g>
            ))}
          </Card>
        </g>

        {/* Process Map */}
        <g
          transform={`translate(${mapCX + mapMoveX}, ${mapCY + mapEnterY + mapMoveY}) scale(${mapScale}) translate(${-mapCX}, ${-mapCY})`}
          opacity={mapOp}
        >
          <Card
            x={CARDS_X} y={CARD_3_Y}
            width={CARD_W} height={CARD_H}
            title="Process Map"
            variant="knowledge"
            glowIntensity={0.2}
          >
            {/* Mini flowchart */}
            {["Intake", "Process", "Output"].map((step, si) => {
              const sx = 20 + si * 95;
              return (
                <g key={si}>
                  <rect
                    x={sx} y={18} width={72} height={34} rx={6}
                    fill={COLORS.purple} opacity={0.12}
                    stroke={COLORS.purple} strokeWidth={0.7}
                  />
                  <text
                    x={sx + 36} y={39} textAnchor="middle"
                    fill={COLORS.white} fontSize={11} fontWeight={400} opacity={0.8}
                  >
                    {step}
                  </text>
                  {si < 2 && (
                    <line
                      x1={sx + 76} y1={35}
                      x2={sx + 91} y2={35}
                      stroke={COLORS.purple} strokeWidth={1} opacity={0.4}
                    />
                  )}
                </g>
              );
            })}
          </Card>
        </g>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── FLOW: Cards → Rita ── */}
        {/* ═══════════════════════════════════════════════ */}

        {/* Domain → Rita */}
        <FlowArrow
          x1={CARDS_X + CARD_W + 10} y1={CARD_1_Y + CARD_H / 2}
          x2={RITA_X - 110} y2={RITA_Y - 40}
          progress={domainArrowProgress}
          curved curveOffset={-35}
          color={COLORS.purple}
          opacity={0.35 * (1 - domainAbsorb)}
          width={2}
          pulseParticle
          pulseProgress={Math.max(0, domainArrowProgress - 0.3)}
        />

        {/* Process → Rita (straight, strongest) */}
        <FlowArrow
          x1={CARDS_X + CARD_W + 10} y1={CARD_2_Y + CARD_H / 2}
          x2={RITA_X - 110} y2={RITA_Y}
          progress={processArrowProgress}
          color={COLORS.purple}
          opacity={0.4 * (1 - processAbsorb)}
          width={2.5}
          pulseParticle
          pulseProgress={Math.max(0, processArrowProgress - 0.3)}
        />

        {/* Map → Rita */}
        <FlowArrow
          x1={CARDS_X + CARD_W + 10} y1={CARD_3_Y + CARD_H / 2}
          x2={RITA_X - 110} y2={RITA_Y + 40}
          progress={mapArrowProgress}
          curved curveOffset={35}
          color={COLORS.purple}
          opacity={0.35 * (1 - mapAbsorb)}
          width={2}
          pulseParticle
          pulseProgress={Math.max(0, mapArrowProgress - 0.3)}
        />

        {/* ═══════════════════════════════════════════════ */}
        {/* ── ZONE 3: RITA HUB (right) ── */}
        {/* ═══════════════════════════════════════════════ */}
        <g transform={`translate(${RITA_X}, ${RITA_Y}) scale(${ritaScale}) translate(${-RITA_X}, ${-RITA_Y})`}>
          <GlowCircle
            cx={RITA_X} cy={RITA_Y} r={100}
            color={COLORS.purple}
            pulseRange={[0.08, 0.2]}
            strokeWidth={2}
          />
          <RobotCharacter
            x={RITA_X} y={RITA_Y}
            variant="rita" size={2.2}
            breathe={frame > 30}
          />
        </g>

        {/* ── ABSORPTION RIPPLES ── */}
        {ripples.map((ripple, ri) => {
          const rProgress = interpolate(
            frame,
            [ripple.start, ripple.start + 20],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          if (rProgress <= 0) return null;
          return (
            <circle
              key={ri}
              cx={RITA_X} cy={RITA_Y}
              r={100 + rProgress * 80}
              fill="none" stroke={COLORS.purple} strokeWidth={2}
              opacity={(1 - rProgress) * 0.4}
            />
          );
        })}

        {/* ── BOTTOM LABEL ── */}
        <text
          x={LAYOUT.centerX}
          y={1020}
          textAnchor="middle"
          fill={COLORS.textMuted}
          fontSize={TYPE.body.size}
          opacity={bottomLabelOpacity * 0.65}
        >
          Workshop outputs feed directly into Rita&apos;s processing pipeline
        </text>
      </svg>
    </AbsoluteFill>
  );
};
