import { Suggestion } from "../constants/data";

export const todayKey = () => new Date().toISOString().slice(0, 10);

export const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export function calcStreak(completions: Record<string, string[]>) {
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const k = daysAgo(i);
    if (completions[k] && completions[k].length > 0) streak++;
    else if (i > 0) break; // Missed a day
  }
  return streak;
}

export function totalPoints(completions: Record<string, string[]>, actions: Suggestion[]) {
  let total = 0;
  Object.values(completions).forEach(dayList => {
    dayList.forEach(actionId => {
      const a = actions.find(x => x.id === actionId);
      if (a) total += a.points;
    });
  });
  return total;
}

export function levelFromPoints(p: number) {
  let level = 1, remaining = p, needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed = 100 * level;
  }
  return { level, progress: remaining, needed };
}

export function projectSavings(completions: Record<string, string[]>, actions: Suggestion[], years: number) {
  // Rough projection based on 30-day average
  let totalSaved = 0;
  let daysCounted = 0;
  for (let i = 0; i < 30; i++) {
    const k = daysAgo(i);
    if (completions[k]) {
      completions[k].forEach(actionId => {
        const a = actions.find(x => x.id === actionId);
        if (a && a.category === "wealth") totalSaved += a.dailyValue;
      });
    }
    daysCounted++;
  }
  const dailyAverage = totalSaved / daysCounted;
  return dailyAverage * 365 * years;
}

export function completionRate(completions: Record<string, string[]>, actionsCount: number, days: number = 30) {
  if (actionsCount === 0) return 0;
  let totalDone = 0;
  for (let i = 0; i < days; i++) {
    const k = daysAgo(i);
    if (completions[k]) {
      totalDone += completions[k].length;
    }
  }
  const possible = actionsCount * days;
  return (totalDone / possible) * 100;
}

export function pointsByCategory(completions: Record<string, string[]>, actions: Suggestion[]) {
  const pts = { wealth: 0, health: 0, mind: 0 };
  Object.values(completions).forEach(dayList => {
    dayList.forEach(actionId => {
      const a = actions.find(x => x.id === actionId);
      if (a) pts[a.category] += a.points;
    });
  });
  return pts;
}

export function monthlyCumulativeChartData(completions: Record<string, string[]>, actions: Suggestion[], years: number) {
  // Simple straight line projection based on average
  const savings = projectSavings(completions, actions, years);
  const data = [];
  const points = years === 1 ? 12 : years === 5 ? 5 : 10;
  for (let i = 0; i <= points; i++) {
    data.push({ x: i, y: (savings / points) * i });
  }
  return data;
}
