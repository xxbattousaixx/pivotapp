import { ObjectiveEntry } from "../constants/objectives";

export const daysAgoDate = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

function getWeekBoundaries(offsetWeeks: number = 0) {
  const now = new Date();
  const day = now.getDay();
  // JS getDay(): 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diffToMonday - offsetWeeks * 7));
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  return { 
    start: monday.toISOString().slice(0, 10), 
    end: sunday.toISOString().slice(0, 10) 
  };
}

export function weeklyTotal(entries: ObjectiveEntry[], weekOffset = 0): number {
  if (!entries || entries.length === 0) return 0;
  const { start, end } = getWeekBoundaries(weekOffset);
  return entries
    .filter(e => e.date >= start && e.date <= end)
    .reduce((sum, e) => sum + e.value, 0);
}

export function latestValue(entries: ObjectiveEntry[]): number | null {
  if (!entries || entries.length === 0) return null;
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0].value;
}

export function deltaOverDays(entries: ObjectiveEntry[], days: number): number {
  if (!entries || entries.length === 0) return 0;
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const latest = sorted[0];
  const pastDate = daysAgoDate(days);
  
  const pastEntries = sorted.filter(e => e.date <= pastDate);
  if (pastEntries.length === 0) {
    const oldest = sorted[sorted.length - 1];
    return latest.value - oldest.value;
  }
  return latest.value - pastEntries[0].value;
}

export function sparklinePoints(entries: ObjectiveEntry[], days = 30): { x: number; y: number }[] {
  const points = [];
  
  const byDate = entries?.reduce((acc, e) => {
    acc[e.date] = (acc[e.date] || 0) + e.value;
    return acc;
  }, {} as Record<string, number>) || {};

  for (let i = 0; i < days; i++) {
    const d = daysAgoDate(days - 1 - i);
    points.push({ x: i, y: byDate[d] || 0 });
  }
  
  return points;
}

export function weeklyChartData(entries: ObjectiveEntry[], weeks = 12): { x: number; y: number; label: string }[] {
  const data = [];
  for (let i = weeks - 1; i >= 0; i--) {
    data.push({
      x: weeks - 1 - i,
      y: weeklyTotal(entries, i),
      label: i === 0 ? "This Wk" : `-${i}W`
    });
  }
  return data;
}

export function progressToTarget(entries: ObjectiveEntry[], weeklyTarget: number): number {
  if (weeklyTarget <= 0) return 0;
  const total = weeklyTotal(entries, 0);
  return Math.min(1.5, total / weeklyTarget);
}

export function streakWeeks(entries: ObjectiveEntry[], weeklyTarget: number): number {
  let streak = 0;
  for (let i = 0; i < 52; i++) {
    const total = weeklyTotal(entries, i);
    if (i === 0) {
      if (total >= weeklyTarget) streak++;
      continue;
    }
    if (total >= weeklyTarget) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
