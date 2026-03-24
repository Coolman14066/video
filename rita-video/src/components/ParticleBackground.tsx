import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLORS } from "../styles";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  layer: "far" | "near";
}

interface ParticleBackgroundProps {
  tint?: string;
  intensity?: "low" | "normal" | "high";
}

const FAR_COUNT = 40;
const NEAR_COUNT = 20;
const CONNECTION_DIST = 200;
const MAX_CONNECTIONS = 30;

function generateParticles(): Particle[] {
  const particles: Particle[] = [];

  // Far layer: small, slow, dim
  for (let i = 0; i < FAR_COUNT; i++) {
    particles.push({
      x: random(`far-x-${i}`) * 1920,
      y: random(`far-y-${i}`) * 1080,
      vx: (random(`far-vx-${i}`) - 0.5) * 0.25,
      vy: (random(`far-vy-${i}`) - 0.5) * 0.25,
      r: random(`far-r-${i}`) * 1 + 0.5,
      opacity: random(`far-o-${i}`) * 0.1 + 0.05,
      layer: "far",
    });
  }

  // Near layer: larger, brighter
  for (let i = 0; i < NEAR_COUNT; i++) {
    particles.push({
      x: random(`near-x-${i}`) * 1920,
      y: random(`near-y-${i}`) * 1080,
      vx: (random(`near-vx-${i}`) - 0.5) * 0.6,
      vy: (random(`near-vy-${i}`) - 0.5) * 0.6,
      r: random(`near-r-${i}`) * 1.5 + 1.5,
      opacity: random(`near-o-${i}`) * 0.2 + 0.1,
      layer: "near",
    });
  }

  return particles;
}

const PARTICLES = generateParticles();

const ParticleBackgroundInner: React.FC<ParticleBackgroundProps> = ({
  tint,
  intensity = "normal",
}) => {
  const frame = useCurrentFrame();
  const color = tint || COLORS.purple;
  const mult = intensity === "low" ? 0.5 : intensity === "high" ? 1.5 : 1;

  // Calculate positions for this frame
  const positions = PARTICLES.map((p) => {
    let px = p.x + p.vx * frame;
    let py = p.y + p.vy * frame;
    px = ((px % 1920) + 1920) % 1920;
    py = ((py % 1080) + 1080) % 1080;
    return { ...p, px, py };
  });

  // Near-layer particles for connection lines
  const nearParticles = positions.filter((p) => p.layer === "near");

  // Build connection lines (capped at MAX_CONNECTIONS)
  const connections: Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }> = [];
  for (let i = 0; i < nearParticles.length && connections.length < MAX_CONNECTIONS; i++) {
    for (let j = i + 1; j < nearParticles.length && connections.length < MAX_CONNECTIONS; j++) {
      const dx = nearParticles[i].px - nearParticles[j].px;
      const dy = nearParticles[i].py - nearParticles[j].py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONNECTION_DIST) {
        connections.push({
          x1: nearParticles[i].px,
          y1: nearParticles[i].py,
          x2: nearParticles[j].px,
          y2: nearParticles[j].py,
          opacity: (1 - dist / CONNECTION_DIST) * 0.08,
        });
      }
    }
  }

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Radial vignette */}
        <defs>
          <radialGradient id="vignette" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="100%" stopColor={COLORS.bg} stopOpacity={0.4} />
          </radialGradient>
        </defs>

        {/* Connection lines */}
        {connections.map((c, i) => (
          <line
            key={`conn-${i}`}
            x1={c.x1}
            y1={c.y1}
            x2={c.x2}
            y2={c.y2}
            stroke={color}
            strokeWidth={0.5}
            opacity={c.opacity * mult}
          />
        ))}

        {/* Particles */}
        {positions.map((p, i) => (
          <circle
            key={i}
            cx={p.px}
            cy={p.py}
            r={p.r}
            fill={color}
            opacity={p.opacity * mult}
          />
        ))}

        {/* Vignette overlay */}
        <rect width={1920} height={1080} fill="url(#vignette)" />
      </svg>
    </AbsoluteFill>
  );
};

export const ParticleBackground = React.memo(ParticleBackgroundInner);
