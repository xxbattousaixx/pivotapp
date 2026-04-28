import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Platform, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { AreaChart } from "@/components/AreaChart";
import { projectSavings, monthlyCumulativeChartData, completionRate, pointsByCategory } from "@/lib/calc";
import { ObjectiveChartCard } from "@/components/ObjectiveChart";
import { ObjectiveDetailSheet } from "@/components/ObjectiveDetailSheet";
import { LogEntrySheet } from "@/components/LogEntrySheet";
import { Objective } from "@/constants/objectives";
import { router } from "expo-router";

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completions, actions, goals, objectives, entries, logEntry, removeEntry } = usePivot();
  
  const [horizon, setHorizon] = useState(1);
  const [detailObj, setDetailObj] = useState<Objective | null>(null);
  const [logObj, setLogObj] = useState<Objective | null>(null);

  const projected = projectSavings(completions, actions, horizon);
  const chartData = monthlyCumulativeChartData(completions, actions, horizon);
  const compRate = completionRate(completions, actions.length, 30);
  const categoryPoints = pointsByCategory(completions, actions);
  const totalCatPoints = categoryPoints.wealth + categoryPoints.health + categoryPoints.mind || 1;

  return (
    <>
      <ScrollView 
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: Math.max(insets.top, 24) + (Platform.OS === 'web' ? 40 : 0), paddingBottom: 120 }}
      >
        <View style={styles.header}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Insights</Text>
        </View>

        {/* Projection Hero */}
        <View style={[styles.projectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.projLabel, { color: colors.textMuted }]}>Projected Wealth in {horizon} Year{horizon > 1 ? 's' : ''}</Text>
          <Text style={[styles.projAmount, { color: colors.gold }]}>${Math.round(projected).toLocaleString()}</Text>
          
          <View style={styles.chartContainer}>
            <AreaChart data={chartData} width={300} height={120} />
          </View>

          <View style={styles.horizonControl}>
            <Text 
              onPress={() => setHorizon(1)} 
              style={[styles.horizonBtn, { color: horizon === 1 ? colors.foreground : colors.textMuted, backgroundColor: horizon === 1 ? colors.surfaceStrong : "transparent" }]}
            >1Y</Text>
            <Text 
              onPress={() => setHorizon(5)} 
              style={[styles.horizonBtn, { color: horizon === 5 ? colors.foreground : colors.textMuted, backgroundColor: horizon === 5 ? colors.surfaceStrong : "transparent" }]}
            >5Y</Text>
            <Text 
              onPress={() => setHorizon(10)} 
              style={[styles.horizonBtn, { color: horizon === 10 ? colors.foreground : colors.textMuted, backgroundColor: horizon === 10 ? colors.surfaceStrong : "transparent" }]}
            >10Y</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{Math.round(compRate)}%</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>30-day Completion</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{Object.keys(completions).length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Active Days</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 16 }]}>Category Balance</Text>
        <View style={[styles.catBalanceCard, { backgroundColor: colors.surface }]}>
          <View style={styles.catBarContainer}>
            <View style={[styles.catBar, { backgroundColor: colors.gold, width: `${(categoryPoints.wealth / totalCatPoints) * 100}%` }]} />
            <View style={[styles.catBar, { backgroundColor: colors.teal, width: `${(categoryPoints.health / totalCatPoints) * 100}%` }]} />
            <View style={[styles.catBar, { backgroundColor: colors.violet, width: `${(categoryPoints.mind / totalCatPoints) * 100}%` }]} />
          </View>
          <View style={styles.catLegend}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}><Text style={{ color: colors.gold }}>●</Text> Wealth</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}><Text style={{ color: colors.teal }}>●</Text> Health</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}><Text style={{ color: colors.violet }}>●</Text> Mind</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Objectives</Text>
          <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Tracked from your profile</Text>
        </View>

        <View style={styles.objectivesContainer}>
          {objectives.length > 0 ? (
            objectives.map(o => (
              <ObjectiveChartCard 
                key={o.id}
                objective={o}
                entries={entries[o.id] || []}
                onPress={() => setDetailObj(o)}
              />
            ))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No objectives tracked yet.</Text>
              <Pressable style={[styles.emptyBtn, { backgroundColor: colors.teal }]} onPress={() => router.push("/profile")}>
                <Text style={[styles.emptyBtnText, { color: colors.ink }]}>Add an objective</Text>
              </Pressable>
            </View>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 16 }]}>Long-term Goals</Text>
        <View style={styles.goalsContainer}>
          {goals.map(g => {
            const progress = 15;
            return (
              <View key={g.id} style={[styles.goalCard, { backgroundColor: colors.surface }]}>
                <View style={styles.goalHeader}>
                  <Text style={[styles.goalTitle, { color: colors.foreground }]}>{g.title}</Text>
                  <Text style={[styles.goalTarget, { color: colors.foreground }]}>{g.target.toLocaleString()} {g.unit}</Text>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceStrong }]}>
                  <View style={[styles.progressFill, { backgroundColor: colors.violet, width: `${progress}%` }]} />
                </View>
                <Text style={[styles.goalProgress, { color: colors.textMuted }]}>{progress}% completed</Text>
              </View>
            );
          })}
        </View>

      </ScrollView>

      <ObjectiveDetailSheet 
        visible={!!detailObj}
        objective={detailObj}
        entries={detailObj ? (entries[detailObj.id] || []) : []}
        onClose={() => setDetailObj(null)}
        onLog={() => setLogObj(detailObj)}
        onRemoveEntry={(date) => {
          if (detailObj) removeEntry(detailObj.id, date);
        }}
      />

      <LogEntrySheet 
        visible={!!logObj}
        objective={logObj}
        onClose={() => setLogObj(null)}
        onSave={(val, date) => {
          if (logObj) logEntry(logObj.id, val, date);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "700",
  },
  projectionCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    alignItems: "center",
  },
  projLabel: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 8,
  },
  projAmount: {
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: -1,
    marginBottom: 24,
  },
  chartContainer: {
    height: 120,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  horizonControl: {
    flexDirection: "row",
    gap: 8,
  },
  horizonBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    fontWeight: "600",
    overflow: "hidden",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
  },
  catBalanceCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 32,
  },
  catBarContainer: {
    height: 12,
    borderRadius: 6,
    flexDirection: "row",
    overflow: "hidden",
    marginBottom: 16,
  },
  catBar: {
    height: "100%",
  },
  catLegend: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionSub: {
    fontSize: 13,
    marginTop: 2,
  },
  objectivesContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 15,
    marginBottom: 16,
  },
  emptyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  goalsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  goalCard: {
    padding: 16,
    borderRadius: 16,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  goalTarget: {
    fontSize: 16,
    fontWeight: "600",
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  goalProgress: {
    fontSize: 13,
  },
});
