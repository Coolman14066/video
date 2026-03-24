import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, TYPE } from "../styles";

interface StageNodeProps {
  cx: number;
  cy: number;
  number: number;
  label: string;
  description?: string;
  color?: string;
  active?: boolean;
  opacity?: number;
  descriptionSide?: "left" | "right";
  showCheckmark?: boolean;
}

export const StageNode: React.FC<StageNodeProps> = ({
  cx,
  cy,
  number,
  label,
  description,
  color = COLORS.purple,
  active = false,
  opacity = 1,
  descriptionSide = "right",
  showCheckmark = false,
}) => {
  const frame = useCurrentFrame();
  const r = 38;
  const activeGlow = active
    ? 0.6 + 0.3 * Math.sin(frame * 0.08)
    : 0;

  const isLeft = descriptionSide === "left";
  const descX = isLeft ? cx - r - 20 : cx + r + 20;
  const textAnchor = isLeft ? "end" : "start";
  const lineEndX = isLeft ? cx - r - 8 : cx + r + 8;

  return (
    <g opacity={opacity}>
      {/* Active glow ring */}
      {active && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 8}
          fill="none"
          stroke={color}
          strokeWidth={2}
          opacity={activeGlow}
        />
      )}

      {/* Main circle */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={COLORS.bg}
        stroke={color}
        strokeWidth={2.5}
      />

      {/* Inner fill */}
      <circle
        cx={cx}
        cy={cy}
        r={r - 4}
        fill={color}
        opacity={0.1}
      />

      {/* Number */}
      <text
        x={cx}
        y={cy - 2}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={TYPE.h2.size}
        fontWeight={TYPE.h2.weight}
      >
        {number}
      </text>

      {/* Checkmark icon for Governance node */}
      {showCheckmark && (
        <g transform={`translate(${cx}, ${cy + 14})`}>
          <path
            d="M -6 0 L -2 4 L 6 -4"
            fill="none"
            stroke={COLORS.green}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Label below circle */}
      <text
        x={cx}
        y={cy + r + 18}
        textAnchor="middle"
        fill={COLORS.textSecondary}
        fontSize={TYPE.caption.size}
        fontWeight={TYPE.caption.weight}
        letterSpacing={TYPE.caption.letterSpacing}
      >
        {label}
      </text>

      {/* Description text + connecting line */}
      {description && (
        <>
          {/* Small connecting line */}
          <line
            x1={isLeft ? cx - r : cx + r}
            y1={cy}
            x2={lineEndX}
            y2={cy}
            stroke={color}
            strokeWidth={0.5}
            opacity={0.3}
          />

          {/* Description text (word-wrapped manually into lines) */}
          {wrapText(description, 28).map((line, i) => (
            <text
              key={i}
              x={descX}
              y={cy - 10 + i * 16}
              textAnchor={textAnchor}
              fill={COLORS.textDim}
              fontSize={TYPE.body.size - 2}
              fontWeight={TYPE.body.weight}
            >
              {line}
            </text>
          ))}
        </>
      )}
    </g>
  );
};

/** Simple word wrap for SVG text */
function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if ((currentLine + " " + word).trim().length > maxCharsPerLine && currentLine) {
      lines.push(currentLine.trim());
      currentLine = word;
    } else {
      currentLine += " " + word;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }
  return lines;
}
