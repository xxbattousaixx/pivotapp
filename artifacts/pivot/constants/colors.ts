/**
 * Pivot — design tokens.
 *
 * Aesthetic: Cowboy Bebop — deep space western. Jazz-noir energy.
 * Deep midnight black backdrop, amber/brass as the primary warm accent,
 * electric cyan for health, dusty violet for mind, blood-orange spark.
 */

const PALETTE = {
  // Backgrounds — deep space
  ink: "#040810",
  inkElevated: "#0A0E1C",
  inkSoft: "#0F1628",

  // Surfaces / borders
  surface: "rgba(255,255,255,0.04)",
  surfaceStrong: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  borderStrong: "rgba(255,255,255,0.16)",

  // Text
  text: "#F4F5FB",
  textMuted: "rgba(244,245,251,0.58)",
  textFaint: "rgba(244,245,251,0.35)",

  // Brand accents — Cowboy Bebop palette
  amber: "#F59E0B",   // primary warm brass — wealth / CTA
  teal: "#06B6D4",    // electric cyan — health
  violet: "#885CF6",  // dusty violet — mind
  gold: "#FBBF24",    // bright gold — streak / achievement
  rose: "#F43F5E",    // blood rose — danger / energy
  orange: "#F97316",  // blood orange — secondary heat

  // Glows (rgba)
  amberGlow: "rgba(245,158,11,0.45)",
  tealGlow: "rgba(6,182,212,0.40)",
  violetGlow: "rgba(136,92,246,0.40)",
  goldGlow: "rgba(251,191,36,0.45)",

  // States
  destructive: "#F43F5E",
};

const colors = {
  light: {
    // Core surfaces
    background: PALETTE.ink,
    foreground: PALETTE.text,

    // Cards / elevated surfaces
    card: PALETTE.inkElevated,
    cardForeground: PALETTE.text,

    // Primary action — amber brass (tab active, CTAs)
    primary: PALETTE.amber,
    primaryForeground: PALETTE.ink,

    // Secondary
    secondary: PALETTE.surfaceStrong,
    secondaryForeground: PALETTE.text,

    // Muted
    muted: PALETTE.surface,
    mutedForeground: PALETTE.textMuted,

    // Accent
    accent: PALETTE.violet,
    accentForeground: PALETTE.text,

    // Destructive
    destructive: PALETTE.destructive,
    destructiveForeground: PALETTE.text,

    // Borders / inputs
    border: PALETTE.border,
    input: PALETTE.borderStrong,

    // Brand-specific
    ink: PALETTE.ink,
    inkElevated: PALETTE.inkElevated,
    inkSoft: PALETTE.inkSoft,
    surface: PALETTE.surface,
    surfaceStrong: PALETTE.surfaceStrong,
    borderStrong: PALETTE.borderStrong,
    textMuted: PALETTE.textMuted,
    textFaint: PALETTE.textFaint,

    // Category accents
    teal: PALETTE.teal,
    violet: PALETTE.violet,
    gold: PALETTE.gold,
    amber: PALETTE.amber,
    rose: PALETTE.rose,
    orange: PALETTE.orange,

    // Legacy alias used by older components
    text: PALETTE.text,
    tint: PALETTE.amber,

    // Glows
    tealGlow: PALETTE.tealGlow,
    violetGlow: PALETTE.violetGlow,
    goldGlow: PALETTE.goldGlow,
    amberGlow: PALETTE.amberGlow,
  },

  dark: {
    background: PALETTE.ink,
    foreground: PALETTE.text,
    card: PALETTE.inkElevated,
    cardForeground: PALETTE.text,
    primary: PALETTE.amber,
    primaryForeground: PALETTE.ink,
    secondary: PALETTE.surfaceStrong,
    secondaryForeground: PALETTE.text,
    muted: PALETTE.surface,
    mutedForeground: PALETTE.textMuted,
    accent: PALETTE.violet,
    accentForeground: PALETTE.text,
    destructive: PALETTE.destructive,
    destructiveForeground: PALETTE.text,
    border: PALETTE.border,
    input: PALETTE.borderStrong,
    ink: PALETTE.ink,
    inkElevated: PALETTE.inkElevated,
    inkSoft: PALETTE.inkSoft,
    surface: PALETTE.surface,
    surfaceStrong: PALETTE.surfaceStrong,
    borderStrong: PALETTE.borderStrong,
    textMuted: PALETTE.textMuted,
    textFaint: PALETTE.textFaint,
    teal: PALETTE.teal,
    violet: PALETTE.violet,
    gold: PALETTE.gold,
    amber: PALETTE.amber,
    rose: PALETTE.rose,
    orange: PALETTE.orange,
    text: PALETTE.text,
    tint: PALETTE.amber,
    tealGlow: PALETTE.tealGlow,
    violetGlow: PALETTE.violetGlow,
    goldGlow: PALETTE.goldGlow,
    amberGlow: PALETTE.amberGlow,
  },

  radius: 18,
};

export default colors;
