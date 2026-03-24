import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, TYPE, AGENT_COLORS } from "../styles";
import { RobotCharacter, AgentId } from "../components/RobotCharacter";
import { staggeredSpring, fadeIn } from "../utils/AnimationUtils";

/**
 * Scene 3 — Configured for Your Environment (180 frames / 6s)
 *
 * Narrative: Scene 2 introduced the agents. Now we show they're NOT generic —
 * they're configured specifically for the client's environment.
 *
 * Layout:
 *   - 5 agents in a row, higher up (y=270)
 *   - Below each agent: a configuration card with 3 client-specific parameters
 *   - Configuration wave sweeps L→R, activating gold rings and revealing cards
 *   - Bottom tagline: "General tool → precision instrument"
 */

interface AgentConfig {
  name: string;
  icon: "gear" | "document" | "shield" | "chart" | "circuit";
  agentId: AgentId;
  accentColor: string;
  params: string[];
}

const AGENTS: AgentConfig[] = [
  {
    name: "REINVENTOR",
    icon: "gear",
    agentId: "reinventor",
    accentColor: AGENT_COLORS.reinventor,
    params: ["Target Architecture", "Design Principles", "Process Patterns"],
  },
  {
    name: "SHIELD",
    icon: "shield",
    agentId: "shield",
    accentColor: AGENT_COLORS.shield,
    params: ["Controlled Capabilities", "Compliance Rules", "Risk Appetite"],
  },
  {
    name: "VALUE METER",
    icon: "chart",
    agentId: "valueMeter",
    accentColor: AGENT_COLORS.valueMeter,
    params: ["Products & Segments", "KPI Targets", "Success Metrics"],
  },
  {
    name: "TRANSLATOR",
    icon: "document",
    agentId: "translator",
    accentColor: AGENT_COLORS.translator,
    params: ["Program Scope", "Build Standards", "Acceptance Criteria"],
  },
  {
    name: "REALITY CHECK",
    icon: "circuit",
    agentId: "realityCheck",
    accentColor: AGENT_COLORS.realityCheck,
    params: ["Technical Constraints", "Integration Specs", "Platform Limits"],
  },
];

// Layout — vertically centered in the frame
const AGENT_Y = 340;
const AGENT_SPACING = 330;
const FIRST_AGENT_X = LAYOUT.centerX - ((AGENTS.length - 1) * AGENT_SPACING) / 2;

// Config card dimensions
const CARD_W = 260;
const CARD_H = 260;
const CARD_TOP = 440; // below the robots

