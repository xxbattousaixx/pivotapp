# Pivot

## Overview

Pivot is an Expo mobile app that helps people turn small daily choices (skipping a $6.50 coffee, walking 8k steps, sleeping before 11pm) into a future self they're proud of. It scores actions across three life categories — Wealth, Health, and Mind — projects long-term financial impact, and rewards consistency with levels, streaks, and achievements.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Mobile**: Expo SDK 54 + Expo Router (file-based routing) + React Native 0.81
- **State**: React Context (`PivotProvider`) + AsyncStorage persistence
- **Animation**: react-native-reanimated, react-native-svg
- **API framework** (scaffolded, currently unused): Express 5
- **Database** (scaffolded, currently unused): PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/pivot run dev` — run the Pivot Expo app locally (use the workflow instead of running directly)

## Pivot mobile app

- **Path**: `artifacts/pivot/`
- **Screens** (file-based via Expo Router):
  - `app/index.tsx` — entry redirect: logged-in → `/(tabs)`, new user → `/splash`
  - `app/splash.tsx` — 3-second cinematic intro: deep-space #040810 bg, 3D amber logo (rotateY spring entrance + glow pulse SVG ring), 26 golden dust particles (DustParticle sub-components, each with independent useSharedValue), animated PIVOT title + tagline + CTA. Auto-advances to `/welcome` after 3 seconds or on tap.
  - `app/welcome.tsx` — signup + onboarding (pick 3 starter habits + a goal)
  - `app/(tabs)/index.tsx` — Home: **Financial Horizon hero** with a custom 5-point SVG area chart (Now → 1yr → 3yr → 5yr → 10yr projections using FV annuity formula at 7% annual return, amber #F59E0B theme), level progress bar, today's habits with ProgressRing, discover CTA. Cowboy Bebop deep-space aesthetic (#040810 background, amber accents throughout).
  - `app/(tabs)/habits.tsx` — Discover marketplace + My Habits. Search, sort, category filters with counts, curated bundles ("Morning Pivot", "Money Mindset", "Deep Focus Stack", "Sleep Reset", "Calm Engine"), trending strip, and a category-balanced "Recommended for you" section. Tapping a card opens a `HabitDetailSheet` modal with full description, projected impact, difficulty/time/popularity, tags, and a one-tap add. Bundles open a `BundleDetailSheet` that adds all habits in one go. **"Find My Habits" button** opens a `HabitFinderSheet` 4-step decision-maker wizard (goals → time → obstacles → difficulty) that scores all 100 habits and surfaces the top 30 as immersive 3D-tilt holographic `ImmersiveHabitCard`s.
  - `app/(tabs)/insights.tsx` — **SIGNAL SCAN dashboard**: (1) LIFE FREQUENCY — three SVG arc gauges (225°→135° 270° sweep) showing 30-day completion rate for Wealth/Health/Mind with per-category glow; (2) BODY SIGNAL — 8-week health habit bar chart with trend badge (↑↓→); (3) MIND SIGNAL — 8-week mind habit bar chart with trend badge; (4) FINANCIAL PROJECTION — area chart with 1Y/5Y/10Y horizon tabs and FV annuity math; (5) per-objective area charts; (6) long-term goals. Full Cowboy Bebop deep-space aesthetic throughout.
  - `app/(tabs)/profile.tsx` — gradient avatar header, 4 dynamic stats (level, points, streak, active days), **Life Objectives hub** (each objective shows weekly progress, sparkline, and a Log button), real (data-driven) achievements, settings, edit-profile sheet, logout
  - `app/habit/[id].tsx` — habit detail modal with 30-day heatmap
- **State**: `context/PivotContext.tsx` owns user, actions, completions, goals, **objectives, and entries**; persists every change to AsyncStorage. Exposes `addAction` / `addActions` (bulk, used by bundles), `addObjective` / `removeObjective` / `updateObjective`, `logEntry` / `removeEntry`, and `updateUser`.
- **Life objectives**: Defined in `constants/objectives.ts` (12 starter templates across wealth/health/mind plus a fully custom builder). Pure helpers in `lib/objectives.ts` (`weeklyTotal`, `latestValue`, `progressToTarget`, `sparklinePoints`, `weeklyChartData`, `streakWeeks`, `deltaOverDays`). Charts and sheets: `Sparkline`, `ObjectiveCard`, `ObjectiveChart`, `ObjectiveDetailSheet`, `LogEntrySheet`, `AddObjectiveSheet`, `EditProfileSheet`, `AvatarGradient`.
- **Theme**: Cowboy Bebop deep-space western. `primary` = amber `#F59E0B` (tab active, CTAs), `teal` = electric cyan `#06B6D4` (health), `violet` = `#885CF6` (mind), `gold` = `#FBBF24`, `orange` = `#F97316`. Background `#040810`, cards `#0A0E1C`. Tokens in `constants/colors.ts`, accessed via `useColors()`. AuroraBackground updated to warm amber/orange cosmic glow.
- **Habit catalog**: 100 `Suggestion` entries in `constants/data.ts` spanning wealth, health, and mind. All marketplace fields (difficulty, frequency, popularity, tags, longDesc, proof, etc.) optional with safe-default helpers (`getDifficulty`, `getPopularity`, `getMinutes`, `getFrequency`) so older persisted actions keep working.
- **ImmersiveHabitCard**: 3D gyroscopic tilt via `Gesture.Pan()` + Reanimated perspective transforms + SVG animated orb particles on the card background. Cowboy-Bebop deep-space palette (amber `#F59E0B`, plasma cyan `#06B6D4`, deep space `#040810`).
- **HabitFinderSheet**: 4-step decision-maker wizard that scores all 100 habits against user goals/time/obstacles/difficulty and returns top 30 matches displayed as `ImmersiveHabitCard`s.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
