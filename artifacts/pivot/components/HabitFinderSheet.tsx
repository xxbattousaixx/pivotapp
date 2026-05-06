import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Modal, Dimensions, Platform, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, RadialGradient as SvgRadialGradient, Stop } from "react-native-svg";
import { Suggestion, SUGGESTIONS, getDifficulty, getMinutes, getPopularity } from "@/constants/data";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: () => void;
  onResults: (habits: Suggestion[]) => void;
}

type GoalKey = "energy" | "wealth" | "focus" | "sleep" | "fitness" | "calm" | "creativity" | "relationships";
type TimeKey = 5 | 15 | 30 | 60;
type ObstacleKey = "overwhelmed" | "tired" | "money_tight" | "distracted" | "low_energy" | "stressed" | "lonely" | "stuck";
type DifficultyKey = "easy" | "mix" | "challenge";

const GOALS: { id: GoalKey; label: string; icon: any; color: string; cat: "health" | "wealth" | "mind" }[] = [
  { id: "energy", label: "Energy", icon: "zap", color: "#F59E0B", cat: "health" },
  { id: "wealth", label: "Wealth", icon: "dollar-sign", color: "#FACC15", cat: "wealth" },
  { id: "focus", label: "Focus", icon: "target", color: "#06B6D4", cat: "mind" },
  { id: "sleep", label: "Sleep", icon: "moon", color: "#885CF6", cat: "health" },
  { id: "fitness", label: "Fitness", icon: "activity", color: "#EF4444", cat: "health" },
  { id: "calm", label: "Calm", icon: "heart", color: "#22D3EE", cat: "mind" },
  { id: "creativity", label: "Creativity", icon: "pen-tool", color: "#A78BFA", cat: "mind" },
  { id: "relationships", label: "Connection", icon: "users", color: "#F472B6", cat: "mind" },
];

const TIMES: { id: TimeKey; label: string; sub: string; icon: string }[] = [
  { id: 5, label: "5 minutes", sub: "Just quick wins", icon: "zap" },
  { id: 15, label: "15 minutes", sub: "Room to breathe", icon: "target" },
  { id: 30, label: "30 minutes", sub: "Committed", icon: "activity" },
  { id: 60, label: "1 hour+", sub: "All in", icon: "star" },
];

const OBSTACLES: { id: ObstacleKey; label: string }[] = [
  { id: "overwhelmed", label: "Overwhelmed" },
  { id: "tired", label: "Tired" },
  { id: "money_tight", label: "Money-tight" },
  { id: "distracted", label: "Distracted" },
  { id: "low_energy", label: "Low energy" },
  { id: "stressed", label: "Stressed" },
  { id: "lonely", label: "Lonely" },
  { id: "stuck", label: "Stuck" },
];

const DIFFICULTIES: { id: DifficultyKey; label: string }[] = [
  { id: "easy", label: "Easy Mode" },
  { id: "mix", label: "A Good Mix" },
  { id: "challenge", label: "Challenge Me" },
];

