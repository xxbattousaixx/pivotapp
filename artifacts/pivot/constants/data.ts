/**
 * Pivot — habit marketplace data.
 *
 * Suggestions describe the habits available in the Discover marketplace.
 * All "rich" fields (difficulty, frequency, popularity, etc.) are optional
 * so older actions persisted to AsyncStorage continue to work without
 * migration. Helpers below safely read those fields with defaults.
 */

export const ICONS: Record<string, string> = {
  coffee: "coffee",
  dumbbell: "activity",
  book: "book-open",
  wallet: "credit-card",
  moon: "moon",
  droplet: "droplet",
  heart: "heart",
  zap: "zap",
  leaf: "sun",
  dollar: "dollar-sign",
  activity: "activity",
  // additions
  sun: "sun",
  feather: "feather",
  edit: "edit-3",
  smile: "smile",
  trending: "trending-up",
  lock: "lock",
  globe: "globe",
  award: "award",
  user: "user",
  watch: "watch",
  music: "music",
  inbox: "inbox",
  clock: "clock",
  target: "target",
  shield: "shield",
};

export type Category = "wealth" | "health" | "mind";
export type Difficulty = "easy" | "medium" | "hard";
export type Frequency = "daily" | "weekly";

export interface Suggestion {
  id: string;
  icon: string;
  title: string;
  desc: string;
  points: number;
  category: Category;
  dailyValue: number;
  unit: string;
  // ----- Rich marketplace fields (all optional for back-compat) -----
  /** One-paragraph deeper explanation shown in the detail sheet. */
  longDesc?: string;
  /** Effort level — drives badges, sorting, and recommendation. */
  difficulty?: Difficulty;
  /** Cadence — most habits are daily; weekly ones get a different label. */
  frequency?: Frequency;
  /** Approximate minutes to complete (used in cards, "5 min"). */
  minutes?: number;
  /** 0–100 popularity score, drives sorting & "trending" badge. */
  popularity?: number;
  /** Whether this is currently surging in the community feed. */
  trending?: boolean;
  /** Free-form tags for search ("morning", "no-spend", "mindfulness"). */
  tags?: string[];
  /** Tiny slogan / outcome ("Save $2.4k/year"). Shown under the title. */
  proof?: string;
}

