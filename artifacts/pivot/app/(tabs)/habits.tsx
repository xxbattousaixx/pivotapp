import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { SUGGESTIONS, CATEGORIES, ICONS } from "@/constants/data";

export default function HabitsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { actions, addAction, removeAction } = usePivot();
  
  const [tab, setTab] = useState<"mine" | "discover">("mine");
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? SUGGESTIONS : SUGGESTIONS.filter(s => s.category === filter);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 24) + (Platform.OS === 'web' ? 40 : 0) }]}>
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Habits</Text>
      </View>

      <View style={[styles.segControl, { backgroundColor: colors.surfaceStrong }]}>
        <Pressable 
          style={[styles.segBtn, tab === "mine" && { backgroundColor: colors.card }]} 
          onPress={() => setTab("mine")}
        >
          <Text style={[styles.segText, { color: tab === "mine" ? colors.foreground : colors.textMuted }]}>My Habits</Text>
        </Pressable>
        <Pressable 
          style={[styles.segBtn, tab === "discover" && { backgroundColor: colors.card }]} 
          onPress={() => setTab("discover")}
        >
          <Text style={[styles.segText, { color: tab === "discover" ? colors.foreground : colors.textMuted }]}>Discover</Text>
        </Pressable>
      </View>

      {tab === "mine" ? (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 }]}>
          {actions.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="compass" size={32} color={colors.teal} style={{ marginBottom: 16 }} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No habits yet</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>Tap Discover to find suggestions</Text>
            </View>
          ) : (
            actions.map(a => {
              const IconName = ICONS[a.icon] || "zap";
              const cat = CATEGORIES[a.category];
              return (
                <Pressable 
                  key={a.id} 
                  style={[styles.habitItem, { backgroundColor: colors.surface }]}
                  onPress={() => router.push(`/habit/${a.id}`)}
                >
                  <View style={[styles.actionIcon, { backgroundColor: cat.glow }]}>
                    <Feather name={IconName as any} size={16} color={cat.color} />
                  </View>
                  <View style={styles.actionInfo}>
                    <Text style={[styles.actionTitle, { color: colors.foreground }]}>{a.title}</Text>
                    <Text style={[styles.actionDesc, { color: colors.textMuted }]}>+{a.points} pts each</Text>
                  </View>
                  <Pressable onPress={() => removeAction(a.id)} style={styles.iconBtn}>
                    <Feather name="x" size={20} color={colors.textMuted} />
                  </Pressable>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            <FilterChip active={filter === "all"} onPress={() => setFilter("all")} label="All" color={colors.foreground} />
            <FilterChip active={filter === "wealth"} onPress={() => setFilter("wealth")} label="Wealth" color={CATEGORIES.wealth.color} />
            <FilterChip active={filter === "health"} onPress={() => setFilter("health")} label="Health" color={CATEGORIES.health.color} />
            <FilterChip active={filter === "mind"} onPress={() => setFilter("mind")} label="Mind" color={CATEGORIES.mind.color} />
          </ScrollView>

          <ScrollView contentContainerStyle={[styles.grid, { paddingBottom: 120 }]}>
            {filtered.map(s => {
              const has = !!actions.find(a => a.id === s.id);
              const cat = CATEGORIES[s.category];
              const IconName = ICONS[s.icon] || "zap";
              return (
                <View key={s.id} style={[styles.discoverCard, { backgroundColor: colors.surface }]}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.actionIcon, { backgroundColor: cat.glow }]}>
                      <Feather name={IconName as any} size={16} color={cat.color} />
                    </View>
                    <Pressable 
                      style={[styles.addBtn, { backgroundColor: has ? colors.surfaceStrong : colors.teal }]}
                      onPress={() => !has && addAction(s)}
                    >
                      {has ? <Feather name="check" size={16} color={colors.foreground} /> : <Feather name="plus" size={16} color={colors.ink} />}
                    </Pressable>
                  </View>
                  <Text style={[styles.cardTitle, { color: colors.foreground }]}>{s.title}</Text>
                  <Text style={[styles.cardDesc, { color: colors.textMuted }]}>{s.desc}</Text>
                  <View style={[styles.catBadge, { backgroundColor: cat.glow }]}>
                    <Text style={[styles.catBadgeText, { color: cat.color }]}>{cat.label}</Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function FilterChip({ active, onPress, label, color }: { active: boolean; onPress: () => void; label: string; color: string }) {
  const colors = useColors();
  return (
    <Pressable 
      onPress={onPress}
      style={[
        styles.filterChip, 
        { 
          backgroundColor: active ? color : colors.surface,
          borderColor: active ? color : colors.border
        }
      ]}
    >
      <Text style={{ color: active ? colors.ink : colors.foreground, fontWeight: "600", fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "700",
  },
  segControl: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 4,
    borderRadius: 12,
    marginBottom: 20,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  segText: {
    fontWeight: "600",
    fontSize: 15,
  },
  content: {
    paddingHorizontal: 20,
    gap: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 15,
  },
  habitItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 13,
  },
  iconBtn: {
    padding: 8,
  },
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 20,
    maxHeight: 40,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },
  discoverCard: {
    width: "48%",
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    lineHeight: 20,
  },
  cardDesc: {
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },
  catBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
});
