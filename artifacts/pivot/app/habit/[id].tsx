import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { Feather } from "@expo/vector-icons";
import { ICONS, CATEGORIES } from "@/constants/data";
import { daysAgo } from "@/lib/calc";

export default function HabitDetailSheet() {
  const colors = useColors();
  const { id } = useLocalSearchParams();
  const { actions, completions, removeAction } = usePivot();
  
  const action = actions.find(a => a.id === id);
  
  if (!action) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ color: colors.foreground }}>Habit not found</Text>
      </View>
    );
  }

  const cat = CATEGORIES[action.category];
  const IconName = ICONS[action.icon] || "zap";

  const handleDelete = () => {
    removeAction(action.id);
    router.back();
  };

  // Generate 30 day heatmap
  const heatmap = [];
  for (let i = 29; i >= 0; i--) {
    const k = daysAgo(i);
    const done = completions[k] && completions[k].includes(action.id);
    heatmap.push(done);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: cat.glow }]}>
          <Feather name={IconName as any} size={32} color={cat.color} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>{action.title}</Text>
        <Text style={[styles.desc, { color: colors.textMuted }]}>{action.desc}</Text>
        <View style={[styles.badge, { backgroundColor: colors.surfaceStrong }]}>
          <Text style={[styles.badgeText, { color: colors.foreground }]}>+{action.points} pts / completion</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>30-Day Activity</Text>
      <View style={[styles.heatmapContainer, { backgroundColor: colors.surface }]}>
        {heatmap.map((done, i) => (
          <View 
            key={i} 
            style={[
              styles.heatCell, 
              { 
                backgroundColor: done ? colors.teal : colors.surfaceStrong,
                opacity: done ? 1 : 0.5
              }
            ]} 
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Pressable onPress={handleDelete} style={[styles.deleteBtn, { backgroundColor: colors.surfaceStrong }]}>
          <Feather name="trash-2" size={18} color={colors.destructive} />
          <Text style={[styles.deleteText, { color: colors.destructive }]}>Remove Habit</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  desc: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  heatmapContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 16,
    borderRadius: 16,
    marginBottom: 40,
  },
  heatCell: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  footer: {
    marginTop: "auto",
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
