import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInRight,
  SlideOutLeft,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { PivotLogo } from "@/components/PivotLogo";
import { PrimaryButton } from "@/components/PrimaryButton";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import {
  SUGGESTIONS,
  STARTER_GOALS,
  STARTER_PICKS,
  CATEGORIES,
  ICONS,
} from "@/constants/data";

export default function WelcomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signUp, addAction, addGoal } = usePivot();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) {
      if (name && email) setStep(3);
    } else if (step === 3) {
      signUp(name, email);
      selectedHabits.forEach(id => {
        const s = SUGGESTIONS.find(x => x.id === id);
        if (s) addAction(s);
      });
      if (selectedGoal) {
        const g = STARTER_GOALS.find(x => x.id === selectedGoal);
        if (g) addGoal(g);
      }
      router.replace("/(tabs)");
    }
  };

  const toggleHabit = (id: string) => {
    setSelectedHabits(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < 3
          ? [...prev, id]
          : prev,
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: "#040810" }]}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 60),
            paddingBottom: insets.bottom + 24,
          },
        ]}
      >
        {/* ── STEP 1 — Hero landing ──────────────────────────────────── */}
        {step === 1 && (
          <Animated.View
            entering={FadeIn}
            exiting={SlideOutLeft}
            style={styles.stepContainer}
          >
            <View style={styles.hero}>
              <Animated.View entering={FadeInDown.delay(100)}>
                <PivotLogo size={76} />
              </Animated.View>

              <Animated.Text
                entering={FadeInDown.delay(200)}
                style={styles.heroTitle}
              >
                Pivot
              </Animated.Text>

              <Animated.Text
                entering={FadeInDown.delay(350)}
                style={styles.heroSubtitle}
              >
                Small choices today.{"\n"}Big changes tomorrow.
              </Animated.Text>
            </View>

            <Animated.View entering={FadeInDown.delay(500)} style={styles.features}>
              <FeatureItem
                icon="trending-up"
                title="Build real wealth"
                desc="See every habit's 10-year compound impact"
              />
              <FeatureItem
                icon="activity"
                title="Track your health signal"
                desc="Daily rhythms, weekly trends, body data"
              />
              <FeatureItem
                icon="cpu"
                title="Sharpen your mind"
                desc="Focus, clarity, and discipline — systemized"
              />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(700)} style={styles.footer}>
              <PrimaryButton title="Get Started" onPress={handleNext} />
              <Text style={styles.legalNote}>
                Free forever · No credit card required
              </Text>
            </Animated.View>
          </Animated.View>
        )}

        {/* ── STEP 2 — Create account ────────────────────────────────── */}
        {step === 2 && (
          <Animated.View
            entering={SlideInRight}
            exiting={SlideOutLeft}
            style={styles.stepContainer}
          >
            <View style={styles.stepHeader}>
              <Pressable onPress={() => setStep(1)} style={styles.backBtn}>
                <Feather name="arrow-left" size={22} color={colors.textMuted} />
              </Pressable>
              <PivotLogo size={30} />
              <View style={{ width: 38 }} />
            </View>

            <View style={styles.formBlock}>
              <Text style={styles.formTitle}>Create account</Text>
              <Text style={styles.formSub}>
                Start mapping your future today.
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Your name</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: "#0A0E1C",
                      color: colors.text,
                      borderColor: name ? "#F59E0B55" : colors.border,
                    },
                  ]}
                  placeholder="e.g. Spike Spiegel"
                  placeholderTextColor={colors.textFaint}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email address</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: "#0A0E1C",
                      color: colors.text,
                      borderColor: email ? "#F59E0B55" : colors.border,
                    },
                  ]}
                  placeholder="name@example.com"
                  placeholderTextColor={colors.textFaint}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.footer}>
              <PrimaryButton
                title="Continue"
                onPress={handleNext}
                disabled={!name || !email}
              />
            </View>
          </Animated.View>
        )}

        {/* ── STEP 3 — Pick habits + goal ────────────────────────────── */}
        {step === 3 && (
          <Animated.View entering={SlideInRight} style={styles.stepContainer}>
            <View style={styles.stepHeader}>
              <Pressable onPress={() => setStep(2)} style={styles.backBtn}>
                <Feather name="arrow-left" size={22} color={colors.textMuted} />
              </Pressable>
              <PivotLogo size={30} />
              <View style={{ width: 38 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.formTitle}>Set your intentions</Text>
              <Text style={styles.formSub}>
                Pick up to{" "}
                <Text style={{ color: "#F59E0B", fontWeight: "800" }}>3</Text>{" "}
                starter habits to track today.
              </Text>

              <View style={styles.habitsGrid}>
                {STARTER_PICKS.map(s => {
                  const selected = selectedHabits.includes(s.id);
                  const IconName = ICONS[s.icon] || "zap";
                  const cat = CATEGORIES[s.category];
                  return (
                    <Pressable key={s.id} onPress={() => toggleHabit(s.id)}>
                      <LinearGradient
                        colors={
                          selected
                            ? [cat.color + "80", cat.color + "20"]
                            : ["#12182E", "#0C1120"]
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[
                          styles.habitCardGrad,
                          selected && {
                            shadowColor: cat.color,
                            shadowOpacity: 0.4,
                            shadowRadius: 12,
                            shadowOffset: { width: 0, height: 0 },
                          },
                        ]}
                      >
                        <View style={styles.habitCard}>
                          <View
                            style={[
                              styles.habitIconWrap,
                              { backgroundColor: selected ? cat.glow : "rgba(255,255,255,0.06)" },
                            ]}
                          >
                            <Feather
                              name={IconName as any}
                              size={20}
                              color={selected ? cat.color : colors.textMuted}
                            />
                          </View>
                          <Text
                            style={[
                              styles.habitCardTitle,
                              { color: selected ? colors.text : colors.textMuted },
                            ]}
                            numberOfLines={2}
                          >
                            {s.title}
                          </Text>
                          {selected && (
                            <View style={[styles.checkMark, { backgroundColor: cat.color }]}>
                              <Feather name="check" size={11} color="#040810" />
                            </View>
                          )}
                        </View>
                      </LinearGradient>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.goalSectionLabel}>Choose 1 long-term goal</Text>
              <View style={styles.goalsList}>
                {STARTER_GOALS.map(g => {
                  const selected = selectedGoal === g.id;
                  const cat = CATEGORIES[g.category];
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() => setSelectedGoal(g.id)}
                      style={[
                        styles.goalCard,
                        {
                          backgroundColor: selected
                            ? "#0A0E1C"
                            : "rgba(255,255,255,0.02)",
                          borderColor: selected
                            ? cat.color + "66"
                            : colors.border,
                          shadowColor: selected ? cat.color : "transparent",
                          shadowOpacity: selected ? 0.35 : 0,
                          shadowRadius: 12,
                          shadowOffset: { width: 0, height: 0 },
                        },
                      ]}
                    >
                      {/* Left accent bar */}
                      <View
                        style={[
                          styles.goalAccentBar,
                          { backgroundColor: cat.color, opacity: selected ? 1 : 0.35 },
                        ]}
                      />
                      <View style={styles.goalCardInner}>
                        <Text style={[styles.goalTitle, { color: selected ? colors.text : colors.textMuted }]}>
                          {g.title}
                        </Text>
                        <Text style={styles.goalTimeframe}>
                          {g.timeframe} year timeframe · {cat.label}
                        </Text>
                      </View>
                      {selected && (
                        <View style={[styles.goalCheck, { backgroundColor: cat.color }]}>
                          <Feather name="check" size={12} color="#040810" />
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={[styles.footer, { marginTop: 24 }]}>
              <PrimaryButton
                title="Start Building"
                onPress={handleNext}
                disabled={selectedHabits.length === 0 || !selectedGoal}
              />
            </View>
          </Animated.View>
        )}
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

function FeatureItem({
  icon,
  title,
  desc,
}: {
  icon: string;
  title: string;
  desc: string;
}) {
  return (
    <View style={styles.featureItem}>
      <LinearGradient
        colors={["#FBBF2420", "#F59E0B10"]}
        style={styles.featureIconWrap}
      >
        <Feather name={icon as any} size={20} color="#F59E0B" />
      </LinearGradient>
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 24 },
  stepContainer: { flex: 1 },

  // ─ Step 1: Hero
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 16,
  },
  heroTitle: {
    fontSize: 52,
    fontWeight: "900",
    color: "#F4F5FB",
    letterSpacing: -2,
    marginTop: 20,
  },
  heroSubtitle: {
    fontSize: 20,
    fontWeight: "500",
    color: "rgba(244,245,251,0.55)",
    textAlign: "center",
    marginTop: 14,
    lineHeight: 29,
  },

  // ─ Feature items
  features: {
    gap: 10,
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { flex: 1 },
  featureTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#F4F5FB",
    marginBottom: 3,
  },
  featureDesc: {
    fontSize: 12.5,
    color: "rgba(244,245,251,0.45)",
    lineHeight: 17,
  },

  footer: { marginTop: "auto" },
  legalNote: {
    textAlign: "center",
    marginTop: 14,
    fontSize: 12,
    color: "rgba(244,245,251,0.28)",
  },

  // ─ Step 2 & 3 header
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  // ─ Step 2: Form
  formBlock: { flex: 1 },
  formTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#F4F5FB",
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  formSub: {
    fontSize: 15,
    color: "rgba(244,245,251,0.5)",
    marginBottom: 36,
    lineHeight: 21,
  },
  inputGroup: { marginBottom: 20 },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(244,245,251,0.55)",
    marginBottom: 8,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    fontSize: 16,
    fontWeight: "500",
  },

  // ─ Step 3: Habits grid
  habitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 32,
  },
  habitCardGrad: {
    width: "48%",
    borderRadius: 18,
    padding: 1.5,
  },
  habitCard: {
    borderRadius: 16.5,
    padding: 14,
    backgroundColor: "#080D1B",
    minHeight: 110,
    position: "relative",
  },
  habitIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  habitCardTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    lineHeight: 18,
    letterSpacing: -0.1,
  },
  checkMark: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  // ─ Goals
  goalSectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(244,245,251,0.45)",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  goalsList: { gap: 10 },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 14,
    gap: 14,
  },
  goalAccentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  goalCardInner: { flex: 1, marginLeft: 4 },
  goalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    letterSpacing: -0.1,
  },
  goalTimeframe: {
    fontSize: 12,
    color: "rgba(244,245,251,0.4)",
    fontWeight: "500",
  },
  goalCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});
