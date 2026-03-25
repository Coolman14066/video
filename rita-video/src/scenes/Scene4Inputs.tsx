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
import { CharacterPortrait, CHARACTER_CROPS } from "../components/CharacterPortrait";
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

// ── LAYOUT — symmetric margins, vertically centered ──
// Horizontal: 150px margin on each side (workshop left = Rita right from edge)
const H_MARGIN = 150;
const CONTENT_TOP = 200;   // below title
const CONTENT_BOT = 1000;  // above bottom edge
const CONTENT_CY = (CONTENT_TOP + CONTENT_BOT) / 2; // 600

// Workshop (left zone)
const WORKSHOP_X = H_MARGIN;       // left edge at 150
const WORKSHOP_W = 220;
const WORKSHOP_H = 180;
const WORKSHOP_CENTER_X = WORKSHOP_X + WORKSHOP_W / 2;  // 260
const WORKSHOP_CENTER_Y = CONTENT_CY;                   // 600

// Rita (right zone) — portrait radius 110
const RITA_R_SIZE = 110;
const RITA_X = 1920 - H_MARGIN - RITA_R_SIZE;  // 1660
const RITA_Y = CONTENT_CY;                      // 600

// Input cards (centered between workshop right edge and Rita left edge)
// Workshop right = 150+220 = 370, Rita left = 1660-110 = 1550
// Center of gap = (370+1550)/2 = 960
const CARD_W = 380;
const CARD_H = 140;
const CARD_GAP = 25;
const CARDS_CENTER_X = (WORKSHOP_X + WORKSHOP_W + RITA_X - RITA_R_SIZE) / 2; // 960
const CARDS_X = CARDS_CENTER_X - CARD_W / 2;  // 770
const TOTAL_CARDS_H = 3 * CARD_H + 2 * CARD_GAP; // 470
const CARD_1_Y = CONTENT_CY - TOTAL_CARDS_H / 2;  // 365
const CARD_2_Y = CARD_1_Y + CARD_H + CARD_GAP;    // 530
const CARD_3_Y = CARD_2_Y + CARD_H + CARD_GAP;    // 695

// Card content replaced with visual icons (P0: remove bullet-point text)