export const SUGGESTIONS: Suggestion[] = [
  // Wealth ----------------------------------------------------------------
  {
    id: "s1", icon: "coffee", title: "Skip the $6.50 coffee", desc: "Brew at home instead",
    longDesc:
      "A daily café latte runs about $6.50. Brewing at home for a year saves over $2,300 — invested at 7%, that compounds to roughly $33k in 10 years.",
    points: 15, category: "wealth", dailyValue: 6.5, unit: "$",
    difficulty: "easy", frequency: "daily", minutes: 3, popularity: 96,
    trending: true, tags: ["morning", "money", "no-spend"],
    proof: "Saves ~$2.4k/year",
  },
  {
    id: "s6", icon: "wallet", title: "No takeout today", desc: "Cook one meal you'd normally order",
    longDesc:
      "Average DoorDash order with fees and tip: about $32. Even a single homemade swap a day clears $11k a year.",
    points: 20, category: "wealth", dailyValue: 12, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 25, popularity: 73,
    tags: ["food", "no-spend", "evening"],
    proof: "Saves ~$4.4k/year",
  },
  {
    id: "s10", icon: "dollar", title: "Invest $20", desc: "Index fund auto-buy",
    longDesc:
      "$20 a day into a broad index averages ~$300k after 20 years at historical returns. The hardest part is starting.",
    points: 40, category: "wealth", dailyValue: 20, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 1, popularity: 81,
    trending: true, tags: ["money", "investing", "compound"],
    proof: "Compounds to ~$300k/20yr",
  },
  {
    id: "s13", icon: "edit", title: "Track every dollar", desc: "Log expenses in 60 seconds",
    longDesc:
      "People who track spending save 15–20% more on average. The act of writing it down is the intervention.",
    points: 15, category: "wealth", dailyValue: 1, unit: "log",
    difficulty: "easy", frequency: "daily", minutes: 1, popularity: 64,
    tags: ["money", "awareness"],
    proof: "Saves ~15% of spend",
  },
  {
    id: "s14", icon: "lock", title: "No-spend evening", desc: "Don't open a shopping app after 6pm",
    longDesc:
      "Most impulse purchases happen between 6pm and midnight. One no-buy evening a day cuts impulse spending by ~40%.",
    points: 20, category: "wealth", dailyValue: 8, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 0, popularity: 58,
    tags: ["money", "no-spend", "evening"],
    proof: "Cuts impulse spend ~40%",
  },
  {
    id: "s15", icon: "trending", title: "Review investments", desc: "Glance at portfolio, no trades",
    longDesc:
      "A weekly look-and-leave review keeps you informed without triggering panic trades. Buy-and-hold wins.",
    points: 10, category: "wealth", dailyValue: 1, unit: "review",
    difficulty: "easy", frequency: "weekly", minutes: 5, popularity: 42,
    tags: ["money", "investing", "weekly"],
  },

  // Health ----------------------------------------------------------------
  {
    id: "s2", icon: "dumbbell", title: "20-minute workout", desc: "Strength or cardio",
    longDesc:
      "Twenty minutes of moderate-to-vigorous activity, four times a week, reduces all-cause mortality risk by ~30%.",
    points: 25, category: "health", dailyValue: 20, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 20, popularity: 89,
    trending: true, tags: ["fitness", "morning", "energy"],
    proof: "Adds ~3 years of life",
  },
  {
    id: "s4", icon: "droplet", title: "Drink 8 glasses of water", desc: "Hydration baseline",
    longDesc:
      "Mild dehydration measurably reduces focus, mood, and energy. A 2-litre baseline is the simplest brain hack you have.",
    points: 10, category: "health", dailyValue: 64, unit: "oz",
    difficulty: "easy", frequency: "daily", minutes: 0, popularity: 92,
    tags: ["hydration", "morning", "energy"],
  },
  {
    id: "s5", icon: "moon", title: "Sleep before 11pm", desc: "Protect tomorrow",
    longDesc:
      "An 11pm bedtime aligns with your cortisol cycle. Going to bed an hour earlier is more impactful than any supplement.",
    points: 30, category: "health", dailyValue: 1, unit: "night",
    difficulty: "hard", frequency: "daily", minutes: 0, popularity: 78,
    tags: ["sleep", "evening", "recovery"],
    proof: "+1 hour deep sleep",
  },
  {
    id: "s9", icon: "leaf", title: "Walk 8,000 steps", desc: "Move through your day",
    longDesc:
      "8,000 steps a day captures most of the longevity benefit of 10,000 — a more achievable target with similar payoff.",
    points: 20, category: "health", dailyValue: 8000, unit: "steps",
    difficulty: "easy", frequency: "daily", minutes: 60, popularity: 85,
    tags: ["fitness", "movement", "outdoors"],
  },
  {
    id: "s16", icon: "sun", title: "10 min sunlight", desc: "Within 30 min of waking",
    longDesc:
      "Morning sunlight resets your circadian rhythm and boosts cortisol when you want it — so it crashes when you want sleep.",
    points: 10, category: "health", dailyValue: 10, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 10, popularity: 71,
    trending: true, tags: ["morning", "sleep", "energy"],
  },
  {
    id: "s17", icon: "smile", title: "Eat a real breakfast", desc: "Protein + fiber, no rush",
    longDesc:
      "A 30g-protein breakfast crushes mid-morning cravings and sets steady energy through lunch without the crash.",
    points: 15, category: "health", dailyValue: 1, unit: "meal",
    difficulty: "medium", frequency: "daily", minutes: 15, popularity: 66,
    tags: ["food", "morning", "energy"],
  },
  {
    id: "s18", icon: "watch", title: "5-min stretch", desc: "Loosen hips & shoulders",
    longDesc:
      "Five minutes of mobility work prevents the chronic stiffness desk workers accumulate. Compound interest for your spine.",
    points: 5, category: "health", dailyValue: 5, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 57,
    tags: ["fitness", "recovery", "morning"],
  },

  // Mind ------------------------------------------------------------------
  {
    id: "s3", icon: "book", title: "Read for 15 minutes", desc: "Any book of your choosing",
    longDesc:
      "Fifteen minutes a day adds up to ~18 books a year. The compounding effect on your vocabulary and pattern-matching is hard to overstate.",
    points: 20, category: "mind", dailyValue: 15, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 15, popularity: 88,
    trending: true, tags: ["learning", "evening", "calm"],
    proof: "~18 books / year",
  },
  {
    id: "s7", icon: "zap", title: "Deep work block", desc: "90 minutes, no phone",
    longDesc:
      "One uninterrupted 90-minute block creates more output than four hours of distracted work. Phone-in-another-room is the rule.",
    points: 35, category: "mind", dailyValue: 90, unit: "min",
    difficulty: "hard", frequency: "daily", minutes: 90, popularity: 64,
    tags: ["focus", "work", "morning"],
    proof: "2x output vs distracted",
  },
  {
    id: "s8", icon: "heart", title: "Call someone you love", desc: "10 minutes of connection",
    longDesc:
      "Loneliness ranks alongside smoking as a mortality risk. A short call to a friend or family member is the antidote — and the easiest habit on this list to forget.",
    points: 15, category: "mind", dailyValue: 10, unit: "min",
    difficulty: "easy", frequency: "weekly", minutes: 10, popularity: 70,
    tags: ["connection", "evening", "weekly"],
  },
  {
    id: "s11", icon: "activity", title: "No social until noon", desc: "Reclaim your morning",
    longDesc:
      "Phone-first mornings flood your brain with other people's priorities. Protecting the first three hours pays back in focus all day.",
    points: 15, category: "mind", dailyValue: 1, unit: "morning",
    difficulty: "medium", frequency: "daily", minutes: 0, popularity: 76,
    trending: true, tags: ["focus", "morning", "digital-minimalism"],
  },
  {
    id: "s12", icon: "feather", title: "Learn 5 new words", desc: "Build vocabulary slowly",
    points: 10, category: "mind", dailyValue: 5, unit: "words",
    longDesc:
      "Five words a day is 1,825 words a year — about a third of an active adult's working vocabulary. Languages compound.",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 48,
    tags: ["learning", "language"],
  },
  {
    id: "s19", icon: "edit", title: "Journal 1 page", desc: "Whatever's in your head",
    longDesc:
      "Morning pages clear the mental cache. A single page (~250 words) is enough to drop anxiety baseline measurably within two weeks.",
    points: 20, category: "mind", dailyValue: 1, unit: "page",
    difficulty: "easy", frequency: "daily", minutes: 10, popularity: 62,
    tags: ["mindfulness", "morning", "calm"],
  },
  {
    id: "s20", icon: "clock", title: "10 min meditation", desc: "Sit and notice",
    longDesc:
      "A consistent ten minutes a day measurably thickens the prefrontal cortex within eight weeks. Calm, on demand.",
    points: 20, category: "mind", dailyValue: 10, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 10, popularity: 79,
    trending: true, tags: ["mindfulness", "calm", "morning"],
    proof: "Cuts cortisol ~20%",
  },
  {
    id: "s21", icon: "inbox", title: "Inbox zero", desc: "Clear or archive every email",
    longDesc:
      "Open inboxes are open loops. A daily zeroing ritual stops emails from running your morning attention.",
    points: 15, category: "mind", dailyValue: 1, unit: "inbox",
    difficulty: "medium", frequency: "weekly", minutes: 20, popularity: 41,
    tags: ["focus", "work", "weekly"],
  },
  {
    id: "s22", icon: "target", title: "Plan tomorrow tonight", desc: "Top 3 tasks before bed",
    longDesc:
      "Writing tomorrow's three priorities tonight kills morning decision fatigue. You wake up with momentum, not a blank page.",
    points: 15, category: "mind", dailyValue: 3, unit: "tasks",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 68,
    tags: ["focus", "evening", "planning"],
  },
  {
    id: "s23", icon: "shield", title: "One screen-free hour", desc: "Anywhere in the day",
    longDesc:
      "A single contiguous screen-free hour reduces the dopamine baseline drift that makes everything else feel boring.",
    points: 20, category: "mind", dailyValue: 60, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 60, popularity: 55,
    tags: ["digital-minimalism", "calm"],
  },
  {
    id: "s24", icon: "music", title: "Play, don't perform", desc: "15 min of an instrument or art",
    longDesc:
      "Creative play — without an outcome — drops stress markers within minutes. The point is the doing, not the result.",
    points: 15, category: "mind", dailyValue: 15, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 15, popularity: 38,
    tags: ["creativity", "calm", "evening"],
  },
];

