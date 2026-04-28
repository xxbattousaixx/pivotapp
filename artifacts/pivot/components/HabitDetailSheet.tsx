import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  runOnJS,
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
  habit: Suggestion | null;
  added: boolean;
  visible: boolean;
  onClose: () => void;
  onAdd: () => void;
  onRemove?: () => void;
}

const { height: SCREEN_H } = Dimensions.get("window");

/**
 * Bottom-sheet preview of a habit. Animates in from the bottom; the backdrop
 * fades in. Uses native RN <Modal> so it stacks above tabs without router work.
 */
export function HabitDetailSheet({ habit, added, visible, onClose, onAdd, onRemove }: Props) {
  const colors = useColors();
  const offset = useSharedValue(SCREEN_H);
  const backdrop = useSharedValue(0);

  // Keep a local "internal visibility" so we can play out the close animation
  // before unmounting the Modal.
  const [internalVisible, setInternalVisible] = React.useState(visible);
  // Latest desired visibility — checked inside the close-animation callback to
  // avoid unmounting if the user re-opened the sheet mid-animation.
  const latestVisible = React.useRef(visible);
  React.useEffect(() => {
    latestVisible.current = visible;
  }, [visible]);

  const finishClose = (finished?: boolean) => {
    "worklet";
    if (finished && !latestVisible.current) {
      runOnJS(setInternalVisible)(false);
    }
  };

  useEffect(() => {
    if (visible) {
      setInternalVisible(true);
      // Defer animation by a frame so initial values render before tweening.
      requestAnimationFrame(() => {
        offset.value = withSpring(0, { damping: 22, stiffness: 220 });
        backdrop.value = withTiming(1, { duration: 220 });
      });
    } else if (internalVisible) {
      backdrop.value = withTiming(0, { duration: 180 });
      offset.value = withTiming(
        SCREEN_H,
        { duration: 240, easing: Easing.in(Easing.cubic) },
        finishClose
      );
    }
  }, [visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value,
  }));

  if (!habit) return null;

  const cat = CATEGORIES[habit.category];
  const IconName = ICONS[habit.icon] || "zap";
  const difficulty = getDifficulty(habit);
  const minutes = getMinutes(habit);
  const popularity = getPopularity(habit);
  const frequency = getFrequency(habit);

  const handleAdd = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd();
    onClose();
  };

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRemove?.();
    onClose();
  };

  // Yearly impact estimate (very rough, but helps the user feel the math).
  const projection = projectYearly(habit);

  return (
    <Modal
      visible={internalVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
          <Pressable style={[StyleSheet.absoluteFill, styles.backdrop]} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            sheetStyle,
            { backgroundColor: colors.inkElevated, borderColor: colors.border },
          ]}
        >
          {/* Drag handle */}
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: colors.borderStrong }]} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Hero */}
            <LinearGradient
              colors={[cat.glow, "transparent"]}
              style={styles.heroGradient}
              pointerEvents="none"
            />
            <View style={styles.heroRow}>
              <View style={[styles.heroIcon, { backgroundColor: cat.glow }]}>
                <Feather name={IconName as any} size={26} color={cat.color} />
              </View>
              <View style={[styles.catBadge, { backgroundColor: cat.glow }]}>
                <Text style={[styles.catBadgeText, { color: cat.color }]}>{cat.label}</Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.foreground }]}>{habit.title}</Text>
            {habit.proof ? (
              <Text style={[styles.proof, { color: cat.color }]}>{habit.proof}</Text>
            ) : null}
            <Text style={[styles.long, { color: colors.textMuted }]}>
              {habit.longDesc || habit.desc}
            </Text>

            {/* Stat strip */}
            <View style={[styles.statStrip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Stat
                label="Points"
                value={`+${habit.points}`}
                sub={frequency === "weekly" ? "per week" : "per day"}
                icon="star"
                tint={colors.gold}
                colors={colors}
              />
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <Stat
                label="Difficulty"
                value={DIFFICULTY_LABEL[difficulty]}
                sub={difficulty === "hard" ? "stretch goal" : difficulty === "easy" ? "no excuse" : "doable"}
                icon="trending-up"
                tint={colors.teal}
                colors={colors}
              />
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <Stat
                label="Time"
                value={minutes > 0 ? `${minutes}m` : "—"}
                sub={minutes > 0 ? "per session" : "passive"}
                icon="clock"
                tint={colors.violet}
                colors={colors}
              />
            </View>

            {/* Projection card */}
            {projection ? (
              <View style={[styles.projection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.projectionHeader}>
                  <Feather name="zap" size={14} color={cat.color} />
                  <Text style={[styles.projectionTitle, { color: colors.foreground }]}>
                    If you do this every day for a year
                  </Text>
                </View>
                <Text style={[styles.projectionValue, { color: cat.color }]}>{projection.headline}</Text>
                <Text style={[styles.projectionSub, { color: colors.textMuted }]}>{projection.detail}</Text>
              </View>
            ) : null}

            {/* Tags */}
            {habit.tags && habit.tags.length > 0 ? (
              <View style={styles.tagRow}>
                {habit.tags.map((t) => (
                  <View
                    key={t}
                    style={[styles.tag, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  >
                    <Text style={[styles.tagText, { color: colors.textMuted }]}>#{t}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Popularity bar */}
            <View style={styles.popWrap}>
              <View style={styles.popHeaderRow}>
                <Feather name="users" size={12} color={colors.textMuted} />
                <Text style={[styles.popLabel, { color: colors.textMuted }]}>
                  Popularity
                </Text>
                <Text style={[styles.popValue, { color: colors.foreground }]}>
                  {popularity}%
                </Text>
              </View>
              <View style={[styles.popTrack, { backgroundColor: colors.surfaceStrong }]}>
                <View
                  style={[
                    styles.popFill,
                    { width: `${Math.min(100, popularity)}%`, backgroundColor: cat.color },
                  ]}
                />
              </View>
            </View>
          </ScrollView>

          {/* Sticky CTA */}
          <View style={[styles.ctaBar, { backgroundColor: colors.inkElevated, borderTopColor: colors.border }]}>
            {added ? (
              <>
                <View style={[styles.ctaSecondary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Feather name="check" size={16} color={colors.teal} />
                  <Text style={[styles.ctaSecondaryText, { color: colors.foreground }]}>In your habits</Text>
                </View>
                {onRemove ? (
                  <Pressable
                    onPress={handleRemove}
                    style={[styles.removeBtn, { borderColor: colors.border }]}
                  >
                    <Feather name="trash-2" size={14} color={colors.rose} />
                    <Text style={[styles.removeText, { color: colors.rose }]}>Remove</Text>
                  </Pressable>
                ) : null}
              </>
            ) : (
              <Pressable
                onPress={handleAdd}
                style={[styles.ctaPrimary, { backgroundColor: colors.teal }]}
              >
                <Feather name="plus" size={18} color={colors.ink} />
                <Text style={[styles.ctaPrimaryText, { color: colors.ink }]}>Add to my habits</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function Stat({
  label,
  value,
  sub,
  icon,
  tint,
  colors,
}: {
  label: string;
  value: string;
  sub: string;
  icon: any;
  tint: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.statCol}>
      <View style={styles.statTopRow}>
        <Feather name={icon} size={11} color={tint} />
        <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statSub, { color: colors.textFaint }]}>{sub}</Text>
    </View>
  );
}

/** Rough yearly projection so the sheet feels concrete. */
function projectYearly(s: Suggestion): { headline: string; detail: string } | null {
  if (s.category === "wealth" && s.unit === "$") {
    const yearly = s.dailyValue * 365;
    const tenYearCompound = Math.round((s.dailyValue * 365 * (Math.pow(1.07, 10) - 1)) / 0.07);
    return {
      headline: `$${Math.round(yearly).toLocaleString()} saved`,
      detail: `Invested at 7%, that's ~$${tenYearCompound.toLocaleString()} after 10 years.`,
    };
  }
  if (s.category === "health" && s.unit === "min" && s.dailyValue > 0) {
    const hours = Math.round((s.dailyValue * 365) / 60);
    return {
      headline: `${hours} hours invested`,
      detail: `That's ${Math.round(hours / 24)} full days of compounding effort.`,
    };
  }
  if (s.category === "mind" && s.unit === "min" && s.dailyValue > 0) {
    const hours = Math.round((s.dailyValue * 365) / 60);
    return {
      headline: `${hours} focused hours`,
      detail: `Equivalent to ${Math.round(hours / 8)} eight-hour days of deep practice.`,
    };
  }
  if (s.unit === "books") return null;
  if (s.unit === "steps") {
    const yearly = s.dailyValue * 365;
    return {
      headline: `${Math.round(yearly / 1000).toLocaleString()}k steps`,
      detail: "About the distance of crossing a continent on foot.",
    };
  }
  if (s.unit === "words") {
    const yearly = s.dailyValue * 365;
    return {
      headline: `${yearly.toLocaleString()} new words`,
      detail: "Roughly a third of an active adult's working vocabulary.",
    };
  }
  return null;
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "88%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: "hidden",
  },
  handle: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 4,
  },
  handleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  heroGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 180,
    opacity: 0.4,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  proof: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },
  long: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  statStrip: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  statCol: {
    flex: 1,
    alignItems: "flex-start",
  },
  statTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 2,
  },
  statSub: {
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    marginHorizontal: 8,
  },
  projection: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  projectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  projectionTitle: {
    fontSize: 13,
    fontWeight: "600",
  },
  projectionValue: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  projectionSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "500",
  },
  popWrap: {
    marginBottom: 8,
  },
  popHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  popLabel: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  popValue: {
    fontSize: 13,
    fontWeight: "700",
  },
  popTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  popFill: {
    height: "100%",
    borderRadius: 3,
  },
  ctaBar: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
  },
  ctaPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },
  ctaPrimaryText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  ctaSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  ctaSecondaryText: {
    fontSize: 15,
    fontWeight: "600",
  },
  removeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  removeText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
