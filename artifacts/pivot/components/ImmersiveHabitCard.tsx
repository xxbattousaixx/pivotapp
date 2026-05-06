import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Platform, Dimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Easing,
  runOnJS,
  withRepeat,
} from "react-native-reanimated";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, RadialGradient as SvgRadialGradient, Stop } from "react-native-svg";
import {
  Suggestion,
  ICONS,
  CATEGORIES,
  DIFFICULTY_LABEL,
  getDifficulty,
  getMinutes,
  getPopularity,
} from "@/constants/data";
import { useColors } from "@/hooks/useColors";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  habit: Suggestion;
  added: boolean;
  onAdd: () => void;
  onPreview: () => void;
  index?: number;
}

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = SCREEN_W - 32;

const isWeb = Platform.OS === "web";

export function ImmersiveHabitCard({ habit, added, onAdd, onPreview, index = 0 }: Props) {
  const colors = useColors();
  const cat = CATEGORIES[habit.category];
  const IconName = ICONS[habit.icon] || "zap";
  const difficulty = getDifficulty(habit);
  const minutes = getMinutes(habit);
  const popularity = getPopularity(habit);

  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const enter = useSharedValue(0);

  const addScale = useSharedValue(1);
  const rippleScale = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);

  const orb1 = useSharedValue(0);
  const orb2 = useSharedValue(0);
  const orb3 = useSharedValue(0);

  useEffect(() => {
    enter.value = withTiming(1, {
      duration: 500 + index * 60,
      easing: Easing.out(Easing.cubic),
    });

    orb1.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    orb2.value = withRepeat(
      withTiming(1, { duration: 5500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    orb3.value = withRepeat(
      withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [index]);

  const wasAdded = React.useRef(added);
  useEffect(() => {
    if (added && !wasAdded.current) {
      addScale.value = withSequence(
        withSpring(1.25, { damping: 6, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );
      rippleScale.value = 0;
      rippleOpacity.value = 0.5;
      rippleScale.value = withTiming(2.5, { duration: 400 });
      rippleOpacity.value = withTiming(0, { duration: 400 });
    }
    wasAdded.current = added;
  }, [added]);

  const orb1Props = useAnimatedProps(() => ({
    cx: CARD_W * 0.1 + interpolate(orb1.value, [0, 1], [-10, 30]),
    cy: 36 + interpolate(orb1.value, [0, 1], [10, -20]),
  }));
  const orb2Props = useAnimatedProps(() => ({
    cx: CARD_W * 0.8 + interpolate(orb2.value, [0, 1], [20, -40]),
    cy: 108 + interpolate(orb2.value, [0, 1], [-10, 40]),
  }));
  const orb3Props = useAnimatedProps(() => ({
    cx: CARD_W * 0.4 + interpolate(orb3.value, [0, 1], [-20, 20]),
    cy: 144 + interpolate(orb3.value, [0, 1], [30, -30]),
  }));

  const gesture = Gesture.Pan()
    .onBegin(() => {
      scale.value = withSpring(1.02);
    })
    .onUpdate((e) => {
      if (isWeb) return;
      const pctX = (e.x / CARD_W) * 2 - 1;
      const pctY = (e.y / 180) * 2 - 1;
      rotateX.value = -pctY * 12;
      rotateY.value = pctX * 18;
    })
    .onFinalize(() => {
      scale.value = withSpring(1);
      rotateX.value = withSpring(0);
      rotateY.value = withSpring(0);
    });

  const cardStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 900 },
        { scale: scale.value },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value}deg` },
        { translateX: interpolate(enter.value, [0, 1], [24, 0]) },
      ],
      opacity: enter.value,
    };
  });

  const shimmerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: rotateY.value * 5 },
        { translateY: rotateX.value * 5 },
      ],
      opacity: interpolate(Math.abs(rotateX.value) + Math.abs(rotateY.value), [0, 30], [0, 0.18]),
    };
  });

  const handleAdd = () => {
    if (added) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd();
  };

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.wrapper, cardStyle]}>
        <Pressable
          onPress={onPreview}
          style={[
            styles.card,
            { borderColor: added ? cat.color : "rgba(255,255,255,0.06)" },
          ]}
        >
          {/* Base gradient */}
          <LinearGradient
            colors={["#0D1B35", "#040810"]}
            style={StyleSheet.absoluteFill}
          />
          
          {/* Category bleed */}
          <LinearGradient
            colors={[cat.glow, "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Particles */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg height="100%" width="100%">
              <Defs>
                <SvgRadialGradient id="grad" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0%" stopColor={cat.color} stopOpacity="0.4" />
                  <Stop offset="100%" stopColor={cat.color} stopOpacity="0" />
                </SvgRadialGradient>
              </Defs>
              <AnimatedCircle r={40} fill="url(#grad)" animatedProps={orb1Props} />
              <AnimatedCircle r={60} fill="url(#grad)" animatedProps={orb2Props} />
              <AnimatedCircle r={50} fill="url(#grad)" animatedProps={orb3Props} />
            </Svg>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.leftCol}>
              <View style={[styles.iconWrap, { backgroundColor: cat.glow }]}>
                <Feather name={IconName as any} size={20} color={cat.color} />
              </View>
              <Text style={styles.title} numberOfLines={2}>{habit.title}</Text>
              <Text style={[styles.proof, { color: cat.color }]} numberOfLines={1}>
                {habit.proof || habit.desc}
              </Text>
              <View style={styles.metaRow}>
                <View style={styles.metaPill}>
                  <DifficultyDots level={difficulty} color={colors.teal} />
                  <Text style={styles.metaText}>{DIFFICULTY_LABEL[difficulty]}</Text>
                </View>
                {minutes > 0 && (
                  <View style={styles.metaPill}>
                    <Feather name="clock" size={10} color="rgba(255,255,255,0.6)" />
                    <Text style={styles.metaText}>{minutes}m</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.rightCol}>
              <View style={styles.pointsBadge}>
                <Text style={[styles.pointsText, { color: cat.color }]}>+{habit.points}</Text>
              </View>
              
              <View style={styles.addBtnWrap}>
                <Animated.View style={[StyleSheet.absoluteFill, styles.ripple, useAnimatedStyle(() => ({
                  transform: [{ scale: rippleScale.value }],
                  opacity: rippleOpacity.value,
                  backgroundColor: cat.color
                }))]} />
                <Animated.View style={useAnimatedStyle(() => ({ transform: [{ scale: addScale.value }] }))}>
                  <Pressable
                    onPress={handleAdd}
                    style={[
                      styles.addBtn,
                      added ? { backgroundColor: "rgba(255,255,255,0.1)", borderColor: cat.color } : { backgroundColor: cat.color, borderColor: cat.color }
                    ]}
                  >
                    <Feather name={added ? "check" : "plus"} size={20} color={added ? cat.color : "#040810"} />
                  </Pressable>
                </Animated.View>
              </View>

              {habit.trending && (
                <View style={styles.trendingChip}>
                  <Feather name="trending-up" size={10} color="#F59E0B" />
                  <Text style={styles.trendingText}>Trending</Text>
                </View>
              )}
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.tags}>
              {habit.tags?.slice(0, 3).map(t => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
            <View style={styles.popBar}>
              <View style={[styles.popFill, { width: `${popularity}%`, backgroundColor: cat.color }]} />
            </View>
          </View>

          {/* Specular Highlight */}
          <Animated.View style={[StyleSheet.absoluteFill, styles.shimmerWrap, shimmerStyle]} pointerEvents="none">
            <LinearGradient
              colors={["rgba(255,255,255,0.8)", "transparent"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.shimmer}
            />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

function DifficultyDots({ level, color }: { level: string, color: string }) {
  const count = level === "easy" ? 1 : level === "medium" ? 2 : 3;
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[0, 1, 2].map(i => (
        <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: i < count ? color : "rgba(255,255,255,0.2)" }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 180,
    backgroundColor: "#040810",
  },
  content: {
    flexDirection: "row",
    padding: 16,
    flex: 1,
  },
  leftCol: {
    flex: 1,
    paddingRight: 16,
  },
  rightCol: {
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  proof: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: "auto",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  metaText: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
  },
  pointsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "800",
  },
  addBtnWrap: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  ripple: {
    borderRadius: 20,
  },
  trendingChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendingText: {
    color: "#F59E0B",
    fontSize: 10,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  tags: {
    flexDirection: "row",
    gap: 6,
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "500",
  },
  popBar: {
    width: 60,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 1.5,
    overflow: "hidden",
  },
  popFill: {
    height: "100%",
    borderRadius: 1.5,
  },
  shimmerWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  shimmer: {
    width: "150%",
    height: "150%",
    borderRadius: 999,
  },
});
