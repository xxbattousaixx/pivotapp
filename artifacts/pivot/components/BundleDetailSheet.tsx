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
import { Bundle, ICONS, CATEGORIES, Suggestion } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

interface Props {
  bundle: Bundle | null;
  habits: Suggestion[]; // resolved suggestions for this bundle
  ownedIds: Set<string>;
  visible: boolean;
  onClose: () => void;
  onAddAll: () => void;
}

const { height: SCREEN_H } = Dimensions.get("window");

export function BundleDetailSheet({
  bundle,
  habits,
  ownedIds,
  visible,
  onClose,
  onAddAll,
}: Props) {
  const colors = useColors();
  const offset = useSharedValue(SCREEN_H);
  const backdrop = useSharedValue(0);
  const [internalVisible, setInternalVisible] = React.useState(visible);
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
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));

  if (!bundle) return null;

  const IconName = ICONS[bundle.icon] || "zap";
  const owned = habits.filter((h) => ownedIds.has(h.id)).length;
  const remaining = habits.length - owned;
  const fullyOwned = remaining === 0;

  const handleAdd = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAddAll();
    onClose();
  };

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
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: colors.borderStrong }]} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Hero gradient banner */}
            <LinearGradient
              colors={bundle.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View style={styles.bannerIconBubble}>
                <Feather name={IconName as any} size={26} color="#0B1022" />
              </View>
              <View style={styles.bannerCount}>
                <Text style={styles.bannerCountText}>
                  {habits.length} habits
                </Text>
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.bannerTagline}>{bundle.tagline}</Text>
                <Text style={styles.bannerTitle}>{bundle.title}</Text>
              </View>
            </LinearGradient>

            <Text style={[styles.blurb, { color: colors.textMuted }]}>{bundle.blurb}</Text>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {fullyOwned ? "What's in this bundle" : "Habits in this bundle"}
            </Text>

            {/* Habit list */}
            <View style={{ gap: 8 }}>
              {habits.map((h) => {
                const cat = CATEGORIES[h.category];
                const HName = ICONS[h.icon] || "zap";
                const isOwned = ownedIds.has(h.id);
                return (
                  <View
                    key={h.id}
                    style={[
                      styles.habitRow,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.habitIcon, { backgroundColor: cat.glow }]}>
                      <Feather name={HName as any} size={14} color={cat.color} />
                    </View>
                    <View style={styles.habitInfo}>
                      <Text style={[styles.habitTitle, { color: colors.foreground }]}>{h.title}</Text>
                      <Text style={[styles.habitDesc, { color: colors.textMuted }]} numberOfLines={1}>
                        {h.proof || h.desc}
                      </Text>
                    </View>
                    <View style={styles.habitTrailing}>
                      <Text style={[styles.habitPoints, { color: colors.gold }]}>+{h.points}</Text>
                      {isOwned ? (
                        <View style={[styles.ownedBadge, { backgroundColor: colors.tealGlow }]}>
                          <Feather name="check" size={10} color={colors.teal} />
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={[styles.summaryRow, { borderColor: colors.border }]}>
              <View>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total points/day</Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                  +{habits.reduce((s, h) => s + h.points, 0)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Already added</Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                  {owned}/{habits.length}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.ctaBar, { backgroundColor: colors.inkElevated, borderTopColor: colors.border }]}>
            {fullyOwned ? (
              <View
                style={[
                  styles.ctaSecondary,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Feather name="check" size={16} color={colors.teal} />
                <Text style={[styles.ctaSecondaryText, { color: colors.foreground }]}>
                  All habits already added
                </Text>
              </View>
            ) : (
              <Pressable
                onPress={handleAdd}
                style={[styles.ctaPrimary, { backgroundColor: colors.teal }]}
              >
                <Feather name="plus" size={18} color={colors.ink} />
                <Text style={[styles.ctaPrimaryText, { color: colors.ink }]}>
                  Add {remaining} habit{remaining === 1 ? "" : "s"}
                </Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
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
    paddingTop: 12,
    paddingBottom: 24,
  },
  banner: {
    borderRadius: 20,
    padding: 18,
    minHeight: 130,
    marginBottom: 16,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  bannerIconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerCount: {
    position: "absolute",
    top: 18,
    right: 18,
    backgroundColor: "rgba(11, 16, 34, 0.25)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  bannerCountText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  bannerText: {
    marginTop: 12,
  },
  bannerTagline: {
    color: "rgba(11, 16, 34, 0.78)",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  bannerTitle: {
    color: "#0B1022",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  blurb: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  habitIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  habitDesc: {
    fontSize: 12,
  },
  habitTrailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  habitPoints: {
    fontSize: 12,
    fontWeight: "700",
  },
  ownedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 18,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  ctaBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
  },
  ctaPrimary: {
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
  },
  ctaSecondary: {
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
});
