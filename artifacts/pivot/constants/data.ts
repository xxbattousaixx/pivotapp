import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export const ICONS: Record<string, any> = {
  coffee: "coffee",
  dumbbell: "dumbbell",
  book: "book-open",
  wallet: "credit-card", // feather doesn't have wallet, credit-card is close
  moon: "moon",
  droplet: "droplet",
  heart: "heart",
  zap: "zap",
  leaf: "sun", // or leaf if available, feather doesn't have leaf, maybe wind or sun
  dollar: "dollar-sign",
  activity: "activity",
};

export type Category = "wealth" | "health" | "mind";

export interface Suggestion {
  id: string;
  icon: string;
  title: string;
  desc: string;
  points: number;
  category: Category;
  dailyValue: number;
  unit: string;
}

export const SUGGESTIONS: Suggestion[] = [
  { id: "s1", icon: "wallet", title: "Skip the $6.50 coffee", desc: "Brew at home instead", points: 15, category: "wealth", dailyValue: 6.50, unit: "$" },
  { id: "s2", icon: "dumbbell", title: "20-minute workout", desc: "Strength or cardio", points: 25, category: "health", dailyValue: 20, unit: "min" },
  { id: "s3", icon: "book", title: "Read for 15 minutes", desc: "Any book of your choosing", points: 20, category: "mind", dailyValue: 15, unit: "min" },
  { id: "s4", icon: "droplet", title: "Drink 8 glasses of water", desc: "Hydration baseline", points: 10, category: "health", dailyValue: 64, unit: "oz" },
  { id: "s5", icon: "moon", title: "Sleep before 11pm", desc: "Protect tomorrow", points: 30, category: "health", dailyValue: 1, unit: "night" },
  { id: "s6", icon: "wallet", title: "No takeout today", desc: "Average save: $12", points: 20, category: "wealth", dailyValue: 12, unit: "$" },
  { id: "s7", icon: "zap", title: "Deep work block", desc: "90 minutes, no phone", points: 35, category: "mind", dailyValue: 90, unit: "min" },
  { id: "s8", icon: "heart", title: "Call someone you love", desc: "10 minutes of connection", points: 15, category: "mind", dailyValue: 10, unit: "min" },
  { id: "s9", icon: "leaf", title: "Walk 8,000 steps", desc: "Move through your day", points: 20, category: "health", dailyValue: 8000, unit: "steps" },
  { id: "s10", icon: "dollar", title: "Invest $20", desc: "Index fund auto-buy", points: 40, category: "wealth", dailyValue: 20, unit: "$" },
  { id: "s11", icon: "activity", title: "Skip social media until noon", desc: "Reclaim your morning", points: 15, category: "mind", dailyValue: 1, unit: "morning" },
  { id: "s12", icon: "book", title: "Learn 5 new words", desc: "Build vocabulary slowly", points: 10, category: "mind", dailyValue: 5, unit: "words" },
];

export const CATEGORIES = {
  wealth: { label: "Wealth", color: "#FACC15", glow: "rgba(250, 204, 21, 0.4)" },
  health: { label: "Health", color: "#22D3A6", glow: "rgba(34, 211, 166, 0.4)" },
  mind:   { label: "Mind",   color: "#885CF6", glow: "rgba(136, 92, 246, 0.4)" },
};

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
  { id: "g2", title: "Read 50 books in a year",     category: "mind",   target: 50,    unit: "books", timeframe: 1 },
  { id: "g3", title: "Run a sub-25 minute 5K",      category: "health", target: 100,   unit: "%",    timeframe: 1 },
];

export const ACHIEVEMENTS = [
  { id: "a1", title: "First Step", desc: "Complete 1 habit", threshold: 1, icon: "star" },
  { id: "a2", title: "Consistency", desc: "3 day streak", threshold: 3, icon: "zap" },
  { id: "a3", title: "Momentum", desc: "7 day streak", threshold: 7, icon: "trending-up" },
  { id: "a4", title: "Dedication", desc: "30 day streak", threshold: 30, icon: "award" },
  { id: "a5", title: "Century", desc: "100 habits completed", threshold: 100, icon: "target" },
  { id: "a6", title: "Mastery", desc: "Reach Level 10", threshold: 10, icon: "crown" },
];
