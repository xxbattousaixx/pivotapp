export type ObjectiveCategory = "wealth" | "health" | "mind" | "custom";
export type ObjectiveDirection = "up" | "down"; // "up" = higher is better (steps); "down" = lower is better (bodyweight)
export type ObjectiveColor = "teal" | "violet" | "gold" | "rose";

export interface Objective {
  id: string;
  title: string;
  icon: string;            // Feather or MaterialCommunityIcons name
  iconSet: "feather" | "mci";
  unit: string;            // "kg" "$" "min" "pages" "miles" "h" "oz"
  weeklyTarget: number;    // numeric target per WEEK (sum of entries that week)
  color: ObjectiveColor;
  category: ObjectiveCategory;
  direction: ObjectiveDirection;
  createdAt: string;
}

export interface ObjectiveEntry {
  date: string;  // YYYY-MM-DD
  value: number;
}

// 12 starter templates the user can pick from. Each has all of the
// above fields except id/createdAt (those are filled when adding).
export const OBJECTIVE_TEMPLATES: Omit<Objective, "id" | "createdAt">[] = [
  // wealth
  { title: "Net worth", icon: "trending-up", iconSet: "feather", unit: "$", weeklyTarget: 200, color: "gold", category: "wealth", direction: "up" },
  { title: "Savings", icon: "piggy-bank", iconSet: "mci", unit: "$", weeklyTarget: 150, color: "gold", category: "wealth", direction: "up" },
  { title: "Investing", icon: "bar-chart-2", iconSet: "feather", unit: "$", weeklyTarget: 100, color: "gold", category: "wealth", direction: "up" },
  // health
  { title: "Steps", icon: "shoe-print", iconSet: "mci", unit: "steps", weeklyTarget: 56000, color: "teal", category: "health", direction: "up" },
  { title: "Bodyweight", icon: "scale-bathroom", iconSet: "mci", unit: "kg", weeklyTarget: 7, color: "teal", category: "health", direction: "down" },
  { title: "Sleep", icon: "moon", iconSet: "feather", unit: "h", weeklyTarget: 56, color: "teal", category: "health", direction: "up" },
  { title: "Workout", icon: "activity", iconSet: "feather", unit: "min", weeklyTarget: 180, color: "teal", category: "health", direction: "up" },
  { title: "Water", icon: "droplet", iconSet: "feather", unit: "oz", weeklyTarget: 480, color: "teal", category: "health", direction: "up" },
  // mind
  { title: "Reading", icon: "book", iconSet: "feather", unit: "pages", weeklyTarget: 70, color: "violet", category: "mind", direction: "up" },
  { title: "Meditation", icon: "meditation", iconSet: "mci", unit: "min", weeklyTarget: 70, color: "violet", category: "mind", direction: "up" },
  { title: "Journaling", icon: "edit-3", iconSet: "feather", unit: "entries", weeklyTarget: 5, color: "violet", category: "mind", direction: "up" },
  { title: "Gratitude", icon: "heart", iconSet: "feather", unit: "entries", weeklyTarget: 7, color: "violet", category: "mind", direction: "up" },
];
