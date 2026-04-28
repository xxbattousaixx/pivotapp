/**
 * Pivot — design tokens.
 *
 * Identity: a quiet, confident habits & life-design app.
 * Deep midnight indigo backdrop with an aurora gradient (mint teal → violet)
 * and a warm golden spark for streaks / wealth / achievement.
 */

const PALETTE = {
  // Backgrounds
  ink: "#0B1022",
  inkElevated: "#121833",
  inkSoft: "#1A2040",

  // Surfaces / borders
  surface: "rgba(255,255,255,0.04)",
  surfaceStrong: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  borderStrong: "rgba(255,255,255,0.14)",

  // Text
  text: "#F4F5FB",
  textMuted: "rgba(244,245,251,0.62)",
  textFaint: "rgba(244,245,251,0.42)",

  // Brand accents
  teal: "#22D3A6",
  violet: "#885CF6",
  gold: "#FACC15",
  rose: "#FB7185",

  // Glows (rgba)
  tealGlow: "rgba(34,211,166,0.45)",
  violetGlow: "rgba(136,92,246,0.45)",
  goldGlow: "rgba(250,204,21,0.45)",

  // States
  destructive: "#FB7185",
};

const colors = {
  light: {
    // Legacy aliases
    text: PALETTE.text,
    tint: PALETTE.teal,

    // Core surfaces
    background: PALETTE.ink,
    foreground: PALETTE.text,

    // Cards / elevated surfaces
    card: PALETTE.inkElevated,
    cardForeground: PALETTE.text,

    // Primary action color
    primary: PALETTE.teal,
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

    // Brand-specific (custom)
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
    rose: PALETTE.rose,
    tealGlow: PALETTE.tealGlow,
    violetGlow: PALETTE.violetGlow,
    goldGlow: PALETTE.goldGlow,
  },

  dark: {
    text: PALETTE.text,
    tint: PALETTE.teal,
    background: PALETTE.ink,
    foreground: PALETTE.text,
    card: PALETTE.inkElevated,
    cardForeground: PALETTE.text,
    primary: PALETTE.teal,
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
    rose: PALETTE.rose,
    tealGlow: PALETTE.tealGlow,
    violetGlow: PALETTE.violetGlow,
    goldGlow: PALETTE.goldGlow,
  },

  // Cards, buttons, inputs default radius
  radius: 18,
};

export default colors;
