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
  - `app/index.tsx` — entry redirect
  - `app/welcome.tsx` — intro + signup + onboarding (pick 3 starter habits + a goal)
  - `app/(tabs)/index.tsx` — Home (level, streak, today's actions, pivot moment)
  - `app/(tabs)/habits.tsx` — My Habits + Discover marketplace
  - `app/(tabs)/insights.tsx` — projection chart, breakdowns, goals
  - `app/(tabs)/profile.tsx` — avatar, stats, achievements, logout
  - `app/habit/[id].tsx` — habit detail modal with 30-day heatmap
- **State**: `context/PivotContext.tsx` owns user, actions, completions, goals; persists every change to AsyncStorage.
- **Theme**: Dark-only midnight indigo with aurora gradient (teal `#22D3A6` → violet `#885CF6`) and gold spark `#FACC15`. Tokens live in `constants/colors.ts`, accessed via `useColors()`.
- **Persistence**: AsyncStorage (no backend in v1).

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
