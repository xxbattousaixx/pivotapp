import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Bundle, ICONS } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

interface Props {
  bundle: Bundle;
  /** How many habits in the bundle the user already has. */
  ownedCount: number;
  /** Total habits in the bundle (so we can show "3 of 5"). */
  totalCount: number;
  onPress: () => void;
  index?: number;
}

export function BundleCard({ bundle, ownedCount, totalCount, onPress, index = 0 }: Props) {
  const colors = useColors();
  const IconName = ICONS[bundle.icon] || "zap";
  const press = useSharedValue(1);
  const enter = useSharedValue(0);
  const fullyOwned = ownedCount >= totalCount;

  useEffect(() => {
    enter.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: press.value },
      { translateY: (1 - enter.value) * 12 },
    ],
    opacity: enter.value,
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => (press.value = withSpring(0.96, { damping: 15, stiffness: 300 }))}
        onPressOut={() => (press.value = withSpring(1, { damping: 15, stiffness: 300 }))}
        style={styles.cardWrap}
      >
        <LinearGradient
          colors={bundle.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* Decorative orb */}
          <View style={styles.orb} pointerEvents="none">
            <View style={[styles.orbInner, { backgroundColor: "rgba(255,255,255,0.15)" }]} />
            <View style={[styles.orbCore, { backgroundColor: "rgba(255,255,255,0.25)" }]} />
          </View>

          {/* Top row */}
          <View style={styles.topRow}>
            <View style={styles.iconBubble}>
              <Feather name={IconName as any} size={20} color="#0B1022" />
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countText}>
                {fullyOwned ? "All added" : `${ownedCount}/${totalCount}`}
              </Text>
            </View>
          </View>

          {/* Body */}
          <View style={styles.body}>
            <Text style={styles.tagline}>{bundle.tagline}</Text>
            <Text style={styles.title}>{bundle.title}</Text>
            <Text style={styles.blurb} numberOfLines={2}>
              {bundle.blurb}
            </Text>
          </View>

          {/* Footer CTA */}
          <View style={styles.cta}>
            <Text style={styles.ctaText}>
              {fullyOwned ? "View bundle" : ownedCount > 0 ? "Add the rest" : "Add bundle"}
            </Text>
            <Feather name="arrow-right" size={14} color="#0B1022" />
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const CARD_WIDTH = 280;

const styles = StyleSheet.create({
  cardWrap: {
    width: CARD_WIDTH,
    marginRight: 12,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    minHeight: 200,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  orb: {
    position: "absolute",
    right: -40,
    bottom: -40,
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  orbInner: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  orbCore: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  countPill: {
    backgroundColor: "rgba(11, 16, 34, 0.25)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  body: {
    marginTop: 12,
  },
  tagline: {
    color: "rgba(11, 16, 34, 0.78)",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  title: {
    color: "#0B1022",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  blurb: {
    color: "rgba(11, 16, 34, 0.78)",
    fontSize: 13,
    lineHeight: 18,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.65)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 14,
  },
  ctaText: {
    color: "#0B1022",
    fontSize: 13,
    fontWeight: "700",
  },
});