export function HabitFinderSheet({ visible, onClose, onResults }: Props) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);

  const [goals, setGoals] = useState<Set<GoalKey>>(new Set());
  const [time, setTime] = useState<TimeKey | null>(null);
  const [obstacles, setObstacles] = useState<Set<ObstacleKey>>(new Set());
  const [difficulty, setDifficulty] = useState<DifficultyKey | null>(null);

  const slideAnim = useSharedValue(0);
  useEffect(() => {
    slideAnim.value = withTiming(-step * SCREEN_W, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
  }, [step]);

  const bgOrb1 = useSharedValue(0);
  const bgOrb2 = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      setStep(0);
      setGoals(new Set());
      setTime(null);
      setObstacles(new Set());
      setDifficulty(null);

      bgOrb1.value = withRepeat(withTiming(1, { duration: 10000, easing: Easing.inOut(Easing.ease) }), -1, true);
      bgOrb2.value = withRepeat(withTiming(1, { duration: 12000, easing: Easing.inOut(Easing.ease) }), -1, true);
    }
  }, [visible]);

  const canAdvance = () => {
    if (step === 0) return goals.size > 0;
    if (step === 1) return time !== null;
    if (step === 2) return true; // optional
    if (step === 3) return difficulty !== null;
    return false;
  };

  const handleNext = () => {
    if (!canAdvance()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 3) {
      setStep(step + 1);
    } else {
      finishWizard();
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step > 0) {
      setStep(step - 1);
    } else {
      onClose();
    }
  };

  const finishWizard = () => {
    // Scoring logic
    const results = SUGGESTIONS.map((h) => {
      let score = 0;
      const hDiff = getDifficulty(h);
      const hMins = getMinutes(h);
      const hPop = getPopularity(h);

      // +30 Category match
      const selectedCats = new Set([...goals].map(g => GOALS.find(x => x.id === g)?.cat));
      if (selectedCats.has(h.category)) score += 30;

      // +20 Time match
      if (time && hMins <= time) score += 20;

      // +15 Difficulty match
      if (difficulty === "easy" && hDiff === "easy") score += 15;
      else if (difficulty === "mix") score += 15;
      else if (difficulty === "challenge" && (hDiff === "medium" || hDiff === "hard")) score += 15;

      // +10 Obstacle match (tags)
      if (obstacles.size > 0 && h.tags) {
        const obsArr = [...obstacles];
        const hasMatch = h.tags.some(t => {
          const tL = t.toLowerCase();
          return obsArr.some(o => {
            if (o === "tired" || o === "low_energy") return tL.includes("energy") || tL.includes("sleep");
            if (o === "distracted") return tL.includes("focus") || tL.includes("digital");
            if (o === "overwhelmed" || o === "stressed") return tL.includes("calm") || tL.includes("mindful");
            if (o === "money_tight") return tL.includes("money") || tL.includes("spend");
            if (o === "lonely") return tL.includes("connect") || tL.includes("relationship");
            return false;
          });
        });
        if (hasMatch) score += 10;
      }

      // +10 trending
      if (h.trending) score += 10;

      // + popularity base
      score += hPop / 10;

      return { habit: h, score: Math.min(100, score) };
    });

    results.sort((a, b) => b.score - a.score);
    const top = results.slice(0, 30).map(r => r.habit);
    onResults(top);
    onClose();
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${((step + 1) / 4) * 100}%` as `${number}%`,
  }));

  const bgOrb1Props = useAnimatedProps(() => ({
    cx: SCREEN_W * 0.2 + interpolate(bgOrb1.value, [0, 1], [-50, 50]),
    cy: SCREEN_H * 0.3 + interpolate(bgOrb1.value, [0, 1], [50, -50]),
  }));
  const bgOrb2Props = useAnimatedProps(() => ({
    cx: SCREEN_W * 0.8 + interpolate(bgOrb2.value, [0, 1], [50, -50]),
    cy: SCREEN_H * 0.7 + interpolate(bgOrb2.value, [0, 1], [-50, 50]),
  }));

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleBack}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Animated Background */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <LinearGradient colors={["#040810", "#070D1E"]} style={StyleSheet.absoluteFill} />
          <Svg width="100%" height="100%">
            <Defs>
              <SvgRadialGradient id="orb1" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#F59E0B" stopOpacity="0.15" />
                <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </SvgRadialGradient>
              <SvgRadialGradient id="orb2" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#06B6D4" stopOpacity="0.15" />
                <Stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
              </SvgRadialGradient>
            </Defs>
            <AnimatedCircle r={200} fill="url(#orb1)" animatedProps={bgOrb1Props} />
            <AnimatedCircle r={250} fill="url(#orb2)" animatedProps={bgOrb2Props} />
          </Svg>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backBtn} hitSlop={15}>
            <Feather name={step === 0 ? "x" : "arrow-left"} size={24} color="#fff" />
          </Pressable>
          <View style={styles.dotsWrap}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
            ))}
          </View>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, progressStyle]} />
        </View>

        {/* Steps Slider */}
        <Animated.View style={[styles.slider, useAnimatedStyle(() => ({ transform: [{ translateX: slideAnim.value }] }))]}>
          
          {/* Step 1 */}
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What are you chasing?</Text>
            <Text style={styles.stepSub}>Select areas you want to improve.</Text>
            <View style={styles.grid}>
              {GOALS.map(g => {
                const isSel = goals.has(g.id);
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setGoals(prev => {
                        const next = new Set(prev);
                        if (next.has(g.id)) next.delete(g.id);
                        else next.add(g.id);
                        return next;
                      });
                    }}
                    style={[styles.goalChip, isSel && { backgroundColor: `${g.color}20`, borderColor: g.color }]}
                  >
                    <Feather name={g.icon} size={20} color={isSel ? g.color : "rgba(255,255,255,0.4)"} />
                    <Text style={[styles.goalText, isSel && { color: g.color }]}>{g.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Step 2 */}
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>How much time?</Text>
            <Text style={styles.stepSub}>Be realistic about your daily capacity.</Text>
            <View style={styles.list}>
              {TIMES.map(t => {
                const isSel = time === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => { Haptics.selectionAsync(); setTime(t.id); }}
                    style={[styles.timeBtn, isSel && styles.timeBtnActive]}
                  >
                    <View style={[styles.timeIconWrap, isSel && { backgroundColor: "#FBBF24" }]}>
                      <Feather name={t.icon as any} size={20} color={isSel ? "#040810" : "rgba(255,255,255,0.5)"} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.timeLabel, isSel && { color: "#FBBF24" }]}>{t.label}</Text>
                      <Text style={styles.timeSub}>{t.sub}</Text>
                    </View>
                    {isSel && <Feather name="check" size={20} color="#FBBF24" />}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Step 3 */}
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What's holding you back?</Text>
            <Text style={styles.stepSub}>Select any current obstacles (optional).</Text>
            <View style={styles.wrapList}>
              {OBSTACLES.map(o => {
                const isSel = obstacles.has(o.id);
                return (
                  <Pressable
                    key={o.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setObstacles(prev => {
                        const next = new Set(prev);
                        if (next.has(o.id)) next.delete(o.id);
                        else next.add(o.id);
                        return next;
                      });
                    }}
                    style={[styles.obsChip, isSel && styles.obsChipActive]}
                  >
                    <Text style={[styles.obsText, isSel && { color: "#06B6D4" }]}>{o.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Step 4 */}
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Set the difficulty</Text>
            <Text style={styles.stepSub}>How hard do you want to push yourself?</Text>
            <View style={styles.list}>
              {DIFFICULTIES.map(d => {
                const isSel = difficulty === d.id;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => { Haptics.selectionAsync(); setDifficulty(d.id); }}
                    style={[styles.timeBtn, isSel && { borderColor: "#F59E0B", backgroundColor: "rgba(245, 158, 11, 0.1)" }]}
                  >
                    <Text style={[styles.timeLabel, isSel && { color: "#F59E0B" }]}>{d.label}</Text>
                    {isSel && <Feather name="check" size={20} color="#F59E0B" />}
                  </Pressable>
                );
              })}
            </View>
          </View>

        </Animated.View>

        {/* Footer */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <Pressable
            onPress={handleNext}
            disabled={!canAdvance()}
            style={[styles.nextBtn, !canAdvance() && styles.nextBtnDisabled]}
          >
            <Text style={[styles.nextBtnText, !canAdvance() && { color: "rgba(255,255,255,0.4)" }]}>
              {step === 3 ? "Find my habits →" : "Continue"}
            </Text>
          </Pressable>
        </View>

      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#040810",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  dotsWrap: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  dotActive: {
    backgroundColor: "#F59E0B",
  },
  progressTrack: {
    height: 2,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 20,
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#F59E0B",
  },
  slider: {
    flexDirection: "row",
    width: SCREEN_W * 4,
    flex: 1,
  },
  stepContainer: {
    width: SCREEN_W,
    paddingHorizontal: 24,
  },
  stepTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -1,
    marginBottom: 8,
  },
  stepSub: {
    fontSize: 16,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 32,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  goalChip: {
    width: (SCREEN_W - 48 - 12) / 2,
    aspectRatio: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  goalText: {
    color: "rgba(255,255,255,0.8)",
    fontWeight: "600",
    fontSize: 15,
  },
  list: {
    gap: 12,
  },
  timeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    padding: 16,
    borderRadius: 16,
  },
  timeBtnActive: {
    backgroundColor: "rgba(251, 191, 36, 0.1)",
    borderColor: "#FBBF24",
  },
  timeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  timeLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  timeSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.5)",
  },
  wrapList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  obsChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  obsChipActive: {
    backgroundColor: "rgba(6, 182, 212, 0.15)",
    borderColor: "#06B6D4",
  },
  obsText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  nextBtn: {
    backgroundColor: "#F59E0B",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
  },
  nextBtnDisabled: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  nextBtnText: {
    color: "#040810",
    fontSize: 17,
    fontWeight: "800",
  },
});
