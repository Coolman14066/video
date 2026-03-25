import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import { random } from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, AGENT_COLORS } from "../styles";
import { CharacterPortrait, CHARACTER_CROPS } from "../components/CharacterPortrait";
import { fadeIn } from "../utils/AnimationUtils";

/**
 * Scene 3 — Precision Configured (180 frames / 6s)
 *
 * Emotion: Precision, calibration, snapping into place.
 *
 * Temporal choreography:
 *   Beat 1 (0–45f):  Title appears center-screen, bold 80px. Nothing else.
 *   Beat 2 (40–95f): Title fades. 3 agent portraits spring in center-out. Wave sweeps L→R.
 *   Beat 3 (80–150f): Calibration rings snap around each agent. Bars appear.
 *   Beat 4 (140–180f): Tagline + hold. Breathing. Bridge to Scene 4.
 *
 * Visual hierarchy: Center agent (Reinventor) at 1.5x scale = hero.
 * Flanking agents at 1.0x. Creates a visual arc.
 *
 * 3 agents: Translator (left) → Reinventor (center, hero) → Shield (right)
 */

interface AgentConfig {
  characterKey: keyof typeof CHARACTER_CROPS;
  accentColor: string;
  name: string;
}

const AGENTS: AgentConfig[] = [
  { characterKey: "translator", accentColor: AGENT_COLORS.translator, name: "THE TRANSLATOR" },
  { characterKey: "reinventor", accentColor: AGENT_COLORS.reinventor, name: "THE REINVENTOR" },
  { characterKey: "shield", accentColor: AGENT_COLORS.shield, name: "THE SHIELD" },
];

// Layout — agents centered horizontally
const AGENT_Y = 510;
const AGENT_SPACING = 400;
const FIRST_AGENT_X = LAYOUT.centerX - ((AGENTS.length - 1) * AGENT_SPACING) / 2;

// Portrait radius hierarchy: center agent is hero (Principle 2)
const AGENT_RADII = [65, 90, 65];

// Calibration indicator position (below portraits)
const CAL_TOP_OFFSET = 30; // below portrait bottom edge

