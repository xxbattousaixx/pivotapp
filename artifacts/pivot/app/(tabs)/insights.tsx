import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Pressable,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgGrad,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { ObjectiveChartCard } from "@/components/ObjectiveChart";
import { ObjectiveDetailSheet } from "@/components/ObjectiveDetailSheet";
import { LogEntrySheet } from "@/components/LogEntrySheet";
import { Objective } from "@/constants/objectives";
import { router } from "expo-router";
import {
  projectSavings,
  categoryCompletionRate,
  categoryWeeklyRates,
  pointsByCategory,
} from "@/lib/calc";

const { width: SW } = Dimensions.get("window");
const CARD_W = SW - 40;

// ─── SVG arc math ───────────────────────────────────────────────────────────
function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}
/** Build a clockwise SVG arc starting at startDeg and sweeping sweepDeg degrees. */
function buildArc(
  cx: number, cy: number, r: number,
  startDeg: number, sweepDeg: number,
): string {
  if (sweepDeg <= 0) return "";
  const clamped = Math.min(sweepDeg, 359.99);
  const s = polarToXY(cx, cy, r, startDeg);
  const e = polarToXY(cx, cy, r, startDeg + clamped);
  const large = clamped > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

const GAUGE_SIZE = 104;
const GAUGE_R = 38;
const GAUGE_STROKE = 9;
const GAUGE_CX = GAUGE_SIZE / 2;
const GAUGE_CY = GAUGE_SIZE / 2;
const TRACK_START = 225;
const TRACK_SWEEP = 270;

// ─── Arc Gauge ───────────────────────────────────────────────────────────────
function ArcGauge({
  pct, color, label, glow,
}: {
  pct: number; color: string; label: string; glow: string;
}) {
  const track = buildArc(GAUGE_CX, GAUGE_CY, GAUGE_R, TRACK_START, TRACK_SWEEP);
  const fillSweep = (pct / 100) * TRACK_SWEEP;
  const fill = fillSweep > 0 ? buildArc(GAUGE_CX, GAUGE_CY, GAUGE_R, TRACK_START, fillSweep) : "";

  return (
    <View style={styles.gaugeWrapper}>
      <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}>
        <Svg width={GAUGE_SIZE} height={GAUGE_SIZE}>
          <Defs>
            <SvgGrad id={`glow_${label}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={color} stopOpacity="0.5" />
              <Stop offset="100%" stopColor={color} stopOpacity="1" />
            </SvgGrad>
          </Defs>
          {/* Track */}
          <Path
            d={track}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={GAUGE_STROKE}
            strokeLinecap="round"
          />
          {/* Fill */}
          {fill !== "" && (
            <Path
              d={fill}
              fill="none"
              stroke={`url(#glow_${label})`}
              strokeWidth={GAUGE_STROKE}
              strokeLinecap="round"
            />
          )}
          {/* Center percent */}
          <SvgText
            x={GAUGE_CX}
            y={GAUGE_CY - 4}
            textAnchor="middle"
            fill={color}
            fontSize="18"
            fontWeight="800"
          >
            {pct}%
          </SvgText>
          <SvgText
            x={GAUGE_CX}
            y={GAUGE_CY + 13}
            textAnchor="middle"
            fill="rgba(244,245,251,0.45)"
            fontSize="9.5"
            fontWeight="500"
          >
            {label.toUpperCase()}
          </SvgText>
        </Svg>
        {/* Glow halo */}
        {pct > 0 && (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: GAUGE_SIZE / 2,
                shadowColor: color,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
              },
            ]}
            pointerEvents="none"
          />
        )}
      </View>
    </View>
  );
}

