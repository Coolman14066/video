import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../styles";

interface GlowCircleProps {
  cx: number;
  cy: number;
  r: number;
  color?: string;
  pulseSpeed?: number;
  pulseRange?: [number, number];
  strokeWidth?: number;
  filled?: boolean;
  fillOpacity?: number;
  opacity?: number;
}

export const GlowCircle: React.FC<GlowCircleProps> = ({
  cx,
  cy,
  r,
  color = COLORS.purple,
  pulseSpeed = 0.06,
  pulseRange = [0.15, 0.35],
  strokeWidth = 2,
  filled = false,
  fillOpacity = 0.1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const pulse =
    pulseRange[0] +
    (pulseRange[1] - pulseRange[0]) * (0.5 + 0.5 * Math.sin(frame * pulseSpeed));

  return (
    <g opacity={opacity}>
      {/* Outer glow */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 1.3}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={pulse * 0.5}
      />
      {/* Main ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={filled ? color : "none"}
        fillOpacity={filled ? fillOpacity : 0}
        stroke={color}
        strokeWidth={strokeWidth}
        opacity={pulse + 0.3}
      />
      {/* Inner fill glow */}
      {filled && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.6}
          fill={color}
          opacity={pulse * 0.8}
        />
      )}
    </g>
  );
};
