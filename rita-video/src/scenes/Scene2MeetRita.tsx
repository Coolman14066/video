import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, AGENT_COLORS } from "../styles";
import { CharacterPortrait, CHARACTER_CROPS } from "../components/CharacterPortrait";
import { staggeredSpring, fadeIn, fadeOut, polarToXY } from "../utils/AnimationUtils";

/**
 * Scene 2 — Meet Rita and Her Team (210 frames / 7s)
 *
 * Emotion: Warmth, personality, orbital rhythm.
 *
 * Temporal choreography:
 *   Beat 1 (0-45f):  Title appears alone, cinematic 80px.
 *   Beat 2 (30-90f): Rita portrait springs in as dominant hero, title fades.
 *   Beat 3 (60-210f): 3 agent portraits appear with stagger, connection lines draw.
 *
 * Rita is a large circular portrait at center (hero, 60%+ visual weight).
 * 3 agents (Reinventor, Translator, Shield) orbit in a triangle formation.
 * Glowing connection lines flow FROM agents INTO Rita.
 */

interface AgentDef {
  name: string;
  angle: number;
  characterKey: keyof typeof CHARACTER_CROPS;
  accentColor: string;
}

const AGENTS: AgentDef[] = [
  {
    name: "THE REINVENTOR",
    angle: -90,
    characterKey: "reinventor",
    accentColor: AGENT_COLORS.reinventor,
  },
  {
    name: "THE TRANSLATOR",
    angle: 30,
    characterKey: "translator",
    accentColor: AGENT_COLORS.translator,
  },
  {
    name: "THE SHIELD",
    angle: 150,
    characterKey: "shield",
    accentColor: AGENT_COLORS.shield,
  },
];

const CX = LAYOUT.centerX;
const CY = 560;
const ORBIT_R = 300;
const RITA_RADIUS = 120;
const AGENT_RADIUS = 85;