export const Scene4Inputs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── TITLE (top-anchored, persists through scene, fades out at end) ──
  const titleEnter = spring({
    fps,
    frame: frame - 5,
    config: SPRING_CONFIG.gentle,
    durationInFrames: 25,
  });
  const titleFade = interpolate(frame, [155, 180], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const titleOpacity = titleEnter * titleFade;
  // Subtle slide-up on entrance
  const titleY = interpolate(titleEnter, [0, 1], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Cinematic letter-spacing tighten
  const titleLetterSpacing = interpolate(frame, [5, 30], [0.15, -0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Accent line draw-in
  const titleAccentLineWidth = interpolate(frame, [20, 45], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── CAMERA PUSH-IN (P1: 1.5% slow zoom for cinematic feel) ──
  const cameraScale = interpolate(frame, [0, 180], [1, 1.015], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── CONTENT TIMING (P3: title gets solo 1.5s beat, then content enters) ──
  const CONTENT_START = 60; // Content enters after title fades

  // ── WORKSHOP ENTRANCE ──
  const workshopScale = spring({
    fps,
    frame: frame - CONTENT_START,
    config: SPRING_CONFIG.gentle,
    durationInFrames: 30,
  });
  const workshopOpacity = interpolate(workshopScale, [0, 1], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ── RITA ENTRANCE ──
  const ritaScale = spring({
    fps,
    frame: frame - (CONTENT_START + 5),
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });

  // ── DOMAIN CARD (slides from left) ──
  const domainEnterX = interpolate(frame, [CONTENT_START + 15, CONTENT_START + 40], [-300, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const domainEnterOp = interpolate(frame, [CONTENT_START + 15, CONTENT_START + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const domainAbsorb = interpolate(frame, [138, 162], [0, 1], {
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
  const processEnterX = interpolate(frame, [CONTENT_START + 25, CONTENT_START + 50], [-300, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const processEnterOp = interpolate(frame, [CONTENT_START + 25, CONTENT_START + 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const processAbsorb = interpolate(frame, [146, 168], [0, 1], {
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

  // ── PROCESS MAP (slides from left, staggered) ──
  const mapEnterX = interpolate(frame, [CONTENT_START + 35, CONTENT_START + 60], [-300, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const mapEnterOp = interpolate(frame, [CONTENT_START + 35, CONTENT_START + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mapAbsorb = interpolate(frame, [154, 175], [0, 1], {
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
  const workshopArrowProgress = interpolate(frame, [CONTENT_START + 20, CONTENT_START + 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const workshopArrowPulse = interpolate(frame, [CONTENT_START + 28, CONTENT_START + 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Card → Rita arrows (staggered draw-in, fade out during absorption)
  const cardArrowBase = CONTENT_START + 45;
  const domainArrowProgress = interpolate(frame, [cardArrowBase, cardArrowBase + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const processArrowProgress = interpolate(frame, [cardArrowBase + 5, cardArrowBase + 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const mapArrowProgress = interpolate(frame, [cardArrowBase + 10, cardArrowBase + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Ripples on absorption
  const ripples = [
    { start: 143 },
    { start: 153 },
    { start: 163 },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Camera push-in: scale from center of frame */}
        <g transform={`translate(${LAYOUT.centerX}, ${LAYOUT.centerY}) scale(${cameraScale}) translate(${-LAYOUT.centerX}, ${-LAYOUT.centerY})`}>

        {/* ── TITLE (single line, padded from top) ── */}
        <text
          x={LAYOUT.centerX}
          y={120}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={80}
          fontWeight={700}
          opacity={titleOpacity}
          letterSpacing={`${titleLetterSpacing}em`}
          transform={`translate(0, ${titleY})`}
        >
          Feed In Structured Inputs
        </text>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── ZONE 1: WORKSHOP (left) ── */}
        {/* ═══════════════════════════════════════════════ */}
        <g
          transform={`translate(${WORKSHOP_CENTER_X}, ${WORKSHOP_CENTER_Y}) scale(${workshopScale}) translate(${-WORKSHOP_CENTER_X}, ${-WORKSHOP_CENTER_Y})`}
          opacity={workshopOpacity}
        >
          <Card
            x={WORKSHOP_X}
            y={CONTENT_CY - WORKSHOP_H / 2}
            width={WORKSHOP_W}
            height={WORKSHOP_H}
            title="Workshops"
            variant="knowledge"
            glowIntensity={0}
          >
            {/* Whiteboard icon — centered in card body */}
            <g transform={`translate(${WORKSHOP_W / 2}, 47)`}>
              <rect x={-50} y={-25} width={100} height={40} rx={4}
                fill={COLORS.purpleMuted} stroke={COLORS.purple}
                strokeWidth={0.6} opacity={0.3}
              />
              <rect x={-35} y={-15} width={60} height={2} rx={1} fill={COLORS.purpleLight} opacity={0.25} />
              <rect x={-35} y={-7} width={45} height={2} rx={1} fill={COLORS.purpleLight} opacity={0.2} />
              <rect x={-35} y={1} width={52} height={2} rx={1} fill={COLORS.purpleLight} opacity={0.15} />
              {/* Two people */}
              <circle cx={-20} cy={35} r={8} fill={COLORS.purple} opacity={0.25} />
              <rect x={-25} y={44} width={10} height={14} rx={3} fill={COLORS.purple} opacity={0.18} />
              <circle cx={20} cy={35} r={8} fill={COLORS.purple} opacity={0.25} />
              <rect x={15} y={44} width={10} height={14} rx={3} fill={COLORS.purple} opacity={0.18} />
            </g>
          </Card>

          {/* Caption removed (P0: show don't tell) */}
        </g>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── FLOW: Workshop → Cards ── */}
        {/* ═══════════════════════════════════════════════ */}
        <FlowArrow
          x1={WORKSHOP_X + WORKSHOP_W + 10} y1={CONTENT_CY}
          x2={CARDS_X - 20} y2={CONTENT_CY}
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
            title="Domain Knowledge"
            variant="knowledge"
            glowIntensity={0}
          >
            {/* Book/knowledge icon — centered in card body */}
            <g transform={`translate(${CARD_W / 2}, 47)`} opacity={0.55}>
              <rect x={-18} y={-14} width={15} height={22} rx={2} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <rect x={-12} y={-14} width={15} height={22} rx={2} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <line x1={-4} y1={-14} x2={-4} y2={8} stroke={COLORS.purpleLight} strokeWidth={1} opacity={0.6} />
            </g>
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
            title="Process Intelligence"
            variant="knowledge"
            glowIntensity={0}
          >
            {/* Gear/flow icon — centered in card body */}
            <g transform={`translate(${CARD_W / 2}, 47)`} opacity={0.55}>
              <circle cx={0} cy={0} r={14} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} strokeDasharray="4 3" />
              <circle cx={0} cy={0} r={5} fill={COLORS.purpleLight} opacity={0.3} />
              <line x1={-20} y1={0} x2={-14} y2={0} stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <line x1={14} y1={0} x2={20} y2={0} stroke={COLORS.purpleLight} strokeWidth={1.5} />
            </g>
          </Card>
        </g>

        {/* Process Map */}
        <g
          transform={`translate(${mapCX + mapEnterX + mapMoveX}, ${mapCY + mapMoveY}) scale(${mapScale}) translate(${-mapCX}, ${-mapCY})`}
          opacity={mapOp}
        >
          <Card
            x={CARDS_X} y={CARD_3_Y}
            width={CARD_W} height={CARD_H}
            title="Process Map"
            variant="knowledge"
            glowIntensity={0}
          >
            {/* Network/map icon — centered in card body */}
            <g transform={`translate(${CARD_W / 2}, 47)`} opacity={0.55}>
              <circle cx={-18} cy={0} r={6} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <circle cx={0} cy={-12} r={6} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <circle cx={18} cy={0} r={6} fill="none" stroke={COLORS.purpleLight} strokeWidth={1.5} />
              <line x1={-12} y1={-3} x2={-5} y2={-8} stroke={COLORS.purpleLight} strokeWidth={1} opacity={0.6} />
              <line x1={5} y1={-8} x2={12} y2={-3} stroke={COLORS.purpleLight} strokeWidth={1} opacity={0.6} />
              <line x1={-12} y1={0} x2={12} y2={0} stroke={COLORS.purpleLight} strokeWidth={1} opacity={0.4} />
            </g>
          </Card>
        </g>

        {/* ═══════════════════════════════════════════════ */}
        {/* ── FLOW: Cards → Rita ── */}
        {/* ═══════════════════════════════════════════════ */}

        {/* Domain → Rita */}
        <FlowArrow
          x1={CARDS_X + CARD_W + 10} y1={CARD_1_Y + CARD_H / 2}
          x2={RITA_X - RITA_R_SIZE - 30} y2={RITA_Y - 50}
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
          x2={RITA_X - RITA_R_SIZE - 30} y2={RITA_Y}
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
          x2={RITA_X - RITA_R_SIZE - 30} y2={RITA_Y + 50}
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
          {/* Hero glow — Level 2 (P2, P8) */}
          <GlowCircle
            cx={RITA_X} cy={RITA_Y} r={140}
            color={COLORS.purple}
            pulseRange={[0.15, 0.3]}
            strokeWidth={2.5}
          />
          <CharacterPortrait
            x={RITA_X} y={RITA_Y}
            radius={RITA_R_SIZE}
            id="s4-rita-hub"
            accentColor={COLORS.purple}
            ringWidth={3}
            ringOpacity={0.9}
            glowRadius={120}
            glowOpacity={0.08}
            label="RITA"
            {...CHARACTER_CROPS.rita}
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

        {/* Bottom label removed (P0: show don't tell — the visual flow IS the message) */}
        </g>{/* End camera push-in */}
      </svg>
    </AbsoluteFill>
  );
};
