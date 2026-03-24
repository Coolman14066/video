import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import { COLORS, FONT } from "../styles";

/**
 * Scene 5 — The Factory Loop in Motion (300 frames / 10s)
 *
 * Per the brief: A large glowing circular loop with numbered stage nodes.
 * Each node lights up sequentially as an activation pulse passes through.
 * While Process 1 is mid-flight, Process 2 enters at Node 1 — then Process 3.
 * Multiple tokens orbit simultaneously showing continuous parallel flow.
 * The "3 pods, 3-4 processes in flight" message is the scene subtitle;
 * the visual proof is the staggered tokens moving through the loop.
 */

/* ── Helpers ── */
function polar(cx: number, cy: number, deg: number, r: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
}

/* ── Layout ── */
const CX = 960;
const CY = 510;
const R = 310;
const NR = 48;
const CIRC = 2 * Math.PI * R;

/* ── Stage data ── */
interface Stage {
  n: number;
  label: string;
  desc: string[];
  angle: number;
  side: "L" | "R";
  color: string;
}

const STAGES: Stage[] = [
  {
    n: 1,
    label: "Discovery",
    desc: ["Design exit-ready processes", "aligned to target architecture"],
    angle: 180,
    side: "L",
    color: COLORS.purple,
  },
  {
    n: 2,
    label: "Risk & Control",
    desc: ["Embed risk & control requirements", "into process design"],
    angle: 240,
    side: "L",
    color: COLORS.purple,
  },
  {
    n: 3,
    label: "Process Modeling",
    desc: ["Build target state process maps", "in Signavio (BPMN)"],
    angle: 300,
    side: "R",
    color: COLORS.purple,
  },
  {
    n: 4,
    label: "Product Brief",
    desc: ["Translate designs into structured", "product briefs for sign-off"],
    angle: 0,
    side: "R",
    color: COLORS.purple,
  },
  {
    n: 5,
    label: "Governance",
    desc: ["Client governance", "approval checkpoint"],
    angle: 60,
    side: "R",
    color: COLORS.green,
  },
  {
    n: 6,
    label: "Eng. Handoff",
    desc: ["Translate into traceable Jira", "work packages for execution"],
    angle: 120,
    side: "L",
    color: COLORS.purple,
  },
];

/* ── Timing ── */
const PULSE_START = 50;
const DEG_PER_FRAME = 2.4; // activation pass speed
const ACTIVATE_DUR = 14;
const ORBIT_SPEED = 3.0; // post-activation speed

/** Frame when the activation pulse reaches stage i */
function hitFrame(i: number): number {
  const travel = (STAGES[i].angle - 180 + 360) % 360;
  return PULSE_START + travel / DEG_PER_FRAME;
}

const ALL_LIT = hitFrame(5) + 20; // ~frame 195

/**
 * Process tokens — staggered entry to show parallel flow.
 * Token 1 = the activation pulse. Token 2 enters when T1 hits stage 3.
 * Token 3 enters when T2 nears stage 3. This visually demonstrates
 * "3 pods, 3-4 processes in flight" — no label needed.
 */
const PROCESS_TOKENS = [
  { start: PULSE_START, color: COLORS.purple, glowColor: COLORS.purple },
  { start: 100, color: COLORS.purpleLight, glowColor: COLORS.purpleLight },
  { start: 155, color: COLORS.green, glowColor: COLORS.green },
];

/** Compute the angle of a process token at a given frame */
function tokenAngle(startFrame: number, frame: number): number {
  if (frame < startFrame) return -9999;
  const elapsed = frame - startFrame;
  // Constant speed during activation phase, slightly faster after
  if (frame <= ALL_LIT) {
    return 180 + elapsed * DEG_PER_FRAME;
  }
  const beforeDeg = Math.max(0, ALL_LIT - startFrame) * DEG_PER_FRAME;
  const afterElapsed = frame - ALL_LIT;
  return 180 + beforeDeg + afterElapsed * ORBIT_SPEED;
}

