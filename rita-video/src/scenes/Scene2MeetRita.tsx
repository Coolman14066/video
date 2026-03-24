import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { COLORS, FONT, LAYOUT, SPRING_CONFIG, TYPE, AGENT_COLORS } from "../styles";
import { RobotCharacter, AgentId } from "../components/RobotCharacter";
import { staggeredSpring, fadeIn, polarToXY } from "../utils/AnimationUtils";

/**
 * Scene 2 — Meet Rita and Her Team (210 frames / 7s)
 *
 * Rita large at center. 5 agents in a wide pentagon filling the screen.
 * Each agent: big robot, bold name, one-liner description.
 * Thick glowing arrows point FROM agents INTO Rita.
 * "PoC" badges appear NEXT TO the agent name, not floating above.
 */

interface AgentDef {
  name: string;
  oneLiner: string;
  angle: number;
  icon: "gear" | "document" | "shield" | "chart" | "circuit";
  agentId: AgentId;
  accentColor: string;
}

const AGENTS: AgentDef[] = [
  {
    name: "THE REINVENTOR",
    oneLiner: "Redesigns legacy processes for an agentic future state",
    angle: -90, icon: "gear", agentId: "reinventor",
    accentColor: AGENT_COLORS.reinventor,
  },
  {
    name: "THE TRANSLATOR",
    oneLiner: "Turns process designs into build-ready requirements",
    angle: -18, icon: "document", agentId: "translator",
    accentColor: AGENT_COLORS.translator,
  },
  {
    name: "THE SHIELD",
    oneLiner: "Embeds risk and controls into every redesigned process",
    angle: 54, icon: "shield", agentId: "shield",
    accentColor: AGENT_COLORS.shield,
  },
  {
    name: "THE VALUE METER",
    oneLiner: "Embeds measurement at the point of design",
    angle: 126, icon: "chart", agentId: "valueMeter",
    accentColor: AGENT_COLORS.valueMeter,
  },
  {
    name: "THE REALITY CHECK",
    oneLiner: "Pressure-tests designs against client tech capability",
    angle: 198, icon: "circuit", agentId: "realityCheck",
    accentColor: AGENT_COLORS.realityCheck,
  },
];

const CX = LAYOUT.centerX;
const CY = 550;
const ORBIT_R = 400;

export const Scene2MeetRita: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 0, 15);
  const ringOpacity = fadeIn(frame, 5, 20);

  const ritaScale = spring({
    fps,
    frame: frame - 8,
    config: SPRING_CONFIG.bounce,
    durationInFrames: 30,
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">

        {/* ── TITLE ── */}
        <text
          x={CX}
          y={75}
          textAnchor="middle"
          fill={COLORS.white}
          fontSize={38}
          fontWeight={700}
          opacity={titleOpacity}
          letterSpacing="0.02em"
        >
          Meet Rita and Her Team
        </text>

        {/* ── ORBIT RINGS ── */}
        <circle
          cx={CX} cy={CY} r={180}
          fill="none" stroke={COLORS.purple} strokeWidth={1}
          strokeDasharray="10 8" opacity={ringOpacity * 0.08}
        />
        <circle
          cx={CX} cy={CY} r={ORBIT_R}
          fill="none" stroke={COLORS.purple} strokeWidth={1}
          strokeDasharray="10 8" opacity={ringOpacity * 0.05}
        />

        {/* ── ARROWS FROM AGENTS → RITA ── */}
        {AGENTS.map((agent, i) => {
          const arrowStart = polarToXY(CX, CY, agent.angle, ORBIT_R - 65);
          const arrowEnd = polarToXY(CX, CY, agent.angle, 140);

          const arrowDelay = 45 + i * 12;
          const arrowProgress = interpolate(frame, [arrowDelay, arrowDelay + 22], [0, 1], {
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
            <g key={`arrow-${i}`} opacity={arrowProgress > 0 ? 0.55 : 0}>
              {/* Glow line (wide, dim) */}
              <line
                x1={arrowStart.x} y1={arrowStart.y}
                x2={tipX} y2={tipY}
                stroke={agent.accentColor}
                strokeWidth={12}
                strokeLinecap="round"
                opacity={0.15}
              />
              {/* Main line — thick and solid */}
              <line
                x1={arrowStart.x} y1={arrowStart.y}
                x2={tipX} y2={tipY}
                stroke={agent.accentColor}
                strokeWidth={4}
                strokeLinecap="round"
              />
              {/* Arrowhead */}
              {arrowProgress > 0.85 && (
                <polygon
                  points={`${tipX},${tipY} ${tipX - Math.cos(angle - 0.4) * 11},${tipY - Math.sin(angle - 0.4) * 11} ${tipX - Math.cos(angle + 0.4) * 11},${tipY - Math.sin(angle + 0.4) * 11}`}
                  fill={agent.accentColor}
                  opacity={Math.min(1, (arrowProgress - 0.85) * 6.67)}
                />
              )}
            </g>
          );
        })}

        {/* ── RITA (center) ── */}
        <g transform={`translate(${CX}, ${CY}) scale(${ritaScale}) translate(${-CX}, ${-CY})`}>
          <circle cx={CX} cy={CY} r={100} fill={COLORS.purple} opacity={0.05} />
          <circle cx={CX} cy={CY} r={65} fill={COLORS.purple} opacity={0.03} />
          <RobotCharacter
            x={CX}
            y={CY}
            variant="rita"
            size={2.4}
            label="RITA"
            breathe={frame > 30}
            breathePhase={0}
          />
        </g>

        {/* ── FIVE AGENTS ── */}
        {AGENTS.map((agent, i) => {
          const pos = polarToXY(CX, CY, agent.angle, ORBIT_R);
          const s = staggeredSpring(frame, fps, i, SPRING_CONFIG.gentle, 22, 12);

          const agentOpacity = interpolate(s, [0, 1], [0, 1], { extrapolateRight: "clamp" });
          const agentScale = interpolate(s, [0, 1], [0.5, 1], { extrapolateRight: "clamp" });

          // Text on the outer side of the robot
          const isLeft = pos.x < CX;
          const textX = isLeft ? pos.x - 70 : pos.x + 70;
          const textAnchor: "end" | "start" = isLeft ? "end" : "start";

          return (
            <g key={i} opacity={agentOpacity}>
              {/* Robot */}
              <g transform={`translate(${pos.x}, ${pos.y}) scale(${agentScale}) translate(${-pos.x}, ${-pos.y})`}>
                <RobotCharacter
                  x={pos.x}
                  y={pos.y}
                  variant="agent"
                  size={1.35}
                  icon={agent.icon}
                  agentId={agent.agentId}
                  accentColor={agent.accentColor}
                  breathe={frame > 50 + i * 12}
                  breathePhase={i * 1.2}
                />
              </g>

              {/* Agent name — BIG, BOLD, WHITE */}
              <text
                x={textX}
                y={pos.y - 10}
                textAnchor={textAnchor}
                fill={COLORS.white}
                fontSize={18}
                fontWeight={700}
                letterSpacing="0.04em"
              >
                {agent.name}
              </text>

              {/* One-liner description */}
              <text
                x={textX}
                y={pos.y + 14}
                textAnchor={textAnchor}
                fill={COLORS.textSecondary}
                fontSize={14}
                fontWeight={400}
              >
                {agent.oneLiner}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
