import React from "react";
import { staticFile } from "remotion";
import { COLORS } from "../styles";

/**
 * Circular portrait component for character images.
 *
 * Renders a JPEG image clipped to a circle with an accent-colored ring border.
 * Uses per-character face centering to ensure the face is properly framed.
 *
 * Math:
 *   displayH = 2 * radius * zoom  (taller than circle = room to position face)
 *   displayW = displayH * aspectRatio
 *   imgX = cx - faceCenterX * displayW  (shift so face center aligns with circle center)
 *   imgY = cy - faceCenterY * displayH
 */

type CharacterPortraitProps = {
  x: number;
  y: number;
  radius: number;
  imageName: string;
  accentColor: string;
  id: string;
  faceCenterX?: number;
  faceCenterY?: number;
  zoom?: number;
  aspectRatio?: number;
  ringWidth?: number;
  ringOpacity?: number;
  glowRadius?: number;
  glowOpacity?: number;
  opacity?: number;
  label?: string;
  labelOpacity?: number;
};

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({
  x,
  y,
  radius,
  imageName,
  accentColor,
  id,
  faceCenterX = 0.5,
  faceCenterY = 0.4,
  zoom = 1.8,
  aspectRatio = 1024 / 559,
  ringWidth = 3,
  ringOpacity = 0.8,
  glowRadius = 0,
  glowOpacity = 0,
  opacity = 1,
  label,
  labelOpacity = 1,
}) => {
  const displayH = 2 * radius * zoom;
  const displayW = displayH * aspectRatio;
  const imgX = x - faceCenterX * displayW;
  const imgY = y - faceCenterY * displayH;
  const clipId = `portrait-clip-${id}`;

  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={clipId}>
          <circle cx={x} cy={y} r={radius} />
        </clipPath>
      </defs>

      {/* L2 hero glow behind portrait */}
      {glowRadius > 0 && glowOpacity > 0 && (
        <circle cx={x} cy={y} r={glowRadius} fill={accentColor} opacity={glowOpacity} />
      )}

      {/* Portrait image, clipped to circle */}
      <image
        href={staticFile(`characters/${imageName}`)}
        x={imgX}
        y={imgY}
        width={displayW}
        height={displayH}
        clipPath={`url(#${clipId})`}
        preserveAspectRatio="none"
      />

      {/* Accent ring border */}
      <circle
        cx={x}
        cy={y}
        r={radius}
        fill="none"
        stroke={accentColor}
        strokeWidth={ringWidth}
        opacity={ringOpacity}
      />

      {/* Inner highlight edge */}
      <circle
        cx={x}
        cy={y}
        r={radius - ringWidth}
        fill="none"
        stroke={COLORS.white}
        strokeWidth={0.5}
        opacity={0.08}
      />

      {/* Label below portrait */}
      {label && (
        <text
          x={x}
          y={y + radius + 22}
          textAnchor="middle"
          fill={COLORS.textSecondary}
          fontSize={14}
          fontWeight={600}
          letterSpacing="0.08em"
          opacity={labelOpacity}
        >
          {label}
        </text>
      )}
    </g>
  );
};

/**
 * Pre-defined crop configurations for each character.
 * faceCenterX/Y: where the face center is as a fraction of image dimensions (0-1).
 * zoom: how much to zoom in (higher = tighter on face).
 */
export const CHARACTER_CROPS = {
  rita: {
    imageName: "rita_woman.jpeg",
    faceCenterX: 0.5,   // nose bridge — face centered in image
    faceCenterY: 0.42,   // head center at ~33% from top
    zoom: 1.22,          // show head + upper shoulders, not too tight
    aspectRatio: 1024 / 559,
  },
  reinventor: {
    imageName: "reinventor_man.jpeg",
    faceCenterX: 0.5,   // face slightly left of image center
    faceCenterY: 0.42,   // head center at ~32% from top
    zoom: 1.22,          // pulled back — messy hair needs room
    aspectRatio: 1024 / 559,
  },
  translator: {
    imageName: "translator_woman.jpeg",
    faceCenterX: 0.5,   // face slightly left of image center
    faceCenterY: 0.42,   // head at ~30% from top (bob cut)
    zoom: 1.22,          // pulled back to show full head + haircut
    aspectRatio: 1024 / 559,
  },
  shield: {
    imageName: "shield_man.jpeg",
    faceCenterX: 0.5,   // face roughly centered
    faceCenterY: 0.42,   // already a close-up, face lower in frame
    zoom: 1.2,           // no extra zoom — source is already tight
    aspectRatio: 1024 / 559,
  },
} as const;
