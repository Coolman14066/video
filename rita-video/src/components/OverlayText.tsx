import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { COLORS, FONT } from "../styles";

interface OverlayTextProps {
  text: string;
  fadeInStart?: number;
  fadeInDuration?: number;
  fadeOutStart?: number;
  fadeOutDuration?: number;
  maxOpacity?: number;
  position?: "top" | "bottom";
}

export const OverlayText: React.FC<OverlayTextProps> = ({
  text,
  fadeInStart = 0,
  fadeInDuration = 15,
  fadeOutStart,
  fadeOutDuration = 15,
  maxOpacity = 0.7,
  position = "top",
}) => {
  const frame = useCurrentFrame();

  const fadeInOpacity = interpolate(
    frame,
    [fadeInStart, fadeInStart + fadeInDuration],
    [0, maxOpacity],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const fadeOutOpacity =
    fadeOutStart !== undefined
      ? interpolate(
          frame,
          [fadeOutStart, fadeOutStart + fadeOutDuration],
          [maxOpacity, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.in(Easing.cubic),
          }
        )
      : maxOpacity;

  const opacity = Math.min(fadeInOpacity, fadeOutOpacity);

  const translateY = interpolate(
    frame,
    [fadeInStart, fadeInStart + fadeInDuration],
    [12, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <div
      style={{
        position: "absolute",
        ...(position === "top" ? { top: 40 } : { bottom: 40 }),
        left: 0,
        right: 0,
        fontSize: 30,
        color: COLORS.white,
        letterSpacing: "0.08em",
        textTransform: "uppercase" as const,
        fontWeight: 400,
        fontFamily: FONT.family,
        textAlign: "center" as const,
        opacity,
        transform: `translateY(${translateY}px)`,
        textShadow: "0 2px 20px rgba(161,0,255,0.3)",
      }}
    >
      {text}
    </div>
  );
};
