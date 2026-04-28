import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Objective, ObjectiveEntry } from "@/constants/objectives";
import { AreaChart } from "./AreaChart";
import { weeklyTotal, latestValue, weeklyChartData } from "@/lib/objectives";

interface Props {
  objective: Objective;
  entries: ObjectiveEntry[];
  onPress: () => void;
}

export function ObjectiveChartCard({ objective, entries, onPress }: Props) {
  const colors = useColors();
  const themeColor = colors[objective.color] || colors.teal;
  const IconComp = objective.iconSet === "mci" ? MaterialCommunityIcons : Feather;

  const isDown = objective.direction === "down";
  const currentTotal = isDown ? latestValue(entries) ?? 0 : weeklyTotal(entries, 0);
  
  const lastWkTotal = isDown ? (entries.length > 1 ? entries[1].value : currentTotal) : weeklyTotal(entries, 1);
  
  let trendStr = "";
  let trendColor = colors.textMuted;
  
  if (lastWkTotal !== 0 || currentTotal !== 0) {
    const diff = currentTotal - lastWkTotal;
    const isGood = isDown ? diff <= 0 : diff >= 0;
    trendColor = isGood ? colors.teal : colors.rose;
    const pct = lastWkTotal ? Math.abs((diff / lastWkTotal) * 100) : 100;
    trendStr = `${diff >= 0 ? "↑" : "↓"} ${Math.round(pct)}% vs last wk`;
  }

  // Generate chart data
  let rawData = weeklyChartData(entries, 12);
  if (isDown) {
     // use raw entries for down tracking, last 12
     const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
     const last12 = sorted.slice(-12);
     rawData = last12.map((e, i) => ({ x: i, y: e.value, label: "" }));
     if (rawData.length === 0) {
       for(let i=0; i<12; i++) rawData.push({x:i, y:0, label:""});
     }
  }
  
  const maxY = Math.max(...rawData.map(d => d.y), objective.weeklyTarget) * 1.1;

  return (
    <Pressable 
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconBox, { backgroundColor: themeColor + "20" }]}>
            <IconComp name={objective.icon as any} size={16} color={themeColor} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{objective.title}</Text>
        </View>
        <View style={[styles.targetChip, { backgroundColor: colors.surfaceStrong }]}>
          <Text style={[styles.targetText, { color: colors.textMuted }]}>Target: {objective.weeklyTarget} {objective.unit}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Text style={[styles.value, { color: colors.foreground }]}>
          {currentTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
        </Text>
        {trendStr ? (
          <View style={[styles.trendPill, { backgroundColor: trendColor + "20" }]}>
            <Text style={[styles.trendText, { color: trendColor }]}>{trendStr}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.chartContainer}>
        {/* Target line */}
        <View style={[styles.targetLine, { borderColor: colors.borderStrong, bottom: (maxY > 0 ? `${(objective.weeklyTarget / maxY) * 100}%` : 0) as `${number}%` | 0 }]} />
        <AreaChart data={rawData} width={300} height={100} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  targetChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  targetText: {
    fontSize: 11,
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 12,
    marginBottom: 24,
  },
  value: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  trendPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: {
    fontSize: 13,
    fontWeight: "600",
  },
  chartContainer: {
    height: 100,
    width: "100%",
    position: "relative",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  targetLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: "dashed",
    zIndex: 0,
  }
});
