import React, { useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient as SvgGrad,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { ActionRow } from "@/components/ActionRow";
import { ProgressRing } from "@/components/ProgressRing";
import { projectSavings } from "@/lib/calc";

const { width: SCREEN_W } = Dimensions.get("window");
const CHART_W = SCREEN_W - 40;
const CHART_H = 170;
const PAD_T = 28;
const PAD_B = 22;
const PAD_L = 12;
const PAD_R = 12;
const INNER_W = CHART_W - PAD_L - PAD_R;
const INNER_H = CHART_H - PAD_T - PAD_B;

const HORIZONS = [
  { years: 0, label: "Now" },
  { years: 1, label: "1 yr" },
  { years: 3, label: "3 yr" },
  { years: 5, label: "5 yr" },
  { years: 10, label: "10 yr" },
];

function futureValue(annualSavings: number, years: number): number {
  if (annualSavings <= 0 || years === 0) return 0;
  const r = 0.07 / 12;
  const n = years * 12;
  return (annualSavings / 12) * ((Math.pow(1 + r, n) - 1) / r);
}

function formatAmount(v: number): string {
  if (v === 0) return "$0";
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${Math.round(v / 1_000)}K`;
  return `$${Math.round(v)}`;
}

function ProjectionChart({ data }: { data: { label: string; value: number }[] }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);

  const pts = data.map((d, i) => ({
    x: PAD_L + (i / (data.length - 1)) * INNER_W,
    y: PAD_T + INNER_H - (d.value / maxVal) * INNER_H,
    label: d.label,
    value: d.value,
  }));

  let linePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const cx = (pts[i - 1].x + pts[i].x) / 2;
    linePath += ` C ${cx} ${pts[i - 1].y} ${cx} ${pts[i].y} ${pts[i].x} ${pts[i].y}`;
  }
  const areaPath =
    `${linePath} L ${pts[pts.length - 1].x} ${CHART_H - PAD_B} L ${pts[0].x} ${CHART_H - PAD_B} Z`;

  return (
    <View style={{ width: CHART_W, height: CHART_H }}>
      <Svg width={CHART_W} height={CHART_H}>
        <Defs>
          <SvgGrad id="amberFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
            <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
          </SvgGrad>
        </Defs>

        {[0.25, 0.5, 0.75].map(f => (
          <Path
            key={f}
            d={`M ${PAD_L} ${PAD_T + INNER_H * (1 - f)} L ${CHART_W - PAD_R} ${PAD_T + INNER_H * (1 - f)}`}
            stroke="rgba(245,158,11,0.12)"
            strokeWidth="1"
            strokeDasharray="4,5"
          />
        ))}

        <Path d={areaPath} fill="url(#amberFill)" />
        <Path
          d={linePath}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {pts.map((pt, i) => (
          <React.Fragment key={i}>
            <SvgText
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              fill="#FBBF24"
              fontSize="11"
              fontWeight="600"
            >
              {formatAmount(pt.value)}
            </SvgText>
            <Circle cx={pt.x} cy={pt.y} r={8} fill="rgba(245,158,11,0.15)" />
            <Circle
              cx={pt.x}
              cy={pt.y}
              r={4.5}
              fill="#040810"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
            <SvgText
              x={pt.x}
              y={CHART_H - 5}
              textAnchor="middle"
              fill="rgba(244,245,251,0.45)"
              fontSize="10.5"
            >
              {pt.label}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    user, levelInfo, points, streak,
    actions, todayDone, toggleAction, completions,
  } = usePivot();

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const { projectionData, isPotential, tenYearValue } = useMemo(() => {
    const annual1 = projectSavings(completions, actions, 1);
    const hasSavings = annual1 > 0;
    const baseAnnual = hasSavings ? annual1 : 50 * 12;
    const data = HORIZONS.map(h => ({
      label: h.label,
      value: Math.round(futureValue(baseAnnual, h.years)),
    }));
    return {
      projectionData: data,
      isPotential: !hasSavings,
      tenYearValue: data[4]?.value ?? 0,
    };
  }, [completions, actions]);

  const completedToday = todayDone.length;
  const totalToday = actions.length;
  const dayProgress = totalToday ? (completedToday / totalToday) * 100 : 0;
  const levelPct = (levelInfo.progress / levelInfo.needed) * 100;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 24) + (Platform.OS === "web" ? 40 : 0),
        paddingBottom: 100,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F59E0B" />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.name}>{user?.name?.split(" ")[0] || "Traveler"}</Text>
        </View>
        <Pressable style={styles.streakPill}>
          <Feather name="zap" size={13} color="#FACC15" />
          <Text style={styles.streakText}>{streak}d streak</Text>
        </Pressable>
      </View>

      {/* Projection Hero */}
      <Animated.View entering={FadeInDown.duration(600)} style={styles.heroCard}>
        <LinearGradient
          colors={["rgba(245,158,11,0.1)", "rgba(4,8,16,0)"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.2, y: 1 }}
        />
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroEyebrow}>FINANCIAL HORIZON</Text>
            <Text style={styles.heroTitle}>
              {isPotential ? "Your potential" : "At your pace"}
            </Text>
            {isPotential && (
              <Text style={styles.potentialNote}>Add wealth habits to personalise</Text>
            )}
          </View>
          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>Lv.{levelInfo.level}</Text>
          </View>
        </View>

        <ProjectionChart data={projectionData} />

        <View style={styles.heroFooter}>
          <View>
            <Text style={styles.heroFooterLabel}>10-year projection</Text>
            <Text style={styles.heroFooterValue}>{formatAmount(tenYearValue)}</Text>
          </View>
          <View style={styles.projBadge}>
            <Feather name="trending-up" size={12} color="#F59E0B" />
            <Text style={styles.projBadgeText}>7% avg. return</Text>
          </View>
        </View>
      </Animated.View>

      {/* Level progress */}
      <Animated.View entering={FadeInDown.delay(100).duration(500)} style={[styles.levelCard, { borderColor: "rgba(245,158,11,0.18)", borderWidth: 1, backgroundColor: "#0A0E1C" }]}>
        <View style={styles.levelRow}>
          <Text style={[styles.levelLabel, { color: "rgba(244,245,251,0.5)" }]}>
            <Text style={{ color: "#F59E0B", fontWeight: "700" }}>Lv.{levelInfo.level}</Text>{"  "}·{"  "}{points.toLocaleString()} pts
          </Text>
          <Text style={[styles.levelLabel, { color: "rgba(244,245,251,0.3)" }]}>
            {levelInfo.progress}/{levelInfo.needed} to next
          </Text>
        </View>
        <View style={[styles.levelTrack, { backgroundColor: "rgba(255,255,255,0.06)" }]}>
          <LinearGradient
            colors={["#FBBF24", "#F59E0B"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.levelFill, { width: `${Math.max(levelPct, 3)}%` }]}
          />
        </View>
      </Animated.View>

      {/* Today's Habits */}
      <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.todaySection}>
        <View style={styles.todayHeader}>
          <View>
            <Text style={styles.todayEyebrow}>TODAY</Text>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {completedToday === totalToday && totalToday > 0 ? "All done! 🔥" : "Your habits"}
            </Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
              {completedToday} of {totalToday} complete
            </Text>
          </View>
          <View style={styles.ringContainer}>
            <ProgressRing progress={dayProgress} size={50} strokeWidth={4} />
            <View style={styles.ringTextContainer}>
              <Text style={[styles.ringText, { color: colors.foreground }]}>
                {Math.round(dayProgress)}%
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsList}>
          {actions.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
              <Text style={{ color: colors.textMuted, marginBottom: 14, textAlign: "center" }}>
                No habits yet. Start building your future.
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/habits")}
                style={styles.addBtn}
              >
                <LinearGradient
                  colors={["#F59E0B", "#D97706"]}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
                <Text style={styles.addBtnText}>Browse Habits</Text>
              </Pressable>
            </View>
          ) : (
            actions.map(a => (
              <ActionRow
                key={a.id}
                action={a}
                done={todayDone.includes(a.id)}
                onToggle={() => toggleAction(a.id)}
              />
            ))
          )}
        </View>
      </Animated.View>

      {/* Discover card */}
      <Animated.View entering={FadeInDown.delay(300).duration(500)}>
        <Pressable
          onPress={() => router.push("/(tabs)/habits")}
          style={[styles.discoverCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
        >
          <View style={[styles.discoverIcon, { backgroundColor: "rgba(245,158,11,0.12)" }]}>
            <Feather name="compass" size={18} color="#F59E0B" />
          </View>
          <View style={styles.discoverText}>
            <Text style={[styles.discoverTitle, { color: colors.foreground }]}>
              Discover more habits
            </Text>
            <Text style={[styles.discoverSub, { color: colors.textMuted }]}>
              100 powerful habits ready to add
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.textFaint} />
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#040810",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 12,
    fontWeight: "600",
    color: "#F59E0B",
    marginBottom: 4,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  name: {
    fontSize: 34,
    fontWeight: "900",
    color: "#F4F5FB",
    letterSpacing: -1,
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(250,204,21,0.1)",
    borderWidth: 1,
    borderColor: "rgba(250,204,21,0.28)",
    gap: 5,
  },
  streakText: {
    fontWeight: "700",
    fontSize: 13,
    color: "#FACC15",
  },
  heroCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 20,
    paddingBottom: 16,
    marginBottom: 16,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
    overflow: "hidden",
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: "#F59E0B",
    letterSpacing: 2,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#F4F5FB",
  },
  potentialNote: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
    marginTop: 2,
    fontStyle: "italic",
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "rgba(245,158,11,0.12)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.3)",
  },
  levelBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#F59E0B",
  },
  heroFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(245,158,11,0.12)",
  },
  heroFooterLabel: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
    marginBottom: 2,
  },
  heroFooterValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FBBF24",
  },
  projBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "rgba(245,158,11,0.08)",
  },
  projBadgeText: {
    fontSize: 11,
    color: "#F59E0B",
    fontWeight: "600",
  },
  levelCard: {
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 16,
    marginBottom: 28,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  levelLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  levelTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  levelFill: {
    height: "100%",
    borderRadius: 3,
  },
  todaySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  todayEyebrow: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: "#F59E0B",
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: 14,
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
    padding: 28,
    borderRadius: 16,
    alignItems: "center",
  },
  addBtn: {
    height: 44,
    paddingHorizontal: 24,
    borderRadius: 22,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#040810",
  },
  discoverCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    marginBottom: 40,
  },
  discoverIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  discoverText: {
    flex: 1,
  },
  discoverTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  discoverSub: {
    fontSize: 13,
  },
});
