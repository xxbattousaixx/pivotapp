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
  /** Stagger entrance index — used for cascade animation. */
  index?: number;
}

/**
 * Marketplace card for a single habit. The whole card opens the detail
 * sheet; the round button on top adds the habit directly.
 */
export function HabitMarketCard({ habit, added, onAdd, onPreview, index = 0 }: Props) {
  const colors = useColors();
  const cat = CATEGORIES[habit.category];
  const IconName = ICONS[habit.icon] || "zap";
  const difficulty = getDifficulty(habit);
  const minutes = getMinutes(habit);
  const popularity = getPopularity(habit);
  const frequency = getFrequency(habit);

  // Press scale
  const press = useSharedValue(1);
  // Add-button celebration scale
  const addScale = useSharedValue(1);
  // Mount/cascade entrance
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = withTiming(1, {
      duration: 360,
      easing: Easing.out(Easing.cubic),
    });
  }, []);

  // When `added` flips to true, do a satisfying pulse.
  const wasAdded = React.useRef(added);
  useEffect(() => {
    if (added && !wasAdded.current) {
      addScale.value = withSequence(
        withSpring(1.25, { damping: 6, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );
    }
    wasAdded.current = added;
  }, [added]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: press.value },
      {
        translateY: interpolate(enter.value, [0, 1], [16, 0]),
      },
    ],
    opacity: enter.value,
  }));

  const addBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addScale.value }],
  }));

  const onPressIn = () => {
    press.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };
  const onPressOut = () => {
    press.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handleAdd = (e: any) => {
    if (e?.stopPropagation) e.stopPropagation();
    if (added) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd();
  };

  const trending = !!habit.trending;

  return (
    <Animated.View style={[cardStyle, styles.shadow]}>
      <Pressable
        onPress={onPreview}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[styles.card, { backgroundColor: colors.inkElevated, borderColor: colors.border }]}
      >
        {/* Category accent bar at the top */}
        <LinearGradient
          colors={[cat.color, "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.accentBar}
          pointerEvents="none"
        />

        <View style={styles.headerRow}>
          <View style={[styles.iconWrap, { backgroundColor: cat.glow }]}>
            <Feather name={IconName as any} size={18} color={cat.color} />
          </View>
          <Animated.View style={addBtnStyle}>
            <Pressable
              onPress={handleAdd}
              hitSlop={10}
              style={[
                styles.addBtn,
                added
                  ? { backgroundColor: colors.surfaceStrong, borderColor: colors.teal }
                  : { backgroundColor: colors.teal, borderColor: colors.teal },
              ]}
            >
              <Feather
                name={added ? "check" : "plus"}
                size={16}
                color={added ? colors.teal : colors.ink}
              />
            </Pressable>
          </Animated.View>
        </View>

        <Text
          style={[styles.title, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {habit.title}
        </Text>

        {habit.proof ? (
          <Text style={[styles.proof, { color: cat.color }]} numberOfLines={1}>
            {habit.proof}
          </Text>
        ) : (
          <Text style={[styles.desc, { color: colors.textMuted }]} numberOfLines={2}>
            {habit.desc}
          </Text>
        )}

        <View style={styles.metaRow}>
          {/* Difficulty pill */}
          <View style={[styles.metaPill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <DifficultyDots level={difficulty} colors={colors} />
            <Text style={[styles.metaText, { color: colors.foreground }]}>
              {DIFFICULTY_LABEL[difficulty]}
            </Text>
          </View>

          {/* Time pill */}
          {minutes > 0 ? (
            <View style={[styles.metaPill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Feather name="clock" size={11} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.foreground }]}>{minutes}m</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footerRow}>
          <View style={styles.pointsWrap}>
            <Feather name="star" size={11} color={colors.gold} />
            <Text style={[styles.pointsText, { color: colors.foreground }]}>+{habit.points}</Text>
            <Text style={[styles.pointsLabel, { color: colors.textMuted }]}>
              {frequency === "weekly" ? " /week" : " /day"}
            </Text>
          </View>

          {trending ? (
            <View style={[styles.trendBadge, { backgroundColor: "rgba(251, 113, 133, 0.15)" }]}>
              <Feather name="trending-up" size={10} color={colors.rose} />
              <Text style={[styles.trendText, { color: colors.rose }]}>Trending</Text>
            </View>
          ) : popularity >= 80 ? (
            <View style={[styles.trendBadge, { backgroundColor: colors.surface }]}>
              <Feather name="users" size={10} color={colors.textMuted} />
              <Text style={[styles.trendText, { color: colors.textMuted }]}>{popularity}%</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function DifficultyDots({
  level,
  colors,
}: {
  level: "easy" | "medium" | "hard";
  colors: ReturnType<typeof useColors>;
}) {
  const filled = level === "easy" ? 1 : level === "medium" ? 2 : 3;
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: i < filled ? colors.teal : colors.borderStrong,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    width: "48%",
    marginBottom: 12,
  },
  card: {
    borderRadius: 18,
    padding: 14,
    paddingTop: 16,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 200,
  },
  accentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 19,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  desc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 10,
  },
  proof: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: 0.1,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
    marginTop: "auto",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  metaText: {
    fontSize: 10,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pointsWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: "700",
  },
  pointsLabel: {
    fontSize: 11,
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trendText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
