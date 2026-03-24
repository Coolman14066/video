import React from "react";
import { COLORS } from "../styles";

interface FlowArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress?: number;
  color?: string;
  width?: number;
  curved?: boolean;
  curveOffset?: number;
  arrowHead?: boolean;
  arrowSize?: number;
  pulseParticle?: boolean;
  pulseProgress?: number;
  opacity?: number;
}

function getQuadraticPoint(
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

function getQuadraticTangent(
  x1: number, y1: number,
  cx: number, cy: number,
  x2: number, y2: number,
  t: number
): number {
  const mt = 1 - t;
  const dx = 2 * mt * (cx - x1) + 2 * t * (x2 - cx);
  const dy = 2 * mt * (cy - y1) + 2 * t * (y2 - cy);
  return Math.atan2(dy, dx);
}

export const FlowArrow: React.FC<FlowArrowProps> = ({
  x1,
  y1,
  x2,
  y2,
  progress = 1,
  color = COLORS.purple,
  width = 1.5,
  curved = false,
  curveOffset = 60,
  arrowHead = false,
  arrowSize = 8,
  pulseParticle = false,
  pulseProgress = 0,
  opacity = 0.5,
}) => {
  // Control point for quadratic bezier (perpendicular offset at midpoint)
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;

  const pathD = curved
    ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`
    : `M ${x1} ${y1} L ${x2} ${y2}`;

  // Approximate path length for dasharray animation
  const pathLen = curved ? len * 1.2 : len;

  // Arrowhead at endpoint
  let arrowPoints = "";
  if (arrowHead && progress > 0.9) {
    const angle = curved
      ? getQuadraticTangent(x1, y1, cx, cy, x2, y2, 1)
      : Math.atan2(dy, dx);
    const ax = x2 - Math.cos(angle) * arrowSize;
    const ay = y2 - Math.sin(angle) * arrowSize;
    const perpX = Math.cos(angle + Math.PI / 2) * arrowSize * 0.5;
    const perpY = Math.sin(angle + Math.PI / 2) * arrowSize * 0.5;
    arrowPoints = `${x2},${y2} ${ax + perpX},${ay + perpY} ${ax - perpX},${ay - perpY}`;
  }

  // Pulse particle position along the path
  let particleX = 0;
  let particleY = 0;
  if (pulseParticle) {
    const clampedT = Math.max(0, Math.min(1, pulseProgress));
    if (curved) {
      const pt = getQuadraticPoint(x1, y1, cx, cy, x2, y2, clampedT);
      particleX = pt.x;
      particleY = pt.y;
    } else {
      particleX = x1 + (x2 - x1) * clampedT;
      particleY = y1 + (y2 - y1) * clampedT;
    }
  }

  return (
    <g opacity={opacity}>
      {/* Main path */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={pathLen}
        strokeDashoffset={pathLen * (1 - progress)}
      />

      {/* Arrowhead */}
      {arrowHead && progress > 0.9 && (
        <polygon
          points={arrowPoints}
          fill={color}
          opacity={Math.min(1, (progress - 0.9) * 10)}
        />
      )}

      {/* Pulse particle */}
      {pulseParticle && pulseProgress > 0 && pulseProgress < 1 && (
        <>
          <circle cx={particleX} cy={particleY} r={4} fill={color} opacity={0.9} />
          <circle cx={particleX} cy={particleY} r={8} fill={color} opacity={0.2} />
        </>
      )}
    </g>
  );
};
