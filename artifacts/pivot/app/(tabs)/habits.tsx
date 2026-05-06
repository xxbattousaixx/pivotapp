import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import {
  SUGGESTIONS,
  CATEGORIES,
  ICONS,
  BUNDLES,
  SORT_OPTIONS,
  type SortOption,
  type Suggestion,
  type Category,
  type Bundle,
  DIFFICULTY_RANK,
  getDifficulty,
  getMinutes,
  getPopularity,
} from "@/constants/data";
import { HabitMarketCard } from "@/components/HabitMarketCard";
import { BundleCard } from "@/components/BundleCard";
import { HabitDetailSheet } from "@/components/HabitDetailSheet";
import { BundleDetailSheet } from "@/components/BundleDetailSheet";
import { HabitFinderSheet } from "@/components/HabitFinderSheet";
import { ImmersiveHabitCard } from "@/components/ImmersiveHabitCard";

type Tab = "mine" | "discover";
type Filter = "all" | Category;

export default function HabitsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { actions, addAction, addActions, removeAction } = usePivot();

  const [tab, setTab] = useState<Tab>("discover");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("popular");
  const [sortOpen, setSortOpen] = useState(false);

  // Detail sheet state
  const [activeHabit, setActiveHabit] = useState<Suggestion | null>(null);
  const [habitSheetVisible, setHabitSheetVisible] = useState(false);
  const [activeBundle, setActiveBundle] = useState<Bundle | null>(null);
  const [bundleSheetVisible, setBundleSheetVisible] = useState(false);
  
  // Finder state
  const [finderVisible, setFinderVisible] = useState(false);
  const [matchedHabits, setMatchedHabits] = useState<Suggestion[] | null>(null);

  const ownedIds = useMemo(() => new Set(actions.map((a) => a.id)), [actions]);

  // Counts per category, used in the filter chip labels.
  const counts = useMemo(() => {
    const c = { all: SUGGESTIONS.length, wealth: 0, health: 0, mind: 0 };
    SUGGESTIONS.forEach((s) => {
      c[s.category]++;
    });
    return c;
  }, []);

  // Trending strip = up to 5 trending habits, biased by popularity.
  const trending = useMemo(
    () =>
      SUGGESTIONS.filter((s) => s.trending)
        .sort((a, b) => getPopularity(b) - getPopularity(a))
        .slice(0, 5),
    []
  );

  // "Recommended for you" — categories the user is missing or thin on.
  const recommended = useMemo(() => {
    const ownedByCat = { wealth: 0, health: 0, mind: 0 } as Record<Category, number>;
    actions.forEach((a) => ownedByCat[a.category]++);
    // The category with the fewest owned habits wins — surface up to 4.
    const lightest = (Object.keys(ownedByCat) as Category[]).sort(
      (a, b) => ownedByCat[a] - ownedByCat[b]
    )[0];
    const cands = SUGGESTIONS.filter(
      (s) => s.category === lightest && !ownedIds.has(s.id)
    ).sort((a, b) => getPopularity(b) - getPopularity(a));
    return { category: lightest, items: cands.slice(0, 4) };
  }, [actions, ownedIds]);

  // The main grid result, after search + filter + sort.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let base: Suggestion[] = SUGGESTIONS;
    if (filter !== "all") base = base.filter((s) => s.category === filter);
    if (q) {
      base = base.filter((s) => {
        if (s.title.toLowerCase().includes(q)) return true;
        if (s.desc.toLowerCase().includes(q)) return true;
        if (s.proof?.toLowerCase().includes(q)) return true;
        if (s.tags?.some((t) => t.toLowerCase().includes(q))) return true;
        return false;
      });
    }
    const sorted = [...base];
    switch (sort) {
      case "popular":
        sorted.sort((a, b) => getPopularity(b) - getPopularity(a));
        break;
      case "points":
        sorted.sort((a, b) => b.points - a.points);
        break;
      case "easiest":
        sorted.sort(
          (a, b) =>
            DIFFICULTY_RANK[getDifficulty(a)] - DIFFICULTY_RANK[getDifficulty(b)]
        );
        break;
      case "quickest":
        sorted.sort((a, b) => {
          const am = getMinutes(a) || 9999;
          const bm = getMinutes(b) || 9999;
          return am - bm;
        });
        break;
    }
    return sorted;
  }, [filter, query, sort]);

  // Subtle haptic feedback on chip change.
  const onPickFilter = useCallback((f: Filter) => {
    Haptics.selectionAsync();
    setFilter(f);
  }, []);

  const onPickSort = useCallback((s: SortOption) => {
    Haptics.selectionAsync();
    setSort(s);
    setSortOpen(false);
  }, []);

  const openHabit = (h: Suggestion) => {
    setActiveHabit(h);
    setHabitSheetVisible(true);
  };
  const openBundle = (b: Bundle) => {
    Haptics.selectionAsync();
    setActiveBundle(b);
    setBundleSheetVisible(true);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop:
            Math.max(insets.top, 24) + (Platform.OS === "web" ? 40 : 0),
        },
      ]}
    >
      {/* Title row */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
            Discover · Build a better self
          </Text>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>
            Habit Market
          </Text>
        </View>
      </View>

      {/* Tab segment */}
      <View style={[styles.segControl, { backgroundColor: colors.surfaceStrong }]}>
        <Pressable
          style={[styles.segBtn, tab === "discover" && { backgroundColor: colors.card }]}
          onPress={() => setTab("discover")}
        >
          <Text
            style={[
              styles.segText,
              { color: tab === "discover" ? colors.foreground : colors.textMuted },
            ]}
          >
            Discover
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segBtn, tab === "mine" && { backgroundColor: colors.card }]}
          onPress={() => setTab("mine")}
        >
          <Text
            style={[
              styles.segText,
              { color: tab === "mine" ? colors.foreground : colors.textMuted },
            ]}
          >
            My Habits {actions.length > 0 ? `· ${actions.length}` : ""}
          </Text>
        </Pressable>
      </View>

      {tab === "mine" ? (
        <MineList
          colors={colors}
          actions={actions}
          openHabit={openHabit}
          removeAction={removeAction}
          goDiscover={() => setTab("discover")}
        />
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Search */}
          <View
            style={[
              styles.searchBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="search" size={16} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search habits, tags, outcomes…"
              placeholderTextColor={colors.textFaint}
              style={[styles.searchInput, { color: colors.foreground }]}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery("")} hitSlop={10}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* AI Finder Button */}
          {!query && !matchedHabits && (
            <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
              <Pressable
                onPress={() => setFinderVisible(true)}
                style={({ pressed }) => [
                  styles.finderBtn,
                  { backgroundColor: "#070D1E", borderColor: "#F59E0B" },
                  pressed && { opacity: 0.8 }
                ]}
              >
                <View style={styles.finderBtnInner}>
                  <Feather name="compass" size={20} color="#FBBF24" />
                  <Text style={styles.finderBtnText}>Find My Habits · AI Match</Text>
                </View>
              </Pressable>
            </View>
          )}

          {/* Matched Results */}
          {!query && matchedHabits && (
            <View style={{ paddingHorizontal: 16, marginBottom: 32 }}>
              <View style={styles.matchedHeader}>
                <View style={styles.matchedTitleWrap}>
                  <Feather name="zap" size={18} color="#FBBF24" />
                  <Text style={[styles.matchedTitle, { color: colors.foreground }]}>Matched for you</Text>
                  <View style={styles.matchedBadge}>
                    <Text style={styles.matchedBadgeText}>{matchedHabits.length} matches</Text>
                  </View>
                </View>
                <Pressable onPress={() => setMatchedHabits(null)} hitSlop={15} style={styles.matchedClose}>
                  <Feather name="x" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
              
              <View style={{ gap: 12 }}>
                {matchedHabits.map((h, i) => (
                  <ImmersiveHabitCard
                    key={h.id}
                    habit={h}
                    added={ownedIds.has(h.id)}
                    onAdd={() => addAction(h)}
                    onPreview={() => openHabit(h)}
                    index={i}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Bundles row — the editorial layer */}
          {!query && !matchedHabits ? (
            <>
              <SectionHeader
                title="Curated bundles"
                kicker="Add a starter pack in one tap"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.bundlesRow}
              >
                {BUNDLES.map((b) => {
                  const habits = b.habitIds
                    .map((id) => SUGGESTIONS.find((s) => s.id === id))
                    .filter(Boolean) as Suggestion[];
                  const owned = habits.filter((h) => ownedIds.has(h.id)).length;
                  return (
                    <BundleCard
                      key={b.id}
                      bundle={b}
                      ownedCount={owned}
                      totalCount={habits.length}
                      onPress={() => openBundle(b)}
                    />
                  );
                })}
              </ScrollView>

              {/* Trending — only show on the unfiltered view */}
              {trending.length > 0 ? (
                <>
                  <SectionHeader
                    title="Trending this week"
                    kicker="What people are picking up right now"
                    icon="trending-up"
                  />
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.trendingRow}
                  >
                    {trending.map((h) => (
                      <TrendingChip
                        key={h.id}
                        habit={h}
                        added={ownedIds.has(h.id)}
                        onPress={() => openHabit(h)}
                      />
                    ))}
                  </ScrollView>
                </>
              ) : null}

              {/* Recommended */}
              {recommended.items.length > 0 ? (
                <>
                  <SectionHeader
                    title={`Recommended · ${CATEGORIES[recommended.category].label}`}
                    kicker={`You're light on ${CATEGORIES[recommended.category].label.toLowerCase()} — these fit your stack`}
                    icon="sparkles"
                  />
                  <View style={styles.gridSlim}>
                    {recommended.items.map((h, i) => (
                      <HabitMarketCard
                        key={h.id}
                        habit={h}
                        added={ownedIds.has(h.id)}
                        onAdd={() => addAction(h)}
                        onPreview={() => openHabit(h)}
                        index={i}
                      />
                    ))}
                  </View>
                </>
              ) : null}
            </>
          ) : null}

          {/* Filters and sort */}
          <View style={styles.filterBarWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              <FilterChip
                active={filter === "all"}
                onPress={() => onPickFilter("all")}
                label="All"
                count={counts.all}
                color={colors.foreground}
              />
              <FilterChip
                active={filter === "wealth"}
                onPress={() => onPickFilter("wealth")}
                label="Wealth"
                count={counts.wealth}
                color={CATEGORIES.wealth.color}
              />
              <FilterChip
                active={filter === "health"}
                onPress={() => onPickFilter("health")}
                label="Health"
                count={counts.health}
                color={CATEGORIES.health.color}
              />
              <FilterChip
                active={filter === "mind"}
                onPress={() => onPickFilter("mind")}
                label="Mind"
                count={counts.mind}
                color={CATEGORIES.mind.color}
              />
            </ScrollView>

            <View style={{ position: "relative" }}>
              <Pressable
                onPress={() => setSortOpen((v) => !v)}
                style={[
                  styles.sortBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Feather name="sliders" size={13} color={colors.textMuted} />
                <Text style={[styles.sortText, { color: colors.foreground }]}>
                  {SORT_OPTIONS.find((s) => s.id === sort)?.label}
                </Text>
                <Feather
                  name={sortOpen ? "chevron-up" : "chevron-down"}
                  size={13}
                  color={colors.textMuted}
                />
              </Pressable>

              {sortOpen ? (
                <View
                  style={[
                    styles.sortMenu,
                    {
                      backgroundColor: colors.inkElevated,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.id}
                      onPress={() => onPickSort(opt.id)}
                      style={[
                        styles.sortItem,
                        sort === opt.id && { backgroundColor: colors.surface },
                      ]}
                    >
                      <Text
                        style={[
                          styles.sortItemText,
                          {
                            color:
                              sort === opt.id ? colors.teal : colors.foreground,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                      {sort === opt.id ? (
                        <Feather name="check" size={14} color={colors.teal} />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          </View>

          {/* Result heading */}
          <View style={styles.resultHead}>
            <Text style={[styles.resultCount, { color: colors.textMuted }]}>
              {filtered.length} {filtered.length === 1 ? "habit" : "habits"}
              {query ? ` for "${query}"` : ""}
            </Text>
          </View>

          {/* Grid */}
          {filtered.length === 0 ? (
            <EmptyResult colors={colors} onClear={() => { setQuery(""); setFilter("all"); }} />
          ) : (
            <View style={styles.grid}>
              {filtered.map((h, i) => (
                <HabitMarketCard
                  key={h.id}
                  habit={h}
                  added={ownedIds.has(h.id)}
                  onAdd={() => addAction(h)}
                  onPreview={() => openHabit(h)}
                  index={i}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* Sheets */}
      <HabitFinderSheet
        visible={finderVisible}
        onClose={() => setFinderVisible(false)}
        onResults={(results) => setMatchedHabits(results)}
      />
      <HabitDetailSheet
        habit={activeHabit}
        added={activeHabit ? ownedIds.has(activeHabit.id) : false}
        visible={habitSheetVisible}
        onClose={() => setHabitSheetVisible(false)}
        onAdd={() => activeHabit && addAction(activeHabit)}
        onRemove={() => activeHabit && removeAction(activeHabit.id)}
      />
      <BundleDetailSheet
        bundle={activeBundle}
        habits={
          activeBundle
            ? (activeBundle.habitIds
                .map((id) => SUGGESTIONS.find((s) => s.id === id))
                .filter(Boolean) as Suggestion[])
            : []
        }
        ownedIds={ownedIds}
        visible={bundleSheetVisible}
        onClose={() => setBundleSheetVisible(false)}
        onAddAll={() => {
          if (!activeBundle) return;
          const sugs = activeBundle.habitIds
            .map((id) => SUGGESTIONS.find((s) => s.id === id))
            .filter(Boolean) as Suggestion[];
          addActions(sugs);
        }}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Sub-components

function MineList({
  colors,
  actions,
  openHabit,
  removeAction,
  goDiscover,
}: {
  colors: ReturnType<typeof useColors>;
  actions: Suggestion[];
  openHabit: (h: Suggestion) => void;
  removeAction: (id: string) => void;
  goDiscover: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 }]}>
      {actions.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: colors.tealGlow },
            ]}
          >
            <Feather name="compass" size={28} color={colors.teal} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No habits yet
          </Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            Open Discover to find a starter pack — or pick one habit to begin.
          </Text>
          <Pressable
            onPress={goDiscover}
            style={[styles.emptyCTA, { backgroundColor: colors.teal }]}
          >
            <Feather name="compass" size={14} color={colors.ink} />
            <Text style={[styles.emptyCTAText, { color: colors.ink }]}>
              Browse Discover
            </Text>
          </Pressable>
        </View>
      ) : (
        actions.map((a) => {
          const IconName = ICONS[a.icon] || "zap";
          const cat = CATEGORIES[a.category];
          return (
            <Pressable
              key={a.id}
              style={[styles.habitItem, { backgroundColor: colors.surface }]}
              onPress={() => router.push(`/habit/${a.id}`)}
              onLongPress={() => openHabit(a)}
            >
              <View style={[styles.actionIcon, { backgroundColor: cat.glow }]}>
                <Feather name={IconName as any} size={16} color={cat.color} />
              </View>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.foreground }]}>
                  {a.title}
                </Text>
                <Text style={[styles.actionDesc, { color: colors.textMuted }]}>
                  +{a.points} pts each · {cat.label}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  removeAction(a.id);
                }}
                style={styles.iconBtn}
                hitSlop={10}
              >
                <Feather name="x" size={20} color={colors.textMuted} />
              </Pressable>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

function FilterChip({
  active,
  onPress,
  label,
  count,
  color,
}: {
  active: boolean;
  onPress: () => void;
  label: string;
  count: number;
  color: string;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterChip,
        {
          backgroundColor: active ? color : colors.surface,
          borderColor: active ? color : colors.border,
        },
      ]}
    >
      <Text
        style={{
          color: active ? colors.ink : colors.foreground,
          fontWeight: "700",
          fontSize: 13,
        }}
      >
        {label}
      </Text>
      <View
        style={[
          styles.chipCount,
          {
            backgroundColor: active ? "rgba(11,16,34,0.15)" : colors.surfaceStrong,
          },
        ]}
      >
        <Text
          style={{
            color: active ? colors.ink : colors.textMuted,
            fontSize: 10,
            fontWeight: "700",
          }}
        >
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

function SectionHeader({
  title,
  kicker,
  icon,
}: {
  title: string;
  kicker?: string;
  icon?: any;
}) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {icon && <Feather name={icon === "sparkles" ? "star" : icon} size={13} color={colors.teal} />}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {title}
          </Text>
        </View>
        {kicker ? (
          <Text style={[styles.sectionKicker, { color: colors.textMuted }]}>
            {kicker}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function TrendingChip({
  habit,
  added,
  onPress,
}: {
  habit: Suggestion;
  added: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const cat = CATEGORIES[habit.category];
  const IconName = ICONS[habit.icon] || "zap";
  const press = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  return (
    <Animated.View style={style}>
      <Pressable
        onPress={onPress}
        onPressIn={() => (press.value = withSpring(0.96))}
        onPressOut={() => (press.value = withSpring(1))}
        style={[
          styles.trendingChip,
          { backgroundColor: colors.inkElevated, borderColor: colors.border },
        ]}
      >
        <View style={[styles.trendingChipIcon, { backgroundColor: cat.glow }]}>
          <Feather name={IconName as any} size={14} color={cat.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.trendingTitle, { color: colors.foreground }]} numberOfLines={1}>
            {habit.title}
          </Text>
          <Text style={[styles.trendingProof, { color: cat.color }]} numberOfLines={1}>
            {habit.proof || `+${habit.points} pts`}
          </Text>
        </View>
        {added ? (
          <View
            style={[styles.trendingAddedBadge, { backgroundColor: colors.tealGlow }]}
          >
            <Feather name="check" size={11} color={colors.teal} />
          </View>
        ) : (
          <Feather name="arrow-right" size={14} color={colors.textMuted} />
        )}
      </Pressable>
    </Animated.View>
  );
}

function EmptyResult({
  colors,
  onClear,
}: {
  colors: ReturnType<typeof useColors>;
  onClear: () => void;
}) {
  return (
    <View style={styles.emptyResult}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
        <Feather name="search" size={24} color={colors.textMuted} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        No matches
      </Text>
      <Text style={[styles.emptySub, { color: colors.textMuted }]}>
        Try fewer keywords, or clear your filters.
      </Text>
      <Pressable
        onPress={onClear}
        style={[styles.emptyCTA, { backgroundColor: colors.surfaceStrong }]}
      >
        <Text style={[styles.emptyCTAText, { color: colors.foreground }]}>
          Clear filters
        </Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  segControl: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  segText: {
    fontWeight: "600",
    fontSize: 14,
  },
  // Search
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
    margin: 0,
  },
  // Section header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  sectionKicker: {
    fontSize: 12,
    marginTop: 2,
  },
  // Bundles row
  bundlesRow: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  // Trending row
  trendingRow: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 10,
  },
  trendingChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 220,
    maxWidth: 260,
  },
  trendingChipIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  trendingTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  trendingProof: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  trendingAddedBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  // Filter bar
  filterBarWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 20,
    marginBottom: 4,
    marginTop: 4,
    zIndex: 10,
  },
  filterRow: {
    paddingLeft: 20,
    gap: 8,
    paddingRight: 8,
    alignItems: "center",
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipCount: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    minWidth: 22,
    alignItems: "center",
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  sortText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sortMenu: {
    position: "absolute",
    top: 40,
    right: 0,
    minWidth: 160,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 4,
    zIndex: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  sortItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  sortItemText: {
    fontSize: 13,
    fontWeight: "600",
  },
  // Result counts
  resultHead: {
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  // Grids
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },
  gridSlim: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  // My habits list
  content: {
    paddingHorizontal: 20,
    gap: 12,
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
  // Empty states
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
    borderRadius: 16,
    marginTop: 24,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 18,
    maxWidth: 260,
  },
  emptyCTA: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyCTAText: {
    fontSize: 14,
    fontWeight: "700",
  },
  emptyResult: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  finderBtn: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  finderBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  finderBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  matchedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  matchedTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  matchedTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  matchedBadge: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  matchedBadgeText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
    fontWeight: "700",
  },
  matchedClose: {
    padding: 4,
  },
});
