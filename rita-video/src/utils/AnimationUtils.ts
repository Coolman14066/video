import { spring, interpolate, Easing } from "remotion";
import type { SpringConfig } from "remotion";
import { SPRING_CONFIG, TIMING } from "../styles";

/**
 * Staggered spring entrance for array items.
 * Returns 0→1 spring value with per-item delay.
 */
export function staggeredSpring(
  frame: number,
  fps: number,
  index: number,
  config: SpringConfig = SPRING_CONFIG.gentle,
  baseDelay: number = 0,
  staggerDelay: number = TIMING.stagger
): number {
  return spring({
    fps,
    frame: frame - baseDelay - index * staggerDelay,
    config,
    durationInFrames: 30,
  });
}

/**
 * Clamped fade-in interpolation. Returns 0→1.
 */
export function fadeIn(
  frame: number,
  start: number,
  duration: number = TIMING.fadeIn
): number {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
}

/**
 * Clamped fade-out interpolation. Returns 1→0.
 */
export function fadeOut(
  frame: number,
  start: number,
  duration: number = TIMING.fadeIn
): number {
  return interpolate(frame, [start, start + duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
}

/**
 * Slide-in helper. Returns offset (e.g., 30→0 for translateY).
 */
export function slideIn(
  frame: number,
  start: number,
  fromOffset: number,
  duration: number = TIMING.slideIn
): number {
  return interpolate(frame, [start, start + duration], [fromOffset, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

/**
 * Polar to cartesian coordinate conversion.
 * Angle in degrees, 0° = right, 90° = bottom (standard math convention).
 */
export function polarToXY(
  cx: number,
  cy: number,
  angleDeg: number,
  radius: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

/**
 * Multi-phase animation progress.
 * Returns normalized progress for enter (0→1), hold, and exit (1→0) phases.
 */
export function phaseProgress(
  frame: number,
  enterStart: number,
  enterDuration: number,
  holdDuration: number,
  exitDuration: number
): { enter: number; hold: boolean; exit: number; visible: number } {
  const enterEnd = enterStart + enterDuration;
  const holdEnd = enterEnd + holdDuration;
  const exitEnd = holdEnd + exitDuration;

  const enter = interpolate(frame, [enterStart, enterEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hold = frame >= enterEnd && frame < holdEnd;

  const exit = interpolate(frame, [holdEnd, exitEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const visible = frame < holdEnd ? enter : exit;

  return { enter, hold, exit, visible };
}

/**
 * Gentle breathing oscillation for idle animations.
 * Returns a value oscillating around 1.0 (e.g., 0.98 to 1.02).
 */
export function breathe(
  frame: number,
  amplitude: number = 0.02,
  speed: number = 0.05,
  phase: number = 0
): number {
  return 1 + Math.sin(frame * speed + phase) * amplitude;
}
