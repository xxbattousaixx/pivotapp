import React from "react";
import { Pressable, Text, StyleSheet, ViewStyle, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  variant?: "amber" | "cyan" | "violet";
}

const VARIANTS = {
  amber: ["#FBBF24", "#F59E0B", "#D97706"] as const,
  cyan: ["#22D3EE", "#06B6D4", "#0891B2"] as const,
  violet: ["#A78BFA", "#885CF6", "#7C3AED"] as const,
};

export function PrimaryButton({
  title,
  onPress,
  disabled,
  style,
  variant = "amber",
}: PrimaryButtonProps) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (disabled) return;
    scale.value = withSpring(0.965, { damping: 14, stiffness: 320 });
  };

  const handlePressOut = () => {
    if (disabled) return;
    scale.value = withSpring(1, { damping: 11, stiffness: 260 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const gradientColors = VARIANTS[variant];

  return (
    <Animated.View style={[animatedStyle, style]}>
      {disabled ? (
        <View style={styles.disabled}>
          <Text style={styles.disabledText}>{title}</Text>
        </View>
      ) : (
        <View style={[styles.glow, { shadowColor: gradientColors[1] }]}>
          <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.pressable}
          >
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btn}
            >
              <Text style={styles.text}>{title}</Text>
              <Text style={styles.arrow}>→</Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 30,
    overflow: "hidden",
  },
  glow: {
    borderRadius: 30,
    shadowOpacity: 0.55,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 20,
    elevation: 12,
  },
  btn: {
    height: 58,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 10,
  },
  text: {
    fontSize: 17,
    fontWeight: "800",
    color: "#040810",
    letterSpacing: 0.3,
  },
  arrow: {
    fontSize: 19,
    fontWeight: "700",
    color: "#040810",
    marginTop: 1,
  },
  disabled: {
    height: 58,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  disabledText: {
    fontSize: 17,
    fontWeight: "700",
    color: "rgba(244,245,251,0.3)",
    letterSpacing: 0.3,
  },
});
