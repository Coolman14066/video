import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, TYPE } from "../styles";

type AgentIcon = "gear" | "shield" | "chart" | "document" | "circuit";
export type AgentId = "reinventor" | "translator" | "shield" | "realityCheck" | "valueMeter";

interface RobotCharacterProps {
  x: number;
  y: number;
  size?: number;
  label?: string;
  accentColor?: string;
  variant?: "rita" | "agent";
  icon?: AgentIcon;
  agentId?: AgentId;
  showGoldRing?: boolean;
  goldRingProgress?: number;
  opacity?: number;
  breathe?: boolean;
  breathePhase?: number;
}

/**
 * Redesigned Robot Character matching the Accenture reference art.
 * Full-body character: circle head, antennae, eyes, smile, body, arms, legs.
 * Rita variant is larger with a crown antenna.
 * When agentId is set, the agent gets unique accessories, antenna, and head gear.
 */
export const RobotCharacter: React.FC<RobotCharacterProps> = ({
  x,
  y,
  size = 1,
  label,
  accentColor = COLORS.purple,
  variant = "agent",
  icon,
  agentId,
  showGoldRing = false,
  goldRingProgress = 0,
  opacity = 1,
  breathe = false,
  breathePhase = 0,
}) => {
  const frame = useCurrentFrame();
  const isRita = variant === "rita";

  // Base dimensions (designed at size=1)
  const headR = isRita ? 28 : 22;
  const bodyW = isRita ? 34 : 26;
  const bodyH = isRita ? 28 : 22;
  const totalH = headR * 2 + bodyH + 20; // head + body + legs

  // Breathing animation
  const breatheScale = breathe
    ? 1 + Math.sin(frame * 0.05 + breathePhase) * 0.015
    : 1;

  // Eye blink cycle (blink for 3 frames every ~90 frames)
  const blinkCycle = (frame + Math.floor(breathePhase * 30)) % 90;
  const isBlinking = blinkCycle >= 87;

  // Positions relative to (0, 0) center of character
  const headY = -totalH / 2 + headR;
  const bodyTop = headY + headR + 4;
  const bodyCenter = bodyTop + bodyH / 2;

  const dims = { headY, headR, bodyTop, bodyW, bodyH, bodyCenter };

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size * breatheScale})`}
      opacity={opacity}
    >
      {/* Gold configuration ring */}
      {showGoldRing && goldRingProgress > 0 && (
        <circle
          cx={0}
          cy={0}
          r={totalH / 2 + 10}
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={2}
          opacity={goldRingProgress * 0.7}
        />
      )}

      {/* === LEGS === */}
      <rect x={-bodyW / 2 + 4} y={bodyTop + bodyH - 2} width={6} height={12} rx={3} fill={accentColor} opacity={0.6} />
      <rect x={bodyW / 2 - 10} y={bodyTop + bodyH - 2} width={6} height={12} rx={3} fill={accentColor} opacity={0.6} />

      {/* === ARMS === */}
      <rect
        x={-bodyW / 2 - 10}
        y={bodyCenter - 6}
        width={10}
        height={6}
        rx={3}
        fill={accentColor}
        opacity={0.5}
        transform={`rotate(-15, ${-bodyW / 2 - 5}, ${bodyCenter - 3})`}
      />
      <rect
        x={bodyW / 2}
        y={bodyCenter - 6}
        width={10}
        height={6}
        rx={3}
        fill={accentColor}
        opacity={0.5}
        transform={`rotate(15, ${bodyW / 2 + 5}, ${bodyCenter - 3})`}
      />

      {/* === ARM TOOLS (behind body for correct layering) === */}
      {agentId && renderArmTools(agentId, dims, accentColor)}

      {/* === BODY === */}
      <rect
        x={-bodyW / 2}
        y={bodyTop}
        width={bodyW}
        height={bodyH}
        rx={8}
        fill={COLORS.purpleDarker}
        stroke={accentColor}
        strokeWidth={1.5}
      />

      {/* === BODY ACCESSORIES === */}
      {agentId && renderBodyAccessories(agentId, dims, accentColor)}

      {/* Chest icon */}
      {icon && (
        <g transform={`translate(0, ${bodyCenter})`} opacity={0.7}>
          {renderIcon(icon, accentColor)}
        </g>
      )}

      {/* === HEAD === */}
      {/* Head glow */}
      <circle cx={0} cy={headY} r={headR + 4} fill={accentColor} opacity={0.08} />
      {/* Head circle */}
      <circle cx={0} cy={headY} r={headR} fill={COLORS.purpleDarker} stroke={accentColor} strokeWidth={2} />
      {/* Head inner fill */}
      <circle cx={0} cy={headY} r={headR - 3} fill={accentColor} opacity={0.12} />

      {/* === HEAD GEAR (rendered on top of head circle) === */}
      {agentId && renderHeadGear(agentId, dims, accentColor)}

      {/* === ANTENNAE === */}
      {isRita ? (
        // Rita: triple crown antenna
        <>
          <line x1={0} y1={headY - headR} x2={0} y2={headY - headR - 14} stroke={accentColor} strokeWidth={2} />
          <circle cx={0} cy={headY - headR - 17} r={4} fill={accentColor} />
          <line x1={-8} y1={headY - headR + 2} x2={-10} y2={headY - headR - 8} stroke={accentColor} strokeWidth={1.5} />
          <circle cx={-10} cy={headY - headR - 10} r={2.5} fill={accentColor} opacity={0.7} />
          <line x1={8} y1={headY - headR + 2} x2={10} y2={headY - headR - 8} stroke={accentColor} strokeWidth={1.5} />
          <circle cx={10} cy={headY - headR - 10} r={2.5} fill={accentColor} opacity={0.7} />
        </>
      ) : agentId ? (
        // Agent with unique antenna
        renderAgentAntenna(agentId, dims, accentColor)
      ) : (
        // Default agent: single antenna
        <>
          <line x1={0} y1={headY - headR} x2={0} y2={headY - headR - 12} stroke={accentColor} strokeWidth={1.5} />
          <circle cx={0} cy={headY - headR - 14} r={3} fill={accentColor} />
        </>
      )}

      {/* === EYES === */}
      {isBlinking ? (
        // Blink: thin horizontal lines
        <>
          <line x1={-8} y1={headY - 2} x2={-4} y2={headY - 2} stroke={COLORS.white} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={4} y1={headY - 2} x2={8} y2={headY - 2} stroke={COLORS.white} strokeWidth={1.5} strokeLinecap="round" />
        </>
      ) : (
        // Open eyes
        <>
          {/* White outer */}
          <circle cx={-headR * 0.3} cy={headY - 2} r={headR * 0.18} fill={COLORS.white} />
          <circle cx={headR * 0.3} cy={headY - 2} r={headR * 0.18} fill={COLORS.white} />
          {/* Dark pupils */}
          <circle cx={-headR * 0.3 + 0.5} cy={headY - 1} r={headR * 0.1} fill={COLORS.purpleDarker} />
          <circle cx={headR * 0.3 + 0.5} cy={headY - 1} r={headR * 0.1} fill={COLORS.purpleDarker} />
        </>
      )}

      {/* === EYE ACCESSORIES (glasses/monocle on top of eyes) === */}
      {agentId && !isBlinking && renderEyeAccessories(agentId, dims, accentColor)}

      {/* === SMILE === */}
      <path
        d={`M${-headR * 0.25} ${headY + headR * 0.25} Q0 ${headY + headR * 0.42} ${headR * 0.25} ${headY + headR * 0.25}`}
        stroke={COLORS.white}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />

      {/* === LABEL === */}
      {label && (
        <text
          x={0}
          y={bodyTop + bodyH + 24}
          textAnchor="middle"
          fill={COLORS.textSecondary}
          fontSize={TYPE.caption.size}
          fontWeight={TYPE.caption.weight}
          letterSpacing={TYPE.caption.letterSpacing}
        >
          {label}
        </text>
      )}
    </g>
  );
};

// ─── DIMENSION HELPERS ───────────────────────────────────────────────
interface Dims {
  headY: number;
  headR: number;
  bodyTop: number;
  bodyW: number;
  bodyH: number;
  bodyCenter: number;
}

// ─── AGENT-SPECIFIC ANTENNAS ─────────────────────────────────────────
function renderAgentAntenna(id: AgentId, d: Dims, c: string): React.ReactNode {
  const top = d.headY - d.headR;
  switch (id) {
    case "reinventor":
      // Gear-shaped tip
      return (
        <>
          <line x1={0} y1={top} x2={0} y2={top - 14} stroke={c} strokeWidth={2} />
          <circle cx={0} cy={top - 17} r={5} fill="none" stroke={c} strokeWidth={2.5} strokeDasharray="3 2" />
          <circle cx={0} cy={top - 17} r={2} fill={c} />
        </>
      );
    case "translator":
      // Angled pen/quill nib
      return (
        <>
          <line x1={0} y1={top} x2={5} y2={top - 16} stroke={c} strokeWidth={2} strokeLinecap="round" />
          <path d={`M5 ${top - 16} L3 ${top - 21} L7 ${top - 21} Z`} fill={c} />
          <circle cx={5} cy={top - 22.5} r={1.5} fill={COLORS.white} opacity={0.6} />
        </>
      );
    case "shield":
      // Shield emblem tip
      return (
        <>
          <line x1={0} y1={top} x2={0} y2={top - 10} stroke={c} strokeWidth={2} />
          <path
            d={`M0 ${top - 18} L5 ${top - 15} L5 ${top - 11} L0 ${top - 8} L-5 ${top - 11} L-5 ${top - 15} Z`}
            fill={c}
            opacity={0.8}
          />
        </>
      );
    case "realityCheck":
      // Forked Y-shape binary antenna
      return (
        <>
          <line x1={0} y1={top} x2={0} y2={top - 8} stroke={c} strokeWidth={1.5} />
          <line x1={0} y1={top - 8} x2={-5} y2={top - 16} stroke={c} strokeWidth={1.5} />
          <line x1={0} y1={top - 8} x2={5} y2={top - 16} stroke={c} strokeWidth={1.5} />
          <circle cx={-5} cy={top - 17} r={2} fill={c} />
          <circle cx={5} cy={top - 17} r={2} fill={c} />
        </>
      );
    case "valueMeter":
      // 3 ascending signal bars
      return (
        <>
          <line x1={-6} y1={top - 2} x2={7} y2={top - 2} stroke={c} strokeWidth={1} opacity={0.5} />
          <rect x={-5} y={top - 8} width={3} height={6} rx={1} fill={c} opacity={0.6} />
          <rect x={-1} y={top - 12} width={3} height={10} rx={1} fill={c} opacity={0.75} />
          <rect x={3} y={top - 16} width={3} height={14} rx={1} fill={c} opacity={0.9} />
        </>
      );
    default:
      return null;
  }
}

// ─── HEAD GEAR ───────────────────────────────────────────────────────
function renderHeadGear(id: AgentId, d: Dims, c: string): React.ReactNode {
  switch (id) {
    case "reinventor":
      // Hard hat: dome + brim
      return (
        <>
          <ellipse cx={0} cy={d.headY - d.headR + 4} rx={d.headR - 2} ry={10} fill={c} opacity={0.25} />
          <rect
            x={-d.headR - 4}
            y={d.headY - d.headR + 4}
            width={(d.headR + 4) * 2}
            height={4}
            rx={2}
            fill={c}
            opacity={0.45}
          />
        </>
      );
    case "shield":
      // Knight visor band across eyes
      return (
        <>
          <rect
            x={-d.headR + 3}
            y={d.headY - 6}
            width={(d.headR - 3) * 2}
            height={8}
            rx={4}
            fill={c}
            opacity={0.2}
          />
          <rect
            x={-d.headR + 6}
            y={d.headY - 3.5}
            width={(d.headR - 6) * 2}
            height={3}
            rx={1.5}
            fill={COLORS.white}
            opacity={0.1}
          />
        </>
      );
    case "realityCheck":
      // HUD visor extending beyond head + data dots
      return (
        <>
          <rect
            x={-d.headR - 3}
            y={d.headY - 6}
            width={(d.headR + 3) * 2}
            height={7}
            rx={3}
            fill={c}
            opacity={0.15}
          />
          <line
            x1={-d.headR - 3}
            y1={d.headY - 6}
            x2={d.headR + 3}
            y2={d.headY - 6}
            stroke={c}
            strokeWidth={1}
            opacity={0.5}
          />
          {/* Data dots on right edge */}
          <circle cx={d.headR - 2} cy={d.headY - 3} r={1} fill={c} opacity={0.8} />
          <circle cx={d.headR + 1} cy={d.headY - 3} r={1} fill={c} opacity={0.6} />
          <circle cx={d.headR + 4} cy={d.headY - 3} r={1} fill={c} opacity={0.4} />
        </>
      );
    default:
      return null;
  }
}

// ─── EYE ACCESSORIES (glasses, monocle — rendered on top of eyes) ────
function renderEyeAccessories(id: AgentId, d: Dims, c: string): React.ReactNode {
  const lensR = d.headR * 0.24;
  const eyeY = d.headY - 2;
  const leftEyeX = -d.headR * 0.3;
  const rightEyeX = d.headR * 0.3;

  switch (id) {
    case "translator":
      // Round glasses: two lens circles + bridge + temple arms
      return (
        <>
          <circle cx={leftEyeX} cy={eyeY} r={lensR} fill="none" stroke={COLORS.white} strokeWidth={1.2} opacity={0.65} />
          <circle cx={rightEyeX} cy={eyeY} r={lensR} fill="none" stroke={COLORS.white} strokeWidth={1.2} opacity={0.65} />
          {/* Bridge */}
          <line
            x1={leftEyeX + lensR}
            y1={eyeY}
            x2={rightEyeX - lensR}
            y2={eyeY}
            stroke={COLORS.white}
            strokeWidth={1}
            opacity={0.55}
          />
          {/* Temple arms */}
          <line
            x1={leftEyeX - lensR}
            y1={eyeY}
            x2={-d.headR + 2}
            y2={eyeY - 2}
            stroke={COLORS.white}
            strokeWidth={0.8}
            opacity={0.4}
          />
          <line
            x1={rightEyeX + lensR}
            y1={eyeY}
            x2={d.headR - 2}
            y2={eyeY - 2}
            stroke={COLORS.white}
            strokeWidth={0.8}
            opacity={0.4}
          />
        </>
      );
    case "valueMeter":
      // Monocle on right eye + chain
      return (
        <>
          <circle cx={rightEyeX} cy={eyeY} r={d.headR * 0.28} fill="none" stroke={c} strokeWidth={1.5} opacity={0.8} />
          <path
            d={`M${rightEyeX + d.headR * 0.28} ${eyeY} Q${d.headR + 2} ${d.headY + 8} ${d.headR - 2} ${d.headY + d.headR - 2}`}
            fill="none"
            stroke={c}
            strokeWidth={0.8}
            opacity={0.4}
          />
        </>
      );
    default:
      return null;
  }
}

// ─── BODY ACCESSORIES ────────────────────────────────────────────────
function renderBodyAccessories(id: AgentId, d: Dims, c: string): React.ReactNode {
  switch (id) {
    case "reinventor":
      // Tool belt across waist + gold buckle
      return (
        <>
          <rect x={-d.bodyW / 2 - 2} y={d.bodyTop + d.bodyH - 6} width={d.bodyW + 4} height={3} rx={1.5} fill={c} opacity={0.45} />
          <rect x={-2} y={d.bodyTop + d.bodyH - 7} width={4} height={5} rx={1} fill={COLORS.gold} opacity={0.6} />
          <rect x={-10} y={d.bodyTop + d.bodyH - 3} width={2} height={5} rx={1} fill={c} opacity={0.4} />
          <rect x={8} y={d.bodyTop + d.bodyH - 3} width={2} height={5} rx={1} fill={c} opacity={0.4} />
        </>
      );
    case "translator":
      // Document tab on left shoulder
      return (
        <>
          <rect x={-d.bodyW / 2 - 6} y={d.bodyTop + 2} width={8} height={12} rx={1} fill={c} opacity={0.3} />
          <line x1={-d.bodyW / 2 - 5} y1={d.bodyTop + 5} x2={-d.bodyW / 2} y2={d.bodyTop + 5} stroke={COLORS.white} strokeWidth={0.5} opacity={0.25} />
          <line x1={-d.bodyW / 2 - 5} y1={d.bodyTop + 8} x2={-d.bodyW / 2 - 1} y2={d.bodyTop + 8} stroke={COLORS.white} strokeWidth={0.5} opacity={0.25} />
        </>
      );
    case "shield":
      // Shoulder pauldrons
      return (
        <>
          <path
            d={`M${-d.bodyW / 2 - 2} ${d.bodyTop + 1} L${-d.bodyW / 2 - 10} ${d.bodyTop + 5} L${-d.bodyW / 2 - 8} ${d.bodyTop + 10} L${-d.bodyW / 2} ${d.bodyTop + 8} Z`}
            fill={c}
            opacity={0.4}
          />
          <path
            d={`M${d.bodyW / 2 + 2} ${d.bodyTop + 1} L${d.bodyW / 2 + 10} ${d.bodyTop + 5} L${d.bodyW / 2 + 8} ${d.bodyTop + 10} L${d.bodyW / 2} ${d.bodyTop + 8} Z`}
            fill={c}
            opacity={0.4}
          />
        </>
      );
    case "realityCheck":
      // Circuit trace lines on body surface
      return (
        <>
          <line x1={-d.bodyW / 2 + 3} y1={d.bodyTop + 4} x2={d.bodyW / 2 - 3} y2={d.bodyTop + 4} stroke={c} strokeWidth={0.8} opacity={0.3} />
          <line x1={-d.bodyW / 2 + 5} y1={d.bodyTop + 4} x2={-d.bodyW / 2 + 5} y2={d.bodyTop + 10} stroke={c} strokeWidth={0.8} opacity={0.3} />
          <line x1={d.bodyW / 2 - 5} y1={d.bodyTop + 4} x2={d.bodyW / 2 - 5} y2={d.bodyTop + 10} stroke={c} strokeWidth={0.8} opacity={0.3} />
          <circle cx={-d.bodyW / 2 + 5} cy={d.bodyTop + 10} r={1.5} fill={c} opacity={0.45} />
          <circle cx={d.bodyW / 2 - 5} cy={d.bodyTop + 10} r={1.5} fill={c} opacity={0.45} />
        </>
      );
    case "valueMeter":
      // Dashboard chest plate with gauge
      return (
        <>
          <rect
            x={-d.bodyW / 2 + 2}
            y={d.bodyTop + 2}
            width={d.bodyW - 4}
            height={d.bodyH - 4}
            rx={4}
            fill={c}
            opacity={0.06}
            stroke={c}
            strokeWidth={0.8}
            strokeOpacity={0.25}
          />
          <path
            d={`M-6 ${d.bodyTop + 5} A6 6 0 0 1 6 ${d.bodyTop + 5}`}
            fill="none"
            stroke={c}
            strokeWidth={1}
            opacity={0.35}
          />
          <line x1={0} y1={d.bodyTop + 5} x2={3} y2={d.bodyTop + 3} stroke={c} strokeWidth={1} opacity={0.45} />
        </>
      );
    default:
      return null;
  }
}

// ─── ARM TOOLS ───────────────────────────────────────────────────────
function renderArmTools(id: AgentId, d: Dims, c: string): React.ReactNode {
  switch (id) {
    case "reinventor":
      // Wrench in right hand
      return (
        <>
          <line x1={d.bodyW / 2 + 10} y1={d.bodyCenter - 3} x2={d.bodyW / 2 + 22} y2={d.bodyCenter - 10} stroke={c} strokeWidth={2} strokeLinecap="round" />
          <circle cx={d.bodyW / 2 + 23} cy={d.bodyCenter - 11} r={3} fill="none" stroke={c} strokeWidth={1.5} />
        </>
      );
    case "translator":
      // Pen in left hand
      return (
        <>
          <line x1={-d.bodyW / 2 - 5} y1={d.bodyCenter + 3} x2={-d.bodyW / 2 - 8} y2={d.bodyCenter + 14} stroke={c} strokeWidth={1.5} strokeLinecap="round" />
          <circle cx={-d.bodyW / 2 - 8} cy={d.bodyCenter + 15} r={1} fill={COLORS.white} opacity={0.6} />
        </>
      );
    case "shield":
      // Mini shield on left arm
      return (
        <rect
          x={-d.bodyW / 2 - 20}
          y={d.bodyCenter - 10}
          width={12}
          height={16}
          rx={3}
          fill={c}
          opacity={0.3}
          stroke={c}
          strokeWidth={1.2}
          strokeOpacity={0.6}
        />
      );
    case "realityCheck":
      // Scanner probe in right hand
      return (
        <>
          <line x1={d.bodyW / 2 + 10} y1={d.bodyCenter - 3} x2={d.bodyW / 2 + 20} y2={d.bodyCenter - 3} stroke={c} strokeWidth={2} strokeLinecap="round" />
          <circle cx={d.bodyW / 2 + 22} cy={d.bodyCenter - 3} r={2.5} fill={c} opacity={0.8} />
          <circle cx={d.bodyW / 2 + 22} cy={d.bodyCenter - 3} r={5} fill="none" stroke={c} strokeWidth={0.8} opacity={0.3} />
        </>
      );
    case "valueMeter":
      // Clipboard/tablet in left hand
      return (
        <>
          <rect
            x={-d.bodyW / 2 - 18}
            y={d.bodyCenter - 10}
            width={10}
            height={14}
            rx={2}
            fill={COLORS.purpleDarker}
            stroke={c}
            strokeWidth={1}
            opacity={0.6}
          />
          <line x1={-d.bodyW / 2 - 16} y1={d.bodyCenter - 6} x2={-d.bodyW / 2 - 11} y2={d.bodyCenter - 6} stroke={c} strokeWidth={0.7} opacity={0.4} />
          <line x1={-d.bodyW / 2 - 16} y1={d.bodyCenter - 3} x2={-d.bodyW / 2 - 12} y2={d.bodyCenter - 3} stroke={c} strokeWidth={0.7} opacity={0.4} />
          <rect x={-d.bodyW / 2 - 16} y={d.bodyCenter} width={4} height={2} rx={0.5} fill={c} opacity={0.5} />
        </>
      );
    default:
      return null;
  }
}

/** Render a small icon on the robot's chest panel */
function renderIcon(icon: AgentIcon, color: string): React.ReactNode {
  const s = 7; // half-size of icon
  switch (icon) {
    case "gear":
      return (
        <g>
          <circle cx={0} cy={0} r={s - 2} fill="none" stroke={color} strokeWidth={1.2} />
          <circle cx={0} cy={0} r={2} fill={color} />
        </g>
      );
    case "shield":
      return (
        <path
          d={`M0 ${-s} L${s} ${-s + 3} L${s} ${s - 2} L0 ${s} L${-s} ${s - 2} L${-s} ${-s + 3} Z`}
          fill="none"
          stroke={color}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      );
    case "chart":
      return (
        <g>
          <rect x={-s + 1} y={1} width={3} height={s - 1} fill={color} opacity={0.6} rx={1} />
          <rect x={-1.5} y={-2} width={3} height={s + 2} fill={color} opacity={0.8} rx={1} />
          <rect x={s - 4} y={-s + 2} width={3} height={s + s - 2} fill={color} rx={1} />
        </g>
      );
    case "document":
      return (
        <g>
          <rect x={-s + 1} y={-s + 1} width={s * 2 - 2} height={s * 2 - 2} rx={2} fill="none" stroke={color} strokeWidth={1} />
          <line x1={-s + 3} y1={-2} x2={s - 3} y2={-2} stroke={color} strokeWidth={0.8} />
          <line x1={-s + 3} y1={1} x2={s - 5} y2={1} stroke={color} strokeWidth={0.8} />
        </g>
      );
    case "circuit":
      return (
        <g>
          <circle cx={0} cy={0} r={2} fill={color} />
          <line x1={0} y1={-s + 1} x2={0} y2={-2} stroke={color} strokeWidth={1} />
          <line x1={0} y1={2} x2={0} y2={s - 1} stroke={color} strokeWidth={1} />
          <line x1={-s + 1} y1={0} x2={-2} y2={0} stroke={color} strokeWidth={1} />
          <line x1={2} y1={0} x2={s - 1} y2={0} stroke={color} strokeWidth={1} />
        </g>
      );
    default:
      return null;
  }
}