export const Scene3Configured: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── TITLE: top-anchored, persists through scene, fades out at end ──
  const titleIn = fadeIn(frame, 5, 20);
  const titleOut = interpolate(frame, [155, 180], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const titleOpacity = Math.min(titleIn, titleOut);
  const titleSlideY = interpolate(frame, [5, 25], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Cinematic letter-spacing tighten
  const titleLetterSpacing = interpolate(frame, [5, 30], [0.15, -0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Accent line draw-in
  const titleAccentLineWidth = interpolate(frame, [20, 45], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── CONFIGURATION WAVE (Beat 2): sweeps L→R starting at frame 55 ──
  const waveX = interpolate(frame, [55, 125], [-300, 2200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── CAMERA PUSH-IN (Principle 5) ──
  const cameraScale = interpolate(frame, [0, 180], [1, 1.015], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── TAGLINE (Beat 4) ──
  const taglineOpacity = fadeIn(frame, 140, 18);
  const taglineSlideY = interpolate(frame, [140, 160], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Camera push-in: scale from center */}
        <g transform={`translate(${LAYOUT.centerX}, ${LAYOUT.centerY}) scale(${cameraScale}) translate(${-LAYOUT.centerX}, ${-LAYOUT.centerY})`}>

        {/* ── AMBIENT GLOW (depth layer: background) ── */}
        <defs>
          <radialGradient id="s3-ambient" cx="50%" cy="45%" r="35%">
            <stop offset="0%" stopColor={COLORS.purple} stopOpacity={0.06} />
            <stop offset="100%" stopColor={COLORS.purple} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="s3-wave-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS.gold} stopOpacity={0} />
            <stop offset="35%" stopColor={COLORS.gold} stopOpacity={0.08} />
            <stop offset="50%" stopColor={COLORS.white} stopOpacity={0.12} />
            <stop offset="65%" stopColor={COLORS.gold} stopOpacity={0.08} />
            <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Ambient background glow */}
        <ellipse
          cx={LAYOUT.centerX}
          cy={AGENT_Y - 20}
          rx={500}
          ry={300}
          fill="url(#s3-ambient)"
        />

        {/* ── TITLE (top-anchored, persists through scene) ── */}
        <text
          x={LAYOUT.centerX}
          y={120 + titleSlideY}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={80}
          fontWeight={700}
          opacity={titleOpacity}
          letterSpacing={`${titleLetterSpacing}em`}
        >
          Configured for Your Environment
        </text>

        {/* Gold accent line removed */}

        {/* ── CONFIGURATION WAVE ── */}
        {frame >= 55 && frame <= 135 && (
          <rect
            x={waveX - 250}
            y={200}
            width={500}
            height={500}
            fill="url(#s3-wave-grad)"
          />
        )}

        {/* ── HERO GLOW behind center agent — only after wave passes center (~f85) ── */}
        {frame > 85 && (() => {
          const heroGlowOp = interpolate(frame, [85, 105], [0, 0.12], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const heroBreath = 1 + Math.sin(frame * 0.03) * 0.08;
          return (
            <circle
              cx={LAYOUT.centerX}
              cy={AGENT_Y}
              r={140 * heroBreath}
              fill={COLORS.gold}
              opacity={heroGlowOp}
            />
          );
        })()}

        {/* ── THREE AGENTS (center-out entrance, portrait hierarchy) ── */}
        {AGENTS.map((agent, i) => {
          const agentX = FIRST_AGENT_X + i * AGENT_SPACING;
          const portraitR = AGENT_RADII[i];
          const crop = CHARACTER_CROPS[agent.characterKey];

          // Center-out stagger: center agent (i=1) first, then flanks
          const distFromCenter = Math.abs(i - 1);
          const entranceDelay = 40 + distFromCenter * 12;

          // Spring entrance
          const popIn = spring({
            frame: frame - entranceDelay,
            fps,
            config: SPRING_CONFIG.snappy,
            durationInFrames: 30,
          });
          const agentScale = interpolate(popIn, [0, 1], [0.4, 1], {
            extrapolateRight: "clamp",
            extrapolateLeft: "clamp",
          });
          const agentOpacity = interpolate(popIn, [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
            extrapolateLeft: "clamp",
          });

          // Y offset: center agent sits slightly lower to create visual arc
          const yOffset = distFromCenter * 20;
          const thisAgentY = AGENT_Y - yOffset;

          // Wave pass timing (based on agent x position)
          const wavePassFrame = 55 + ((agentX + 200) / 2500) * 70;

          // Gold ring activation — snaps on when wave passes
          const goldProgress = interpolate(frame, [wavePassFrame, wavePassFrame + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          // Flash on wave pass (Level 3 glow event)
          const flashOpacity = interpolate(
            frame,
            [wavePassFrame, wavePassFrame + 3, wavePassFrame + 10],
            [0, 0.35, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          // Calibration bars entrance (after wave passes)
          const calDelay = wavePassFrame + 8;
          const calOpacity = interpolate(frame, [calDelay, calDelay + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const calSlideY = interpolate(frame, [calDelay, calDelay + 12], [15, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          // Label appears after portrait settles
          const labelDelay = entranceDelay + 15;
          const labelOpacity = fadeIn(frame, labelDelay, 12);

          const calTop = thisAgentY + portraitR + CAL_TOP_OFFSET;

          return (
            <g key={i} opacity={agentOpacity}>
              {/* Flash burst on wave pass (Glow Level 3) */}
              {flashOpacity > 0 && (
                <circle
                  cx={agentX}
                  cy={thisAgentY}
                  r={portraitR + 30}
                  fill={COLORS.gold}
                  opacity={flashOpacity}
                />
              )}

              {/* Portrait with center-based scaling */}
              <g transform={`translate(${agentX}, ${thisAgentY}) scale(${agentScale}) translate(${-agentX}, ${-thisAgentY})`}>
                <CharacterPortrait
                  x={agentX}
                  y={thisAgentY}
                  radius={portraitR}
                  id={`s3-${agent.characterKey}`}
                  accentColor={agent.accentColor}
                  ringWidth={goldProgress > 0 ? 3 : 2}
                  ringOpacity={0.8}
                  glowRadius={portraitR + 15}
                  glowOpacity={agentOpacity * 0.05}
                  label={agent.name}
                  labelOpacity={labelOpacity}
                  {...crop}
                />

                {/* Gold configuration ring (snaps on when wave passes) */}
                {goldProgress > 0 && (
                  <circle
                    cx={agentX}
                    cy={thisAgentY}
                    r={portraitR + 8}
                    fill="none"
                    stroke={COLORS.gold}
                    strokeWidth={2}
                    opacity={goldProgress * 0.7}
                  />
                )}
              </g>

              {/* ── CALIBRATION BARS (abstract, no text) ── */}
              <g
                transform={`translate(0, ${calSlideY})`}
                opacity={calOpacity}
              >
                {[0, 1, 2].map((bi) => {
                  const barDelay = calDelay + 3 + bi * 5;
                  const barProgress = interpolate(frame, [barDelay, barDelay + 8], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                  });
                  const barSpacing = 16;
                  const barY = calTop + bi * barSpacing;
                  const trackW = portraitR * 2.2;
                  const fillFraction = 0.4 + ((i * 3 + bi) % 5) * 0.12;
                  const barFillW = trackW * fillFraction * barProgress;
                  const barH = 4;

                  return (
                    <g key={bi} opacity={barProgress}>
                      {/* Track */}
                      <rect
                        x={agentX - trackW / 2}
                        y={barY}
                        width={trackW}
                        height={barH}
                        rx={barH / 2}
                        fill={COLORS.white}
                        opacity={0.05}
                      />
                      {/* Calibrated fill */}
                      <rect
                        x={agentX - trackW / 2}
                        y={barY}
                        width={barFillW}
                        height={barH}
                        rx={barH / 2}
                        fill={agent.accentColor}
                        opacity={0.5}
                      />
                      {/* Endpoint dot */}
                      {barProgress > 0.1 && (
                        <circle
                          cx={agentX - trackW / 2 + barFillW}
                          cy={barY + barH / 2}
                          r={barH}
                          fill={agent.accentColor}
                          opacity={barProgress * 0.6}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}

        {/* ── GOLDEN CONNECTION ARC (Beat 3: unified calibration) ── */}
        {(() => {
          const arcStart = 100;
          const arcProgress = interpolate(frame, [arcStart, arcStart + 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const arcOpacity = interpolate(frame, [arcStart, arcStart + 15], [0, 0.3], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (arcProgress <= 0) return null;

          const x1 = FIRST_AGENT_X;
          const x2 = FIRST_AGENT_X + (AGENTS.length - 1) * AGENT_SPACING;
          const arcDrawnX = x1 + (x2 - x1) * arcProgress;
          const arcY = AGENT_Y + 55;
          const midX = (x1 + arcDrawnX) / 2;
          const sagAmount = 20;

          return (
            <g opacity={arcOpacity}>
              <path
                d={`M${x1} ${arcY} Q${midX} ${arcY + sagAmount} ${arcDrawnX} ${arcY}`}
                fill="none"
                stroke={COLORS.gold}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <path
                d={`M${x1} ${arcY} Q${midX} ${arcY + sagAmount} ${arcDrawnX} ${arcY}`}
                fill="none"
                stroke={COLORS.gold}
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.15}
              />
              {/* Connection dots at each agent position */}
              {AGENTS.map((_, ai) => {
                const dotX = FIRST_AGENT_X + ai * AGENT_SPACING;
                if (dotX > arcDrawnX) return null;
                return (
                  <circle
                    key={`arc-dot-${ai}`}
                    cx={dotX}
                    cy={arcY}
                    r={3}
                    fill={COLORS.gold}
                    opacity={0.7}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* ── TAGLINE (Beat 4) ── */}
        <text
          x={LAYOUT.centerX}
          y={750 + taglineSlideY}
          textAnchor="middle"
          fill={COLORS.textSecondary}
          fontSize={20}
          fontWeight={500}
          opacity={taglineOpacity * 0.8}
          letterSpacing="0.05em"
        >
          GENERAL TOOL → PRECISION INSTRUMENT
        </text>

        </g>{/* end camera push-in */}

        {/* ── FOREGROUND DEPTH LAYER ── */}
        {[0, 1, 2, 3].map((fi) => {
          const fx = random(`fg-x-${fi}`) * 400 + (fi < 2 ? -50 : 1570);
          const fy = random(`fg-y-${fi}`) * 600 + 200;
          const fgDrift = Math.sin(frame * 0.015 + fi * 1.5) * 15;
          const fgR = 60 + random(`fg-r-${fi}`) * 40;
          const fgOp = interpolate(frame, [30, 60], [0, 0.025], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <circle
              key={`fg-${fi}`}
              cx={fx}
              cy={fy + fgDrift}
              r={fgR}
              fill={COLORS.purple}
              opacity={fgOp}
            />
          );
        })}

        {/* Cinematic letterbox bars */}
        <rect x={0} y={0} width={1920} height={60} fill={COLORS.bg} opacity={0.4} />
        <rect x={0} y={1020} width={1920} height={60} fill={COLORS.bg} opacity={0.4} />
      </svg>
    </AbsoluteFill>
  );
};