export const Scene3Configured: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 0, 15);

  // Wave sweep position (left to right)
  const waveX = interpolate(frame, [20, 90], [-300, 2200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bottom tagline
  const taglineOpacity = fadeIn(frame, 130, 18);
  const underlineProgress = interpolate(frame, [135, 158], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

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
          Configured for Your Environment
        </text>

        {/* ── Subtitle ── */}
        <text
          x={LAYOUT.centerX}
          y={115}
          textAnchor="middle"
          fill={COLORS.textSecondary}
          fontSize={TYPE.body.size}
          opacity={titleOpacity * 0.7}
        >
          Each agent is tuned with your domain-specific parameters
        </text>

        {/* ── CONFIGURATION WAVE ── */}
        <defs>
          <linearGradient id="wave-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS.purple} stopOpacity={0} />
            <stop offset="40%" stopColor={COLORS.purple} stopOpacity={0.15} />
            <stop offset="50%" stopColor={COLORS.white} stopOpacity={0.08} />
            <stop offset="60%" stopColor={COLORS.purple} stopOpacity={0.15} />
            <stop offset="100%" stopColor={COLORS.purple} stopOpacity={0} />
          </linearGradient>
        </defs>
        {frame >= 20 && frame <= 100 && (
          <rect
            x={waveX - 200}
            y={150}
            width={400}
            height={620}
            fill="url(#wave-grad)"
          />
        )}

        {/* ── FIVE AGENTS + CONFIG CARDS ── */}
        {AGENTS.map((agent, i) => {
          const agentX = FIRST_AGENT_X + i * AGENT_SPACING;

          // Pop-in
          const popIn = staggeredSpring(frame, fps, i, SPRING_CONFIG.gentle, 5, 6);
          const agentScale = interpolate(popIn, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
          const agentOpacity = interpolate(popIn, [0, 1], [0, 1], { extrapolateRight: "clamp" });

          // Wave pass timing (based on agent x position)
          const wavePassFrame = 20 + ((agentX + 200) / 2500) * 70;

          // Gold ring activation
          const goldProgress = interpolate(frame, [wavePassFrame, wavePassFrame + 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          // Flash on wave pass
          const flashOpacity = interpolate(
            frame,
            [wavePassFrame, wavePassFrame + 4, wavePassFrame + 12],
            [0, 0.3, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          // Config card entrance (appears after wave passes)
          const cardDelay = wavePassFrame + 6;
          const cardOpacity = interpolate(frame, [cardDelay, cardDelay + 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const cardSlideY = interpolate(frame, [cardDelay, cardDelay + 14], [20, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          // Connecting line from robot to card
          const lineOpacity = interpolate(frame, [cardDelay, cardDelay + 10], [0, 0.3], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const cardX = agentX - CARD_W / 2;

          return (
            <g key={i} opacity={agentOpacity}>
              {/* Flash */}
              {flashOpacity > 0 && (
                <circle
                  cx={agentX} cy={AGENT_Y} r={55}
                  fill={COLORS.white} opacity={flashOpacity}
                />
              )}

              {/* Robot */}
              <g transform={`translate(${agentX}, ${AGENT_Y}) scale(${agentScale}) translate(${-agentX}, ${-AGENT_Y})`}>
                <RobotCharacter
                  x={agentX}
                  y={AGENT_Y}
                  variant="agent"
                  size={1.2}
                  icon={agent.icon}
                  agentId={agent.agentId}
                  accentColor={agent.accentColor}
                  label={agent.name}
                  showGoldRing={goldProgress > 0}
                  goldRingProgress={goldProgress}
                />
              </g>

              {/* Connecting line: robot → card */}
              <line
                x1={agentX} y1={AGENT_Y + 50}
                x2={agentX} y2={CARD_TOP}
                stroke={agent.accentColor}
                strokeWidth={1}
                opacity={lineOpacity}
                strokeDasharray="4 3"
              />

              {/* ── CONFIG CARD ── */}
              <g
                transform={`translate(0, ${cardSlideY})`}
                opacity={cardOpacity}
              >
                {/* Card background */}
                <rect
                  x={cardX} y={CARD_TOP}
                  width={CARD_W} height={CARD_H}
                  rx={12} ry={12}
                  fill={COLORS.cardBg}
                  stroke={agent.accentColor}
                  strokeWidth={0.8}
                  opacity={0.9}
                />

                {/* Card header strip */}
                <defs>
                  <clipPath id={`card-clip-${i}`}>
                    <rect x={cardX} y={CARD_TOP} width={CARD_W} height={36} rx={12} ry={12} />
                    <rect x={cardX} y={CARD_TOP + 12} width={CARD_W} height={24} />
                  </clipPath>
                </defs>
                <rect
                  x={cardX} y={CARD_TOP}
                  width={CARD_W} height={36}
                  clipPath={`url(#card-clip-${i})`}
                  fill={agent.accentColor}
                  opacity={0.15}
                />
                <line
                  x1={cardX} y1={CARD_TOP + 36}
                  x2={cardX + CARD_W} y2={CARD_TOP + 36}
                  stroke={agent.accentColor}
                  strokeWidth={0.5}
                  opacity={0.3}
                />

                {/* Card title */}
                <text
                  x={agentX} y={CARD_TOP + 22}
                  textAnchor="middle"
                  fill={COLORS.white}
                  fontSize={11}
                  fontWeight={600}
                  letterSpacing="0.06em"
                  opacity={0.9}
                >
                  CONFIGURATION
                </text>

                {/* Parameter items */}
                {agent.params.map((param, pi) => {
                  const paramDelay = cardDelay + 8 + pi * 6;
                  const paramOp = interpolate(frame, [paramDelay, paramDelay + 10], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                  });
                  const paramSlideX = interpolate(frame, [paramDelay, paramDelay + 10], [15, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                  });

                  const paramY = CARD_TOP + 65 + pi * 62;

                  return (
                    <g
                      key={pi}
                      opacity={paramOp}
                      transform={`translate(${paramSlideX}, 0)`}
                    >
                      {/* Parameter indicator dot */}
                      <circle
                        cx={cardX + 20}
                        cy={paramY}
                        r={3.5}
                        fill={agent.accentColor}
                        opacity={0.7}
                      />
                      {/* Parameter name */}
                      <text
                        x={cardX + 34}
                        y={paramY + 5}
                        fill={COLORS.white}
                        fontSize={13}
                        fontWeight={400}
                        opacity={0.85}
                      >
                        {param}
                      </text>
                      {/* Subtle value bar (visual weight) */}
                      <rect
                        x={cardX + 34}
                        y={paramY + 16}
                        width={100 + pi * 25}
                        height={3}
                        rx={1.5}
                        fill={agent.accentColor}
                        opacity={0.18}
                      />
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}

        {/* ── BOTTOM TAGLINE ── */}
        <text
          x={LAYOUT.centerX}
          y={CARD_TOP + CARD_H + 85}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={22}
          fontWeight={600}
          opacity={taglineOpacity}
          letterSpacing="0.03em"
        >
          General tool → precision instrument
        </text>

        {/* Gold underline */}
        {underlineProgress > 0 && (
          <line
            x1={LAYOUT.centerX - 200 * underlineProgress}
            y1={CARD_TOP + CARD_H + 105}
            x2={LAYOUT.centerX + 200 * underlineProgress}
            y2={CARD_TOP + CARD_H + 105}
            stroke={COLORS.gold}
            strokeWidth={2}
            opacity={taglineOpacity * 0.6}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
