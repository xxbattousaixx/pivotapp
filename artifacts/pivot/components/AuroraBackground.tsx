import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Stop, Rect } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";

/**
 * Cowboy Bebop ambient background glow — warm amber/orange jazz-space atmosphere.
 * Replaces the old teal/violet aurora with deep brass warmth.
 */
export function AuroraBackground() {
  const posX = useSharedValue(0);
  const posY = useSharedValue(0);

  useEffect(() => {
    posX.value = withRepeat(
      withSequence(
        withTiming(12, { duration: 6000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-12, { duration: 6000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
    posY.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 7000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-10, { duration: 7000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: posX.value }, { translateY: posY.value }],
    opacity: 0.7,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <Svg height="100%" width="100%">
          <Defs>
            <RadialGradient
              id="bebopGlow"
              cx="50%"
              cy="25%"
              rx="65%"
              ry="45%"
              fx="50%"
              fy="25%"
            >
              <Stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
              <Stop offset="45%" stopColor="#D97706" stopOpacity="0.08" />
              <Stop offset="100%" stopColor="#040810" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#bebopGlow)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