export const CATEGORIES: Record<
  Category,
  { label: string; color: string; glow: string; description: string }
> = {
  wealth: {
    label: "Wealth",
    color: "#FACC15",
    glow: "rgba(250, 204, 21, 0.4)",
    description: "Compound your money, your way.",
  },
  health: {
    label: "Health",
    color: "#22D3A6",
    glow: "rgba(34, 211, 166, 0.4)",
    description: "Move, sleep, hydrate. The basics, kept.",
  },
  mind: {
    label: "Mind",
    color: "#885CF6",
    glow: "rgba(136, 92, 246, 0.4)",
    description: "Focus, learn, connect, breathe.",
  },
};

/** Curated bundles — collections of habits the user can add in one tap. */
export interface Bundle {
  id: string;
  title: string;
  blurb: string;
  /** A short hook that grabs attention on the card. */
  tagline: string;
  /** Hex gradient stops used as the card background. */
  gradient: [string, string];
  /** Suggestion ids included in this bundle. */
  habitIds: string[];
  /** Single accent icon shown on the bundle cover. */
  icon: string;
}

export const BUNDLES: Bundle[] = [
  {
    id: "b1",
    title: "Morning Pivot",
    tagline: "First 60 minutes, owned.",
    blurb:
      "The five micro-habits that turn the first hour after waking into the most valuable hour of your day.",
    gradient: ["#22D3A6", "#0E8F7A"],
    habitIds: ["s16", "s4", "s11", "s17", "s22"],
    icon: "sun",
  },
  {
    id: "b2",
    title: "Money Mindset",
    tagline: "Save quietly, invest steadily.",
    blurb:
      "Stack the small daily money moves that, compounded, reshape your net worth.",
    gradient: ["#FACC15", "#C49A0E"],
    habitIds: ["s1", "s6", "s10", "s13", "s14"],
    icon: "dollar",
  },
  {
    id: "b3",
    title: "Deep Focus Stack",
    tagline: "Phone down. Brain on.",
    blurb:
      "A protocol for distraction-resistant attention, built around one daily deep work block.",
    gradient: ["#885CF6", "#5B3DC4"],
    habitIds: ["s7", "s11", "s20", "s23"],
    icon: "zap",
  },
  {
    id: "b4",
    title: "Sleep Reset",
    tagline: "Rebuild your nights.",
    blurb:
      "If your sleep is wrecked, start here. Three habits to anchor your circadian rhythm in two weeks.",
    gradient: ["#5B7FFF", "#2747C9"],
    habitIds: ["s5", "s16", "s9"],
    icon: "moon",
  },
  {
    id: "b5",
    title: "Calm Engine",
    tagline: "Lower the baseline.",
    blurb:
      "A nervous-system reset for people who feel wound up by 11am. Daily, gentle, repeatable.",
    gradient: ["#22D3A6", "#885CF6"],
    habitIds: ["s20", "s19", "s24", "s8"],
    icon: "heart",
  },
];

