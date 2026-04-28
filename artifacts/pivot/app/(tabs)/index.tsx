import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { AuroraBackground } from "@/components/AuroraBackground";
import { ProgressRing } from "@/components/ProgressRing";
import { ActionRow } from "@/components/ActionRow";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, levelInfo, points, streak, actions, todayDone, toggleAction, completions } = usePivot();
  
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const completedToday = todayDone.length;
  const totalToday = actions.length;
  const dayProgress = totalToday ? (completedToday / totalToday) * 100 : 0;

  // Simple mock pivot moment based on wealth category completion
  const wealthCompleted = Object.values(completions).flat().filter(id => {
    const a = actions.find(x => x.id === id);
    return a && a.category === "wealth";
  }).length;
  
  const pivotMomentText = wealthCompleted > 0 
    ? `You've made ${wealthCompleted} wealth choices recently. Keep compounding!`
    : "Small choices today lead to big changes tomorrow.";

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: Math.max(insets.top, 24) + (Platform.OS === 'web' ? 40 : 0), paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>Good morning,</Text>
          <Text style={[styles.name, { color: colors.foreground }]}>{user?.name?.split(" ")[0] || "There"}</Text>
        </View>
        <View style={[styles.streakPill, { backgroundColor: colors.surfaceStrong }]}>
          <Feather name="zap" size={14} color={colors.gold} />
          <Text style={[styles.streakText, { color: colors.foreground }]}>{streak}</Text>
        </View>
      </View>

      {/* Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.inkElevated, overflow: 'hidden' }]}>
        <AuroraBackground />
        <View style={styles.heroContent}>
          <View style={styles.heroRow}>
            <View>
              <Text style={[styles.heroLabel, { color: colors.textMuted }]}>Your future self</Text>
              <Text style={[styles.heroLevel, { color: colors.foreground }]}>Level {levelInfo.level}</Text>
            </View>
            <View style={styles.pointsPill}>
              <Feather name="star" size={14} color={colors.gold} />
              <Text style={[styles.pointsText, { color: colors.foreground }]}>{points.toLocaleString()} pts</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceStrong }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.teal, width: `${(levelInfo.progress / levelInfo.needed) * 100}%` }]} />
            </View>
            <Text style={[styles.progressText, { color: colors.textMuted }]}>
              {levelInfo.progress} / {levelInfo.needed} to Level {levelInfo.level + 1}
            </Text>
          </View>
        </View>
      </View>

      {/* Pivot Moment */}
      <View style={[styles.pivotMomentCard, { backgroundColor: colors.surface }]}>
        <Feather name="info" size={18} color={colors.teal} style={{ marginTop: 2 }} />
        <Text style={[styles.pivotMomentText, { color: colors.foreground }]}>{pivotMomentText}</Text>
      </View>

      {/* Today Section */}
      <View style={styles.todaySection}>
        <View style={styles.todayHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
              {completedToday} of {totalToday} actions complete
            </Text>
          </View>
          <View style={styles.ringContainer}>
            <ProgressRing progress={dayProgress} size={50} strokeWidth={4} />
            <View style={styles.ringTextContainer}>
              <Text style={[styles.ringText, { color: colors.foreground }]}>{Math.round(dayProgress)}%</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsList}>
          {actions.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
              <Text style={{ color: colors.textMuted, marginBottom: 12 }}>No habits yet. Browse suggestions →</Text>
              <Pressable onPress={() => router.push("/(tabs)/habits")} style={[styles.addBtn, { backgroundColor: colors.surfaceStrong }]}>
                <Text style={{ color: colors.foreground, fontWeight: "500" }}>Add habits</Text>
              </Pressable>
            </View>
          ) : (
            actions.map((a, i) => (
              <ActionRow
                key={a.id}
                action={a}
                done={todayDone.includes(a.id)}
                onToggle={() => toggleAction(a.id)}
              />
            ))
          )}
        </View>
      </View>

      {/* Suggestion Card */}
      <Pressable onPress={() => router.push("/(tabs)/habits")} style={[styles.suggestCard, { backgroundColor: colors.surface }]}>
        <View style={[styles.suggestIcon, { backgroundColor: colors.surfaceStrong }]}>
          <Feather name="compass" size={18} color={colors.teal} />
        </View>
        <View style={styles.suggestText}>
          <Text style={[styles.suggestTitle, { color: colors.foreground }]}>Discover more habits</Text>
          <Text style={[styles.suggestSub, { color: colors.textMuted }]}>12+ powerful suggestions ready to add</Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.textMuted} />
      </Pressable>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 15,
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: "700",
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  streakText: {
    fontWeight: "600",
    fontSize: 15,
  },
  heroCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    minHeight: 180,
    marginBottom: 20,
  },
  heroContent: {
    flex: 1,
    padding: 24,
    justifyContent: "space-between",
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  heroLevel: {
    fontSize: 32,
    fontWeight: "800",
  },
  pointsPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsText: {
    fontWeight: "600",
    fontSize: 14,
  },
  progressContainer: {
    marginTop: 32,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
  },
  pivotMomentCard: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    marginBottom: 32,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  pivotMomentText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  todaySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 15,
  },
  ringContainer: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  ringTextContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  ringText: {
    fontSize: 12,
    fontWeight: "700",
  },
  actionsList: {
    gap: 8,
  },
  emptyState: {
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
  },
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  suggestCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    marginBottom: 40,
  },
  suggestIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  suggestText: {
    flex: 1,
  },
  suggestTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  suggestSub: {
    fontSize: 13,
  },
});
