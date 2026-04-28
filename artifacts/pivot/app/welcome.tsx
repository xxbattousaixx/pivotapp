import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInDown, SlideInRight, SlideOutLeft } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { PivotLogo } from "@/components/PivotLogo";
import { PrimaryButton } from "@/components/PrimaryButton";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { SUGGESTIONS, STARTER_GOALS, STARTER_PICKS, CATEGORIES, ICONS } from "@/constants/data";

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
      if (name && email) {
        setStep(3);
      }
    } else if (step === 3) {
      // Complete onboarding
      signUp(name, email);
      
      // Add selected habits
      selectedHabits.forEach(id => {
        const s = SUGGESTIONS.find(x => x.id === id);
        if (s) addAction(s);
      });

      // Add selected goal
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
        : prev.length < 3 ? [...prev, id] : prev
    );
  };

  return (
    <KeyboardAwareScrollViewCompat style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={[styles.content, { paddingTop: Math.max(insets.top, 60), paddingBottom: insets.bottom + 24 }]}>
        
        {step === 1 && (
          <Animated.View entering={FadeIn} exiting={SlideOutLeft} style={styles.stepContainer}>
            <View style={styles.hero}>
              <PivotLogo size={64} />
              <Animated.Text entering={FadeInDown.delay(200)} style={[styles.title, { color: colors.foreground }]}>
                Pivot
              </Animated.Text>
              <Animated.Text entering={FadeInDown.delay(400)} style={[styles.subtitle, { color: colors.mutedForeground }]}>
                Small choices today.{"\n"}Big changes tomorrow.
              </Animated.Text>
            </View>

            <Animated.View entering={FadeInDown.delay(600)} style={styles.features}>
              <FeatureItem icon="trending-up" title="Smarter decisions" />
              <FeatureItem icon="target" title="Long-term impact" />
              <FeatureItem icon="zap" title="Better habits" />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(800)} style={styles.footer}>
              <PrimaryButton title="Get Started" onPress={handleNext} />
            </Animated.View>
          </Animated.View>
        )}

        {step === 2 && (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContainer}>
            <View style={styles.header}>
              <Pressable onPress={() => setStep(1)} style={styles.backBtn}>
                <Feather name="arrow-left" size={24} color={colors.foreground} />
              </Pressable>
              <PivotLogo size={32} />
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.formContainer}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>Create account</Text>
              <Text style={[styles.formSub, { color: colors.mutedForeground }]}>Start mapping your future today.</Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>Name</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Your name"
                  placeholderTextColor={colors.textFaint}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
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

        {step === 3 && (
          <Animated.View entering={SlideInRight} style={styles.stepContainer}>
            <View style={styles.header}>
              <Pressable onPress={() => setStep(2)} style={styles.backBtn}>
                <Feather name="arrow-left" size={24} color={colors.foreground} />
              </Pressable>
              <PivotLogo size={32} />
              <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>Set your intentions</Text>
              <Text style={[styles.formSub, { color: colors.mutedForeground }]}>Pick up to 3 starter habits to track today.</Text>

              <View style={styles.habitsGrid}>
                {STARTER_PICKS.map(s => {
                  const selected = selectedHabits.includes(s.id);
                  const IconName = ICONS[s.icon] || "zap";
                  const cat = CATEGORIES[s.category];
                  return (
                    <Pressable 
                      key={s.id} 
                      style={[
                        styles.habitChoice, 
                        { backgroundColor: selected ? colors.surfaceStrong : colors.surface, borderColor: selected ? colors.teal : colors.border }
                      ]}
                      onPress={() => toggleHabit(s.id)}
                    >
                      <Feather name={IconName as any} size={20} color={selected ? colors.teal : colors.foreground} style={{ marginBottom: 8 }} />
                      <Text style={[styles.habitChoiceTitle, { color: colors.foreground }]}>{s.title}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.formSub, { color: colors.mutedForeground, marginTop: 24, marginBottom: 12 }]}>Choose 1 long-term goal.</Text>
              <View style={styles.goalsList}>
                {STARTER_GOALS.map(g => {
                  const selected = selectedGoal === g.id;
                  const cat = CATEGORIES[g.category];
                  return (
                    <Pressable 
                      key={g.id} 
                      style={[
                        styles.goalChoice, 
                        { backgroundColor: selected ? colors.surfaceStrong : colors.surface, borderColor: selected ? colors.violet : colors.border }
                      ]}
                      onPress={() => setSelectedGoal(g.id)}
                    >
                      <Text style={[styles.goalChoiceTitle, { color: colors.foreground }]}>{g.title}</Text>
                      <Text style={[styles.goalChoiceSub, { color: colors.textMuted }]}>{g.timeframe} year timeframe</Text>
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

function FeatureItem({ icon, title }: { icon: string; title: string }) {
  const colors = useColors();
  return (
    <View style={[styles.featureItem, { backgroundColor: colors.surface }]}>
      <Feather name={icon as any} size={20} color={colors.teal} />
      <Text style={[styles.featureText, { color: colors.foreground }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  stepContainer: {
    flex: 1,
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 42,
    fontWeight: "800",
    marginTop: 24,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 20,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 28,
  },
  features: {
    gap: 12,
    marginBottom: 48,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    fontWeight: "500",
  },
  footer: {
    marginTop: "auto",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 48,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  formContainer: {
    flex: 1,
  },
  formTitle: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  formSub: {
    fontSize: 16,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  habitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  habitChoice: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  habitChoiceTitle: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  goalsList: {
    gap: 12,
  },
  goalChoice: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  goalChoiceTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  goalChoiceSub: {
    fontSize: 14,
  },
});