// ─── Weekly bar chart ────────────────────────────────────────────────────────
function WeeklyBars({
  data, color, bgColor,
}: {
  data: { rate: number; label: string }[];
  color: string;
  bgColor: string;
}) {
  const maxRate = Math.max(...data.map(d => d.rate), 1);
  const BAR_H = 80;

  return (
    <View style={styles.barsContainer}>
      {data.map((d, i) => {
        const filled = d.rate > 0;
        const barH = Math.max((d.rate / 100) * BAR_H, filled ? 4 : 2);
        const opacity = 0.45 + 0.55 * (i / (data.length - 1));
        return (
          <View key={i} style={styles.barCol}>
            <View style={[styles.barTrack, { height: BAR_H, justifyContent: "flex-end" }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    height: barH,
                    backgroundColor: filled ? color : "rgba(255,255,255,0.06)",
                    opacity: filled ? opacity : 1,
                  },
                ]}
              />
            </View>
            <Text style={[styles.barLabel, { color: "rgba(244,245,251,0.4)" }]}>
              {d.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Trend badge ─────────────────────────────────────────────────────────────
function TrendBadge({ data }: { data: { rate: number; label: string }[] }) {
  if (data.length < 2) return null;
  const current = data[data.length - 1].rate;
  const prev = data[data.length - 2].rate;
  const delta = current - prev;
  const up = delta > 2;
  const down = delta < -2;
  const color = up ? "#22C55E" : down ? "#F43F5E" : "rgba(244,245,251,0.5)";
  const icon = up ? "trending-up" : down ? "trending-down" : "minus";
  const label = up ? `+${delta}%` : down ? `${delta}%` : "Steady";
  return (
    <View style={[styles.trendBadge, { borderColor: color + "44", backgroundColor: color + "12" }]}>
      <Feather name={icon as any} size={12} color={color} />
      <Text style={[styles.trendText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completions, actions, goals, objectives, entries, logEntry, removeEntry } = usePivot();

  const [horizon, setHorizon] = useState(5);
  const [detailObj, setDetailObj] = useState<Objective | null>(null);
  const [logObj, setLogObj] = useState<Objective | null>(null);

  // ── Calculations ──────────────────────────────────────────────────────────
  const wealthRate = useMemo(
    () => categoryCompletionRate(completions, actions, "wealth"),
    [completions, actions],
  );
  const healthRate = useMemo(
    () => categoryCompletionRate(completions, actions, "health"),
    [completions, actions],
  );
  const mindRate = useMemo(
    () => categoryCompletionRate(completions, actions, "mind"),
    [completions, actions],
  );

  const healthWeekly = useMemo(
    () => categoryWeeklyRates(completions, actions, "health"),
    [completions, actions],
  );
  const mindWeekly = useMemo(
    () => categoryWeeklyRates(completions, actions, "mind"),
    [completions, actions],
  );

  const projected = useMemo(
    () => projectSavings(completions, actions, horizon),
    [completions, actions, horizon],
  );

  const hasAnyActions = actions.length > 0;
  const hasHealthActions = actions.some(a => a.category === "health");
  const hasMindActions = actions.some(a => a.category === "mind");

  // Simple FV projection for horizon chart
  function fv(annual: number, yrs: number) {
    if (annual <= 0 || yrs === 0) return 0;
    const r = 0.07 / 12;
    const n = yrs * 12;
    return Math.round((annual / 12) * ((Math.pow(1 + r, n) - 1) / r));
  }
  const ann1 = projectSavings(completions, actions, 1);
  const baseAnn = ann1 > 0 ? ann1 : 50 * 12;
  const projPoints = [
    { label: "Now", v: 0 },
    { label: "1yr", v: fv(baseAnn, 1) },
    { label: "3yr", v: fv(baseAnn, 3) },
    { label: "5yr", v: fv(baseAnn, 5) },
    { label: "10yr", v: fv(baseAnn, 10) },
  ];

  // SVG area chart for projection
  const CW = CARD_W - 32;
  const CH = 130;
  const PT = 24, PB = 20, PL = 8, PR = 8;
  const IW = CW - PL - PR;
  const IH = CH - PT - PB;
  const maxV = Math.max(...projPoints.map(p => p.v), 1);
  const ppts = projPoints.map((p, i) => ({
    x: PL + (i / (projPoints.length - 1)) * IW,
    y: PT + IH - (p.v / maxV) * IH,
    ...p,
  }));
  let projLine = `M ${ppts[0].x} ${ppts[0].y}`;
  for (let i = 1; i < ppts.length; i++) {
    const cx2 = (ppts[i - 1].x + ppts[i].x) / 2;
    projLine += ` C ${cx2} ${ppts[i - 1].y} ${cx2} ${ppts[i].y} ${ppts[i].x} ${ppts[i].y}`;
  }
  const projArea =
    `${projLine} L ${ppts[ppts.length - 1].x} ${CH - PB} L ${ppts[0].x} ${CH - PB} Z`;

  function formatAmt(v: number) {
    if (v === 0) return "$0";
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `$${Math.round(v / 1_000)}K`;
    return `$${v}`;
  }

  const HORIZONS: { label: string; years: number }[] = [
    { label: "1Y", years: 1 },
    { label: "5Y", years: 5 },
    { label: "10Y", years: 10 },
  ];

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: "#040810" }]}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 24) + (Platform.OS === "web" ? 40 : 0),
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>SIGNAL SCAN</Text>
          <Text style={styles.pageTitle}>Insights</Text>
        </View>

        {/* ── LIFE FREQUENCY — Three arc gauges ─────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.sectionCard}>
          <LinearGradient
            colors={["rgba(245,158,11,0.06)", "rgba(4,8,16,0)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
          <View style={styles.cardHeader}>
            <Text style={styles.cardEyebrow}>LIFE FREQUENCY</Text>
            <Text style={styles.cardSubtitle}>30-day completion rate per category</Text>
          </View>

          {!hasAnyActions ? (
            <Text style={styles.emptyNote}>Add habits to see your signal.</Text>
          ) : (
            <View style={styles.gaugesRow}>
              <ArcGauge
                pct={wealthRate}
                color="#F59E0B"
                label="Wealth"
                glow="rgba(245,158,11,0.4)"
              />
              <View style={styles.gaugeDivider} />
              <ArcGauge
                pct={healthRate}
                color="#06B6D4"
                label="Health"
                glow="rgba(6,182,212,0.4)"
              />
              <View style={styles.gaugeDivider} />
              <ArcGauge
                pct={mindRate}
                color="#885CF6"
                label="Mind"
                glow="rgba(136,92,246,0.4)"
              />
            </View>
          )}
        </Animated.View>

        {/* ── BODY SIGNAL — Health weekly trend ────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(80).duration(500)} style={styles.sectionCard}>
          <LinearGradient
            colors={["rgba(6,182,212,0.07)", "rgba(4,8,16,0)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={[styles.cardEyebrow, { color: "#06B6D4" }]}>BODY SIGNAL</Text>
                <Text style={styles.cardTitle}>Health Rhythm</Text>
              </View>
              <TrendBadge data={healthWeekly} />
            </View>
            <Text style={styles.cardSubtitle}>8-week health habit completion</Text>
          </View>

          {!hasHealthActions ? (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyNote}>Add health habits to track your rhythm.</Text>
              <Pressable onPress={() => router.push("/(tabs)/habits")} style={styles.emptyLink}>
                <Text style={[styles.emptyLinkText, { color: "#06B6D4" }]}>Browse Habits →</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <WeeklyBars data={healthWeekly} color="#06B6D4" bgColor="rgba(6,182,212,0.06)" />
              <View style={styles.rateRow}>
                <Text style={styles.rateLargeLabel}>This week</Text>
                <Text style={[styles.rateLargeValue, { color: "#06B6D4" }]}>
                  {healthWeekly[healthWeekly.length - 1]?.rate ?? 0}%
                </Text>
              </View>
            </>
          )}
        </Animated.View>

        {/* ── MIND SIGNAL — Mind weekly trend ──────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(160).duration(500)} style={styles.sectionCard}>
          <LinearGradient
            colors={["rgba(136,92,246,0.07)", "rgba(4,8,16,0)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={[styles.cardEyebrow, { color: "#885CF6" }]}>MIND SIGNAL</Text>
                <Text style={styles.cardTitle}>Clarity Index</Text>
              </View>
              <TrendBadge data={mindWeekly} />
            </View>
            <Text style={styles.cardSubtitle}>8-week mind habit completion</Text>
          </View>

          {!hasMindActions ? (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyNote}>Add mind habits to track your clarity.</Text>
              <Pressable onPress={() => router.push("/(tabs)/habits")} style={styles.emptyLink}>
                <Text style={[styles.emptyLinkText, { color: "#885CF6" }]}>Browse Habits →</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <WeeklyBars data={mindWeekly} color="#885CF6" bgColor="rgba(136,92,246,0.06)" />
              <View style={styles.rateRow}>
                <Text style={styles.rateLargeLabel}>This week</Text>
                <Text style={[styles.rateLargeValue, { color: "#885CF6" }]}>
                  {mindWeekly[mindWeekly.length - 1]?.rate ?? 0}%
                </Text>
              </View>
            </>
          )}
        </Animated.View>

        {/* ── FINANCIAL PROJECTION ─────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(240).duration(500)} style={styles.sectionCard}>
          <LinearGradient
            colors={["rgba(245,158,11,0.08)", "rgba(4,8,16,0)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
          <View style={styles.cardHeader}>
            <Text style={[styles.cardEyebrow, { color: "#F59E0B" }]}>FINANCIAL PROJECTION</Text>
            <Text style={styles.cardTitle}>Wealth Horizon</Text>
          </View>

          <Text style={styles.projAmount}>{formatAmt(fv(baseAnn, horizon))}</Text>
          <Text style={styles.projLabel}>
            {ann1 > 0 ? "at your current pace" : "projected potential"} · {horizon}yr
          </Text>

          <View style={{ width: CW, height: CH, marginVertical: 16 }}>
            <Svg width={CW} height={CH}>
              <Defs>
                <SvgGrad id="projAmber" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                  <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
                </SvgGrad>
              </Defs>
              {[0.33, 0.66].map(f => (
                <Path
                  key={f}
                  d={`M ${PL} ${PT + IH * (1 - f)} L ${CW - PR} ${PT + IH * (1 - f)}`}
                  stroke="rgba(245,158,11,0.1)"
                  strokeWidth="1"
                  strokeDasharray="4,5"
                />
              ))}
              <Path d={projArea} fill="url(#projAmber)" />
              <Path
                d={projLine}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {ppts.map((pt, i) => (
                <React.Fragment key={i}>
                  <SvgText
                    x={pt.x}
                    y={pt.y - 8}
                    textAnchor="middle"
                    fill="#FBBF24"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {formatAmt(pt.v)}
                  </SvgText>
                  <Path
                    d={`M ${pt.x} ${pt.y - 4} L ${pt.x} ${pt.y + 4}`}
                    stroke="#F59E0B"
                    strokeWidth="0"
                    fill="none"
                  />
                  <SvgText
                    x={pt.x}
                    y={CH - 4}
                    textAnchor="middle"
                    fill="rgba(244,245,251,0.4)"
                    fontSize="10"
                  >
                    {pt.label}
                  </SvgText>
                  {/* dot */}
                  <Path
                    d={buildArc(pt.x, pt.y, 4, 0, 359.99)}
                    fill="#040810"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />
                </React.Fragment>
              ))}
            </Svg>
          </View>

          <View style={styles.horizonControl}>
            {HORIZONS.map(h => (
              <Pressable
                key={h.years}
                onPress={() => setHorizon(h.years)}
                style={[
                  styles.horizonBtn,
                  horizon === h.years && styles.horizonBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.horizonBtnText,
                    { color: horizon === h.years ? "#040810" : "rgba(244,245,251,0.5)" },
                  ]}
                >
                  {h.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* ── OBJECTIVES ───────────────────────────────────────────────── */}
        <View style={styles.sectionLabel}>
          <Text style={styles.cardEyebrow}>TRACKED OBJECTIVES</Text>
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
            <Animated.View entering={FadeInDown.delay(300)} style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>No objectives tracked yet.</Text>
              <Pressable
                style={styles.emptyCardBtn}
                onPress={() => router.push("/(tabs)/profile")}
              >
                <Text style={styles.emptyCardBtnText}>Add an objective</Text>
              </Pressable>
            </Animated.View>
          )}
        </View>

        {/* ── LONG-TERM GOALS ───────────────────────────────────────────── */}
        {goals.length > 0 && (
          <>
            <View style={styles.sectionLabel}>
              <Text style={styles.cardEyebrow}>LONG-TERM GOALS</Text>
            </View>
            <View style={styles.goalsContainer}>
              {goals.map(g => (
                <View key={g.id} style={styles.goalCard}>
                  <View style={styles.goalHeader}>
                    <Text style={styles.goalTitle}>{g.title}</Text>
                    <Text style={styles.goalTarget}>
                      {g.target.toLocaleString()} {g.unit}
                    </Text>
                  </View>
                  <View style={styles.goalTrack}>
                    <View style={[styles.goalFill, { width: "15%", backgroundColor: "#885CF6" }]} />
                  </View>
                  <Text style={styles.goalPct}>15% completed</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <ObjectiveDetailSheet
        visible={!!detailObj}
        objective={detailObj}
        entries={detailObj ? (entries[detailObj.id] || []) : []}
        onClose={() => setDetailObj(null)}
        onLog={() => setLogObj(detailObj)}
        onRemoveEntry={date => {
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
  container: { flex: 1 },

  header: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: "#F59E0B",
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 34,
    fontWeight: "900",
    color: "#F4F5FB",
    letterSpacing: -0.5,
  },

  // ─ Cards
  sectionCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 22,
    padding: 20,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    overflow: "hidden",
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 2,
  },
  cardEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#F59E0B",
    marginBottom: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#F4F5FB",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
    marginTop: 2,
  },

  // ─ Gauges
  gaugesRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 8,
  },
  gaugeWrapper: {
    alignItems: "center",
  },
  gaugeDivider: {
    width: 1,
    height: 60,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  // ─ Bars
  barsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
    marginBottom: 12,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
  },
  barTrack: {
    width: "100%",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 3,
    minHeight: 2,
  },
  barLabel: {
    fontSize: 8.5,
    marginTop: 5,
  },

  rateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  rateLargeLabel: {
    fontSize: 12,
    color: "rgba(244,245,251,0.45)",
    fontWeight: "500",
  },
  rateLargeValue: {
    fontSize: 22,
    fontWeight: "800",
  },

  // ─ Trend badge
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  trendText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // ─ Projection
  projAmount: {
    fontSize: 42,
    fontWeight: "900",
    color: "#FBBF24",
    letterSpacing: -1,
  },
  projLabel: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
    fontStyle: "italic",
    marginTop: 2,
  },
  horizonControl: {
    flexDirection: "row",
    gap: 8,
  },
  horizonBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  horizonBtnActive: {
    backgroundColor: "#F59E0B",
  },
  horizonBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },

  // ─ Empty states
  emptyNote: {
    fontSize: 13,
    color: "rgba(244,245,251,0.4)",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 8,
  },
  emptyChart: {
    alignItems: "center",
    paddingVertical: 20,
  },
  emptyLink: {
    marginTop: 8,
  },
  emptyLinkText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // ─ Section labels
  sectionLabel: {
    paddingHorizontal: 24,
    marginBottom: 12,
    marginTop: 8,
  },

  // ─ Objectives
  objectivesContainer: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 20,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
  },
  emptyCardText: {
    fontSize: 14,
    color: "rgba(244,245,251,0.45)",
    marginBottom: 16,
  },
  emptyCardBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "#F59E0B",
  },
  emptyCardBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#040810",
  },

  // ─ Goals
  goalsContainer: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  goalCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F4F5FB",
  },
  goalTarget: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(244,245,251,0.6)",
  },
  goalTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.07)",
    marginBottom: 8,
    overflow: "hidden",
  },
  goalFill: {
    height: "100%",
    borderRadius: 3,
  },
  goalPct: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
  },
});
