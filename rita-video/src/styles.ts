// Rita Video - Shared Design Tokens
// Colors from the PDF brief: Dark background, Accenture purple + green accents

export const COLORS = {
  bg: "#0a0a0f",
  purple: "#A100FF",
  purpleLight: "#d580ff",
  purpleDark: "#1a0535",
  purpleDarker: "#16051e",
  purplePanel: "#12002a",
  purpleMuted: "#0f0420",
  purpleGlow: "rgba(161,0,255,0.3)",
  purpleSoft: "rgba(161,0,255,0.12)",
  green: "#00C48C",
  greenDark: "#001a10",
  greenGlow: "rgba(0,196,140,0.3)",
  gold: "#FFD700",
  goldSoft: "rgba(255,215,0,0.15)",
  white: "#ffffff",
  cardBg: "#110022",
  cardBorder: "rgba(161,0,255,0.35)",
  surfaceElevated: "#1a0a2e",
  textPrimary: "#ffffff",
  textSecondary: "rgba(255,255,255,0.72)",
  textMuted: "rgba(255,255,255,0.55)",
  textDim: "rgba(255,255,255,0.35)",
  textFaint: "rgba(255,255,255,0.2)",
} as const;

export const FONT = {
  family: "'Segoe UI', system-ui, sans-serif",
} as const;

// Video dimensions
export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

// Scene durations in frames (at 30fps)
// Scene 1: 5s, Scene 2: 7s, Scene 3: 6s, Scene 4: 6s, Scene 5: 10s, Scene 6: 6s = 40s total
export const SCENE_FRAMES = {
  scene1: 150,   // 5 seconds
  scene2: 210,   // 7 seconds
  scene3: 180,   // 6 seconds
  scene4: 180,   // 6 seconds
  scene5: 300,   // 10 seconds
  scene6: 180,   // 6 seconds
} as const;

export const TOTAL_FRAMES =
  SCENE_FRAMES.scene1 +
  SCENE_FRAMES.scene2 +
  SCENE_FRAMES.scene3 +
  SCENE_FRAMES.scene4 +
  SCENE_FRAMES.scene5 +
  SCENE_FRAMES.scene6; // 1200 frames = 40 seconds

// Layout constants
export const LAYOUT = {
  centerX: 960,
  centerY: 540,
  safeMargin: 80,
  cardWidth: 280,
  cardHeight: 180,
  cardRadius: 16,
  cardPadding: 24,
} as const;

// Spring presets (replace damping:200 everywhere with these organic configs)
export const SPRING_CONFIG = {
  gentle: { damping: 14, stiffness: 80, mass: 1 },
  snappy: { damping: 18, stiffness: 120, mass: 0.8 },
  slow: { damping: 20, stiffness: 60, mass: 1.2 },
  bounce: { damping: 10, stiffness: 100, mass: 1 },
} as const;

// Animation timing constants
export const TIMING = {
  stagger: 8,
  fadeIn: 15,
  slideIn: 20,
} as const;

// Per-agent accent colors
export const AGENT_COLORS = {
  reinventor: "#C850FF",
  translator: "#8B5CF6",
  shield: "#7C3AED",
  realityCheck: "#FF6B6B",
  valueMeter: "#FFD700",
} as const;

// Typography scale
export const TYPE = {
  hero: { size: 48, weight: 700 },
  h1: { size: 34, weight: 700 },
  h2: { size: 24, weight: 600 },
  h3: { size: 18, weight: 600 },
  body: { size: 15, weight: 400 },
  caption: { size: 12, weight: 500, letterSpacing: "0.06em", textTransform: "uppercase" as const },
  label: { size: 10, weight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const },
} as const;
