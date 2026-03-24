import React from "react";
import { COLORS } from "../styles";

interface BadgeProps {
  x: number;
  y: number;
  text: string;
  color?: string;
  opacity?: number;
  fontSize?: number;
}

export const Badge: React.FC<BadgeProps> = ({
  x,
  y,
  text,
  color = COLORS.purple,
  opacity = 1,
  fontSize = 10,
}) => {
  const paddingX = 12;
  const paddingY = 6;
  const textLen = text.length * fontSize * 0.55;
  const w = textLen + paddingX * 2;
  const h = fontSize + paddingY * 2;

  return (
    <g opacity={opacity}>
      {/* Pill background */}
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
        ry={h / 2}
        fill={color}
        opacity={0.15}
      />
      {/* Pill border */}
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
        ry={h / 2}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={0.4}
      />
      {/* Text */}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={fontSize}
        fontWeight={600}
        letterSpacing="0.04em"
      >
        {text}
      </text>
    </g>
  );
};
