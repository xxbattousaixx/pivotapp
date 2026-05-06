import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import {
  Suggestion,
  ICONS,
  CATEGORIES,
  DIFFICULTY_LABEL,
  getDifficulty,
  getMinutes,
  getPopularity,
  getFrequency,
} from "@/constants/data";
import { useColors } from "@/hooks/useColors";

interface Props {
  habit: Suggestion;
  added: boolean;
  onAdd: () => void;
  onPreview: () => void;
  index?: number;
}

export function HabitMarketCard({
  habit,
  added,
  onAdd,
  onPreview,
  index = 0,
}: Props) {
  const colors = useColors();
  const cat = CATEGORIES[habit.category];
  const IconName = ICONS[habit.icon] || "zap";
  const difficulty = getDifficulty(habit);
  const minutes = getMinutes(habit);
  const popularity = getPopularity(habit);
  const frequency = getFrequency(habit);

  const press = useSharedValue(1);
  const addScale = useSharedValue(1);
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
  }, []);

  const wasAdded = React.useRef(added);
  useEffect(() => {
    if (added && !wasAdded.current) {
      addScale.value = withSequence(
        withSpring(1.35, { damping: 5, stiffness: 240 }),
        withSpring(1, { damping: 11, stiffness: 220 }),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasAdded.current = added;
  }, [added]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: press.value },
      { translateY: interpolate(enter.value, [0, 1], [20, 0]) },
    ],
    opacity: enter.value,
  }));

  const addBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addScale.value }],
  }));

  const onPressIn = () =>
    (press.value = withSpring(0.965, { damping: 15, stiffness: 350 }));
  const onPressOut = () =>
    (press.value = withSpring(1, { damping: 13, stiffness: 280 }));

  const handleAdd = (e: any) => {
    if (e?.stopPropagation) e.stopPropagation();
    if (added) return;
    onAdd();
  };

  const trending = !!habit.trending;

  return (
    <Animated.View style={[cardStyle, styles.outer]}>
      {/* Gradient border wrapper when added */}
      <LinearGradient
        colors={
          added
            ? [cat.color + "90", cat.color + "20", "#0A0E1C55"]
            : ["#1A2040", "#12182E"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.borderGradient}
      >
        <Pressable
          onPress={onPreview}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          style={[styles.card, { backgroundColor: "#080D1B" }]}
        >
          {/* Top ambient glow */}
          <LinearGradient
            colors={[cat.color + "28", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.topGlow}
            pointerEvents="none"
          />

          {/* Header row */}
          <View style={styles.headerRow}>
            {/* Icon */}
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: cat.glow,
                  shadowColor: cat.color,
                },
              ]}
            >
              <Feather name={IconName as any} size={20} color={cat.color} />
            </View>

            {/* Category label */}
            <View style={[styles.catBadge, { borderColor: cat.color + "40" }]}>
              <Text style={[styles.catText, { color: cat.color }]}>
                {cat.label}
              </Text>
            </View>

            {/* Add button */}
            <Animated.View style={addBtnStyle}>
              <Pressable
                onPress={handleAdd}
                hitSlop={10}
                style={[
                  styles.addBtn,
                  added
                    ? {
                        backgroundColor: "rgba(34,197,94,0.12)",
                        borderColor: "#22C55E",
                        shadowColor: "#22C55E",
                        shadowOpacity: 0.4,
                        shadowRadius: 8,
                        shadowOffset: { width: 0, height: 0 },
                      }
                    : {
                        backgroundColor: cat.color,
                        borderColor: cat.color,
                      },
                ]}
              >
                <Feather
                  name={added ? "check" : "plus"}
                  size={15}
                  color={added ? "#22C55E" : "#040810"}
                />
              </Pressable>
            </Animated.View>
          </View>

          {/* Title */}
          <Text style={styles.title} numberOfLines={2}>
            {habit.title}
          </Text>

          {/* Proof / desc */}
          {habit.proof ? (
            <Text
              style={[styles.proof, { color: cat.color }]}
              numberOfLines={2}
            >
              {habit.proof}
            </Text>
          ) : (
            <Text style={styles.desc} numberOfLines={2}>
              {habit.desc}
            </Text>
          )}

          {/* Meta pills */}
          <View style={styles.metaRow}>
            <View style={[styles.pill, { borderColor: colors.borderStrong }]}>
              <DifficultyDots level={difficulty} color={cat.color} />
              <Text style={styles.pillText}>{DIFFICULTY_LABEL[difficulty]}</Text>
            </View>
            {minutes > 0 && (
              <View style={[styles.pill, { borderColor: colors.borderStrong }]}>
                <Feather name="clock" size={10} color={colors.textMuted} />
                <Text style={styles.pillText}>{minutes}m</Text>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footerRow}>
            <View style={styles.pointsRow}>
              <Text style={styles.pointsAmt}>+{habit.points}</Text>
              <Text style={styles.pointsUnit}>
                {frequency === "weekly" ? "pts/wk" : "pts/day"}
              </Text>
            </View>

            {trending ? (
              <View style={styles.trendBadge}>
                <Feather name="trending-up" size={9} color={colors.rose} />
                <Text style={[styles.trendText, { color: colors.rose }]}>
                  Trending
                </Text>
              </View>
            ) : popularity >= 80 ? (
              <View style={styles.popBadge}>
                <Text style={styles.popText}>{popularity}%</Text>
              </View>
            ) : null}
          </View>
        </Pressable>
      </LinearGradient>
    </Animated.View>
  );
}

function DifficultyDots({ level, color }: { level: "easy" | "medium" | "hard"; color: string }) {
  const filled = level === "easy" ? 1 : level === "medium" ? 2 : 3;
  return (
    <View style={{ flexDirection: "row", gap: 3 }}>
      {[0, 1, 2].map(i => (
        <View
          key={i}
          style={{
            width: 5,
            height: 5,
            borderRadius: 2.5,
            backgroundColor:
              i < filled ? color : "rgba(255,255,255,0.12)",
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: "48%",
    marginBottom: 14,
  },
  borderGradient: {
    borderRadius: 20,
    padding: 1.5,
  },
  card: {
    borderRadius: 18.5,
    padding: 14,
    paddingTop: 14,
    overflow: "hidden",
    minHeight: 210,
  },
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 52,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 6,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.55,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    elevation: 6,
  },
  catBadge: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  catText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  title: {
    fontSize: 14.5,
    fontWeight: "800",
    lineHeight: 19,
    marginBottom: 6,
    letterSpacing: -0.2,
    color: "#F4F5FB",
  },
  desc: {
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 10,
    color: "rgba(244,245,251,0.5)",
  },
  proof: {
    fontSize: 11.5,
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: 0.1,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 12,
    marginTop: "auto",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  pillText: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(244,245,251,0.7)",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pointsRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
  },
  pointsAmt: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FBBF24",
  },
  pointsUnit: {
    fontSize: 10,
    fontWeight: "500",
    color: "rgba(244,245,251,0.4)",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "rgba(244,63,94,0.12)",
  },
  trendText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  popBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  popText: {
    fontSize: 9,
    fontWeight: "700",
    color: "rgba(244,245,251,0.5)",
  },
});