export const Scene2MeetRita: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── TEMPORAL CHOREOGRAPHY ──
  // Beat 1 (0-45f): Title appears alone, cinematic entrance
  // Beat 2 (30-90f): Rita springs in as dominant hero, title fades
  // Beat 3 (60-210f): Agents orbit in with stagger, connection lines draw

  // Title: top-anchored, persists through scene, fades out at end
  const titleIn = fadeIn(frame, 5, 20);
  const titleOut = fadeOut(frame, 185, 25); // fade out in last 25 frames
  const titleOpacity = Math.min(titleIn, titleOut);
  const titleY = interpolate(frame, [5, 25], [110, 90], {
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
  const accentLineWidth = interpolate(frame, [20, 45], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const ringOpacity = fadeIn(frame, 25, 20);

  // Rita enters at beat 2 — delayed, with bounce for warmth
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

  // Rita label appears after portrait settles
  const ritaLabelOpacity = fadeIn(frame, 55, 15);

  // Camera push-in: slow 2% zoom over the scene duration
  const cameraScale = interpolate(frame, [0, 210], [1.0, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Background parallax — moves at half the camera rate for depth separation
  const bgParallax = interpolate(frame, [0, 210], [1.0, 1.01], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgDriftX = Math.sin(frame * 0.015) * 8;
  const bgDriftY = Math.cos(frame * 0.012) * 5;

  // Rita breathing glow
  const ritaGlowPulse = 0.06 + Math.sin(frame * 0.04) * 0.02;

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">

        {/* ── Z-0: BACKGROUND LAYER — ambient glow fields, slow drift ── */}
        <g transform={`translate(${CX}, 540) scale(${bgParallax}) translate(${-CX}, -540)`}>
          <circle
            cx={CX + bgDriftX} cy={CY + bgDriftY} r={350}
            fill={COLORS.purple} opacity={0.03}
          />
          <circle
            cx={300 - bgDriftX * 0.5} cy={400 + bgDriftY * 0.7} r={200}
            fill={COLORS.purple} opacity={0.015}
          />
          <circle
            cx={1600 + bgDriftX * 0.3} cy={700 - bgDriftY * 0.5} r={180}
            fill={COLORS.purple} opacity={0.012}
          />
        </g>

        {/* ── Z-1: MIDGROUND — Camera push-in wrapper ── */}
        <g transform={`translate(${CX}, 540) scale(${cameraScale}) translate(${-CX}, -540)`}>

        {/* ── TITLE — top-anchored, persists through scene ── */}
        <text
          x={CX}
          y={titleY}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={80}
          fontWeight={700}
          opacity={titleOpacity}
          letterSpacing={`${titleLetterSpacing}em`}
        >
          Meet Rita
        </text>
        <text
          x={CX}
          y={titleY + 40}
          textAnchor="middle"
          fill={COLORS.textSecondary}
          fontSize={22}
          fontWeight={500}
          opacity={titleOpacity * 0.8}
          letterSpacing="0.12em"
        >
          AND HER TEAM
        </text>
        {/* Accent line under subtitle */}
        {accentLineWidth > 0 && (
          <line
            x1={CX - accentLineWidth}
            y1={titleY + 55}
            x2={CX + accentLineWidth}
            y2={titleY + 55}
            stroke={COLORS.purple}
            strokeWidth={1.5}
            opacity={titleOpacity * 0.35}
            strokeLinecap="round"
          />
        )}

        {/* ── ORBIT RINGS — slowly rotating dashed circles for life ── */}
        <circle
          cx={CX} cy={CY} r={RITA_RADIUS + 50}
          fill="none" stroke={COLORS.purple} strokeWidth={0.8}
          strokeDasharray="12 10"
          opacity={ringOpacity * 0.1}
          transform={`rotate(${frame * 0.15}, ${CX}, ${CY})`}
        />
        <circle
          cx={CX} cy={CY} r={ORBIT_R}
          fill="none" stroke={COLORS.purple} strokeWidth={0.6}
          strokeDasharray="8 14"
          opacity={ringOpacity * 0.06}
          transform={`rotate(${-frame * 0.1}, ${CX}, ${CY})`}
        />

        {/* ── CONNECTION LINES FROM AGENTS → RITA ── */}
        {AGENTS.map((agent, i) => {
          // Arrow starts from agent portrait edge, ends at Rita portrait edge
          const arrowStart = polarToXY(CX, CY, agent.angle, ORBIT_R - AGENT_RADIUS - 8);
          const arrowEnd = polarToXY(CX, CY, agent.angle, RITA_RADIUS + 20);

          const arrowDelay = 80 + i * 15;
          const arrowProgress = interpolate(frame, [arrowDelay, arrowDelay + 25], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          const dx = arrowEnd.x - arrowStart.x;
          const dy = arrowEnd.y - arrowStart.y;
          const angle = Math.atan2(dy, dx);
          const tipX = arrowStart.x + dx * arrowProgress;
          const tipY = arrowStart.y + dy * arrowProgress;

          return (
            <g key={`line-${i}`} opacity={arrowProgress > 0 ? 0.6 : 0}>
              {/* Glow line (wide, dim) */}
              <line
                x1={arrowStart.x} y1={arrowStart.y}
                x2={tipX} y2={tipY}
                stroke={agent.accentColor}
                strokeWidth={10}
                strokeLinecap="round"
                opacity={0.12}
              />
              {/* Core line */}
              <line
                x1={arrowStart.x} y1={arrowStart.y}
                x2={tipX} y2={tipY}
                stroke={agent.accentColor}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              {/* Arrowhead — appears when line is nearly complete */}
              {arrowProgress > 0.85 && (
                <polygon
                  points={`${tipX},${tipY} ${tipX - Math.cos(angle - 0.4) * 10},${tipY - Math.sin(angle - 0.4) * 10} ${tipX - Math.cos(angle + 0.4) * 10},${tipY - Math.sin(angle + 0.4) * 10}`}
                  fill={agent.accentColor}
                  opacity={Math.min(1, (arrowProgress - 0.85) * 6.67)}
                />
              )}
              {/* Traveling pulse particle along the line */}
              {arrowProgress > 0.5 && (() => {
                const pulsePhase = ((frame - arrowDelay - 12) * 0.04) % 1;
                const px = arrowStart.x + dx * pulsePhase;
                const py = arrowStart.y + dy * pulsePhase;
                return (
                  <circle
                    cx={px} cy={py} r={3}
                    fill={agent.accentColor}
                    opacity={0.8}
                  />
                );
              })()}
            </g>
          );
        })}

        {/* ── RITA (center) — HERO portrait with L2 glow ── */}
        <g transform={`translate(${CX}, ${CY}) scale(${ritaScale}) translate(${-CX}, ${-CY})`}>
          <CharacterPortrait
            x={CX}
            y={CY}
            radius={RITA_RADIUS}
            id="rita-hero"
            accentColor={COLORS.purple}
            ringWidth={4}
            ringOpacity={0.9}
            glowRadius={RITA_RADIUS + 60}
            glowOpacity={ritaGlowPulse}
            opacity={ritaOpacity}
            label="RITA"
            labelOpacity={ritaLabelOpacity}
            {...CHARACTER_CROPS.rita}
          />
        </g>

        {/* ── THREE AGENTS — triangle formation around Rita ── */}
        {AGENTS.map((agent, i) => {
          const pos = polarToXY(CX, CY, agent.angle, ORBIT_R);
          const s = staggeredSpring(frame, fps, i, SPRING_CONFIG.gentle, 55, 14);

          const agentOpacity = interpolate(s, [0, 0.3], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const agentScale = interpolate(s, [0, 1], [0.5, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          // Label appears 12 frames (400ms) AFTER portrait entrance
          const labelDelay = 55 + i * 14 + 12;
          const labelOpacity = fadeIn(frame, labelDelay, 12);

          const crop = CHARACTER_CROPS[agent.characterKey];

          return (
            <g key={i}>
              {/* Agent portrait — center-based scaling for spring */}
              <g transform={`translate(${pos.x}, ${pos.y}) scale(${agentScale}) translate(${-pos.x}, ${-pos.y})`}>
                <CharacterPortrait
                  x={pos.x}
                  y={pos.y}
                  radius={AGENT_RADIUS}
                  id={`agent-${agent.characterKey}`}
                  accentColor={agent.accentColor}
                  ringWidth={2.5}
                  ringOpacity={0.75}
                  glowRadius={AGENT_RADIUS + 20}
                  glowOpacity={agentOpacity * 0.04}
                  opacity={agentOpacity}
                  label={agent.name}
                  labelOpacity={labelOpacity}
                  {...crop}
                />
              </g>
            </g>
          );
        })}

        </g>{/* end camera push-in wrapper */}

        {/* ── Z-2: FOREGROUND — edge vignette ── */}
        <rect x={0} y={0} width={300} height={1080} fill="url(#vignetteLeft)" />
        <rect x={1620} y={0} width={300} height={1080} fill="url(#vignetteRight)" />
        <rect x={0} y={0} width={1920} height={150} fill="url(#vignetteTop)" />
        <rect x={0} y={930} width={1920} height={150} fill="url(#vignetteBottom)" />

        <defs>
          <linearGradient id="vignetteLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity={0.7} />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="vignetteRight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity={0} />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="vignetteTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity={0.5} />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="vignetteBottom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.bg} stopOpacity={0} />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0.6} />
          </linearGradient>
        </defs>
      </svg>
    </AbsoluteFill>
  );
};
