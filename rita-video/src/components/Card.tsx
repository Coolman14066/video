import React from "react";
import { COLORS, LAYOUT } from "../styles";

interface CardProps {
  x: number;
  y: number;
  width?: number;
  height?: number;
  title?: string;
  subtitle?: string;
  headerColor?: string;
  variant?: "default" | "knowledge" | "deliverable" | "agent";
  opacity?: number;
  glowIntensity?: number;
  children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  x,
  y,
  width = LAYOUT.cardWidth,
  height = LAYOUT.cardHeight,
  title,
  subtitle,
  headerColor,
  variant = "default",
  opacity = 1,
  glowIntensity = 0.15,
  children,
}) => {
  const r = LAYOUT.cardRadius;
  const headerH = 46;
  const filterId = `card-glow-${x}-${y}`;

  const isDeliverable = variant === "deliverable";
  const isAgent = variant === "agent";

  const borderColor = isDeliverable
    ? COLORS.green
    : isAgent
    ? "rgba(161,0,255,0.2)"
    : COLORS.cardBorder;

  const bgColor = isDeliverable ? COLORS.greenDark : COLORS.cardBg;

  const resolvedHeaderColor = headerColor
    ? headerColor
    : isDeliverable
    ? COLORS.green
    : COLORS.purple;

  const glowColor = isDeliverable ? COLORS.greenGlow : COLORS.purpleGlow;

  return (
    <g opacity={opacity}>
      {/* Glow filter */}
      <defs>
        <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feFlood floodColor={glowColor} floodOpacity={glowIntensity} result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Card body */}
      <g filter={glowIntensity > 0 ? `url(#${filterId})` : undefined}>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={r}
          ry={r}
          fill={bgColor}
          stroke={borderColor}
          strokeWidth={1}
        />

        {/* Header strip (not for agent variant) */}
        {!isAgent && title && (
          <>
            <defs>
              <clipPath id={`card-header-clip-${x}-${y}`}>
                <rect x={x} y={y} width={width} height={headerH} rx={r} ry={r} />
                <rect x={x} y={y + r} width={width} height={headerH - r} />
              </clipPath>
            </defs>
            <rect
              x={x}
              y={y}
              width={width}
              height={headerH}
              clipPath={`url(#card-header-clip-${x}-${y})`}
              fill={resolvedHeaderColor}
              opacity={0.18}
            />
            {/* Header divider line */}
            <line
              x1={x}
              y1={y + headerH}
              x2={x + width}
              y2={y + headerH}
              stroke={borderColor}
              strokeWidth={0.5}
              opacity={0.5}
            />
          </>
        )}

        {/* Title text */}
        {title && (
          <text
            x={x + width / 2}
            y={isAgent ? y + 20 : y + headerH / 2 + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fill={COLORS.white}
            fontSize={isAgent ? 11 : 15}
            fontWeight={600}
            letterSpacing="0.04em"
          >
            {title}
          </text>
        )}

        {/* Subtitle text */}
        {subtitle && (
          <text
            x={x + width / 2}
            y={isAgent ? y + 36 : y + headerH + 20}
            textAnchor="middle"
            dominantBaseline="central"
            fill={COLORS.textSecondary}
            fontSize={11}
            fontWeight={400}
          >
            {subtitle}
          </text>
        )}

        {/* Child SVG elements rendered inside card body area */}
        {children && (
          <g transform={`translate(${x}, ${y + (isAgent ? 0 : headerH)})`}>
            {children}
          </g>
        )}
      </g>
    </g>
  );
};