export const SORT_OPTIONS = [
  { id: "popular", label: "Popular" },
  { id: "points", label: "Most points" },
  { id: "easiest", label: "Easiest" },
  { id: "quickest", label: "Quickest" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["id"];

/**
 * Curated set of approachable starter habits shown on the welcome /
 * onboarding screen. Hand-picked to feel varied across all three
 * categories (2 wealth, 2 health, 2 mind) so the user's first impression
 * isn't a wall of money tips.
 */
export const STARTER_PICKS: Suggestion[] = [
  // Resolved at runtime from SUGGESTIONS to keep a single source of truth.
  ...["s1", "s4", "s3", "s10", "s2", "s20"]
    .map((id) => SUGGESTIONS.find((s) => s.id === id))
    .filter((x): x is Suggestion => Boolean(x)),
];

export interface Goal {
  id: string;
  title: string;
  category: Category;
  target: number;
  unit: string;
  timeframe: number; // years
}

export const STARTER_GOALS: Goal[] = [
  { id: "g1", title: "Build a $25,000 freedom fund", category: "wealth", target: 25000, unit: "$", timeframe: 10 },
  { id: "g2", title: "Read 50 books in a year", category: "mind", target: 50, unit: "books", timeframe: 1 },
  { id: "g3", title: "Run a sub-25 minute 5K", category: "health", target: 100, unit: "%", timeframe: 1 },
];

export const ACHIEVEMENTS = [
  { id: "a1", title: "First Step", desc: "Log your first entry", threshold: 1, icon: "star" },
  { id: "a2", title: "Week Warrior", desc: "7 day streak", threshold: 7, icon: "zap" },
  { id: "a5", title: "Centurion", desc: "Earn 100+ points", threshold: 100, icon: "target" },
  { id: "a3", title: "Goal Setter", desc: "Track 3+ objectives", threshold: 3, icon: "trending-up" },
  { id: "a4", title: "On Track", desc: "Hit a weekly target", threshold: 1, icon: "award" },
  { id: "a6", title: "Pivot Pro", desc: "Reach Level 5", threshold: 5, icon: "user" },
];

// ----- Helpers ---------------------------------------------------------------

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

/** Safe accessors so older persisted suggestions (without rich fields) don't crash. */
export const getDifficulty = (s: Suggestion): Difficulty => s.difficulty ?? "medium";
export const getPopularity = (s: Suggestion): number => s.popularity ?? 50;
export const getMinutes = (s: Suggestion): number => s.minutes ?? 0;
export const getFrequency = (s: Suggestion): Frequency => s.frequency ?? "daily";