/* ══════════════════════════════════════════════════════ */
export const Scene5FactoryLoop: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ─── Title ─── */
  const tIn = interpolate(f, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tSlide = interpolate(tIn, [0, 1], [20, 0]);

  /* ─── Track draw-on ─── */
  const trackDraw = interpolate(f, [8, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  /* ─── Bright trail filling behind the activation pulse ─── */
  const totalPulseDeg = (() => {
    if (f < PULSE_START) return 0;
    const elapsed = f - PULSE_START;
    const firstPassDeg = 300;
    const firstPassFrames = firstPassDeg / DEG_PER_FRAME;
    if (elapsed <= firstPassFrames) return elapsed * DEG_PER_FRAME;
    return firstPassDeg + (elapsed - firstPassFrames) * ORBIT_SPEED;
  })();
  const trackFill = Math.min(1, totalPulseDeg / 360);

  /* ─── Activation pulse (Token 1 special rendering) ─── */
  const pulseAng = tokenAngle(PULSE_START, f);
  const pulseVis = f >= PULSE_START;
  const pp = pulseVis ? polar(CX, CY, pulseAng, R) : { x: 0, y: 0 };
  // Activation pulse shrinks and transitions to a regular token after all stages lit
  const pulseScale = f > ALL_LIT
    ? interpolate(f, [ALL_LIT, ALL_LIT + 18], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  /* ─── "Alive" flash when loop completes ─── */
  const aliveFlash = interpolate(
    f,
    [ALL_LIT, ALL_LIT + 6, ALL_LIT + 22],
    [0, 0.3, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id="f5g" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="f5pg" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="14" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="f5b" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="22" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ═══════════════ TITLE ═══════════════ */}
        <g opacity={tIn} transform={`translate(0,${tSlide})`}>
          <text
            x={CX}
            y={75}
            textAnchor="middle"
            fill={COLORS.white}
            fontSize={38}
            fontWeight={700}
            letterSpacing="0.02em"
          >
            The Factory Loop
          </text>
          <line
            x1={CX - 90}
            y1={93}
            x2={CX + 90}
            y2={93}
            stroke={COLORS.purple}
            strokeWidth={3}
            opacity={0.5}
            strokeLinecap="round"
          />
          <text
            x={CX}
            y={118}
            textAnchor="middle"
            fill={COLORS.textSecondary}
            fontSize={18}
            fontWeight={400}
          >
            Continuous flow — 3 pods, 3–4 processes in flight
          </text>
        </g>

        {/* ═══════════════ LOOP TRACK — dim base ═══════════════ */}
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke={COLORS.purple}
          strokeWidth={2}
          opacity={0.1 * trackDraw}
        />

        {/* ═══════════════ LOOP TRACK — draw-on line ═══════════════ */}
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke={COLORS.purple}
          strokeWidth={2.5}
          opacity={0.3}
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - trackDraw)}
          transform={`rotate(180,${CX},${CY})`}
          strokeLinecap="round"
        />

        {/* ═══════════════ LOOP TRACK — bright fill behind pulse ═══════════════ */}
        {trackFill > 0 && (
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={COLORS.purple}
            strokeWidth={4}
            opacity={0.55}
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - trackFill)}
            transform={`rotate(180,${CX},${CY})`}
            strokeLinecap="round"
            filter="url(#f5g)"
          />
        )}

        {/* ═══════════════ ALIVE FLASH ═══════════════ */}
        {aliveFlash > 0 && (
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={COLORS.purple}
            strokeWidth={8}
            opacity={aliveFlash}
            filter="url(#f5b)"
          />
        )}

        {/* ═══════════════ DIRECTION CHEVRONS ═══════════════ */}
        {trackDraw > 0.97 &&
          [15, 75, 135, 195, 255, 315].map((a) => {
            const p = polar(CX, CY, a, R);
            const tRad = ((a + 90) * Math.PI) / 180;
            const sz = 7;
            const x1 =
              p.x - Math.cos(tRad) * sz * 0.5 + Math.sin(tRad) * sz * 0.6;
            const y1 =
              p.y - Math.sin(tRad) * sz * 0.5 - Math.cos(tRad) * sz * 0.6;
            const x2 = p.x + Math.cos(tRad) * sz;
            const y2 = p.y + Math.sin(tRad) * sz;
            const x3 =
              p.x - Math.cos(tRad) * sz * 0.5 - Math.sin(tRad) * sz * 0.6;
            const y3 =
              p.y - Math.sin(tRad) * sz * 0.5 + Math.cos(tRad) * sz * 0.6;
            return (
              <polyline
                key={a}
                points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
                fill="none"
                stroke={COLORS.purple}
                strokeWidth={1.5}
                opacity={0.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

        {/* ═══════════════ STAGE NODES ═══════════════ */}
        {STAGES.map((st, i) => {
          const p = polar(CX, CY, st.angle, R);

          /* Entrance — dim ghost appearance with stagger */
          const ent = spring({
            fps,
            frame: f - 20 - i * 4,
            config: { damping: 16, stiffness: 100, mass: 0.8 },
            durationInFrames: 25,
          });

          /* Activation — pulse reaches this stage */
          const hf = hitFrame(i);
          const act = interpolate(f, [hf, hf + ACTIVATE_DUR], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          /* Burst ring expanding on activation */
          const burstT = interpolate(f, [hf, hf + 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const showBurst = f >= hf && f < hf + 22;

          /* Breathing glow after fully activated */
          const breathe =
            act > 0.95
              ? 0.5 + 0.5 * Math.sin(f * 0.065 + i * 1.7)
              : 0;

          /* Re-glow when any process token passes nearby */
          let tokenNearby = false;
          for (const tk of PROCESS_TOKENS) {
            const ta = tokenAngle(tk.start, f);
            if (ta < -999) continue;
            const diff = Math.abs(((ta - st.angle + 540) % 360) - 180);
            if (diff < 15) {
              tokenNearby = true;
              break;
            }
          }
          const proximityGlow =
            act > 0.9 && tokenNearby
              ? 0.4 + 0.3 * Math.sin(f * 0.12)
              : 0;

          /* Visual states */
          const scale = interpolate(ent, [0, 1], [0.3, 1]);
          const baseOp = interpolate(ent, [0, 1], [0, 1]);
          const strokeOp = interpolate(act, [0, 1], [0.18, 0.95]);
          const strokeW = interpolate(act, [0, 1], [2, 3.5]);
          const fillOp = interpolate(act, [0, 1], [0.02, 0.22]);
          const numFill = act > 0.5 ? COLORS.white : st.color;
          const numOp = interpolate(act, [0, 1], [0.2, 1]);
          const labelFill =
            act > 0.5 ? COLORS.white : COLORS.textMuted;
          const labelOp = interpolate(act, [0, 1], [0.15, 1]);
          const descOp = interpolate(act, [0, 1], [0, 1]);

          /* Description positioning */
          const isL = st.side === "L";
          const dX = p.x + (isL ? -(NR + 22) : NR + 22);
          const dAnchor: "end" | "start" = isL ? "end" : "start";

          return (
            <g key={i} opacity={baseOp}>
              {/* Burst ring */}
              {showBurst && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={NR + 8 + burstT * 50}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={3.5 * (1 - burstT)}
                  opacity={0.6 * (1 - burstT)}
                  filter="url(#f5b)"
                />
              )}

              {/* Glow halo (steady after activation) */}
              {act > 0.95 && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={NR + 10}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={2}
                  opacity={0.25 * breathe + proximityGlow}
                  filter="url(#f5g)"
                />
              )}

              {/* Node (scaled entrance) */}
              <g
                transform={`translate(${p.x},${p.y}) scale(${scale}) translate(${-p.x},${-p.y})`}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={NR}
                  fill={st.color}
                  opacity={fillOp}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={NR}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={strokeW}
                  opacity={strokeOp}
                />
                <text
                  x={p.x}
                  y={p.y + 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={numFill}
                  fontSize={28}
                  fontWeight={700}
                  opacity={numOp}
                >
                  {st.n}
                </text>
                {st.n === 5 && act > 0.8 && (
                  <g transform={`translate(${p.x},${p.y + 15})`}>
                    <path
                      d="M-7 0L-2 5L7-5"
                      fill="none"
                      stroke={COLORS.green}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={interpolate(act, [0.8, 1], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      })}
                    />
                  </g>
                )}
              </g>

              {/* Label */}
              <text
                x={p.x}
                y={p.y + NR + 24}
                textAnchor="middle"
                fill={labelFill}
                fontSize={17}
                fontWeight={700}
                opacity={labelOp}
                letterSpacing="0.03em"
              >
                {st.label}
              </text>

              {/* Description (appears on activation) */}
              {descOp > 0.01 && (
                <g opacity={descOp}>
                  <circle
                    cx={p.x + (isL ? -(NR + 4) : NR + 4)}
                    cy={p.y}
                    r={2.5}
                    fill={st.color}
                    opacity={0.45}
                  />
                  {st.desc.map((line, li) => (
                    <text
                      key={li}
                      x={dX}
                      y={p.y - 6 + li * 21}
                      textAnchor={dAnchor}
                      fill={COLORS.textSecondary}
                      fontSize={16}
                      fontWeight={400}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              )}
            </g>
          );
        })}

        {/* ═══════════════ ACTIVATION PULSE (Token 1 — special bright rendering) ═══════════════ */}
        {pulseVis && pulseScale > 0 && (
          <g opacity={pulseScale}>
            {/* Comet trail */}
            {[1, 2, 3, 4, 5, 6, 7].map((t) => {
              const a = pulseAng - t * 4.5;
              const tp = polar(CX, CY, a, R);
              const r = Math.max(1, 9 - t);
              const op = Math.max(0, 0.35 - t * 0.04);
              return (
                <circle
                  key={t}
                  cx={tp.x}
                  cy={tp.y}
                  r={r}
                  fill={COLORS.purple}
                  opacity={op}
                />
              );
            })}
            <circle
              cx={pp.x}
              cy={pp.y}
              r={22}
              fill={COLORS.purple}
              opacity={0.15}
              filter="url(#f5pg)"
            />
            <circle
              cx={pp.x}
              cy={pp.y}
              r={11}
              fill={COLORS.white}
              opacity={0.8}
              filter="url(#f5g)"
            />
            <circle cx={pp.x} cy={pp.y} r={5} fill={COLORS.white} opacity={1} />
          </g>
        )}

        {/* ═══════════════ PROCESS TOKENS (parallel flow — the visual proof of "3 pods") ═══════════════ */}
        {PROCESS_TOKENS.map((tk, i) => {
          if (f < tk.start) return null;

          const ang = tokenAngle(tk.start, f);
          const pos = polar(CX, CY, ang, R);

          // Fade in over 15 frames
          const fadeIn = interpolate(f, [tk.start, tk.start + 15], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          // Token 1 uses the bright pulse during activation, so only show
          // as a regular token after the pulse fades
          const isToken1 = i === 0;
          const regularOp = isToken1
            ? interpolate(f, [ALL_LIT, ALL_LIT + 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : fadeIn;

          if (regularOp < 0.01) return null;

          // Comet trail (3 dots)
          const trail = [1, 2, 3].map((t) => {
            const ta = ang - t * 4;
            return polar(CX, CY, ta, R);
          });

          return (
            <g key={i} opacity={regularOp}>
              {trail.map((tp, ti) => (
                <circle
                  key={ti}
                  cx={tp.x}
                  cy={tp.y}
                  r={Math.max(1, 5 - ti * 1.2)}
                  fill={tk.color}
                  opacity={0.3 - ti * 0.07}
                />
              ))}
              {/* Orb */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={9}
                fill={tk.color}
                opacity={0.85}
              />
              {/* Glow halo */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={16}
                fill={tk.color}
                opacity={0.15}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
