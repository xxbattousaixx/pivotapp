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

export function AuroraBackground() {
  const posX = useSharedValue(0);
  const posY = useSharedValue(0);

  useEffect(() => {
    posX.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 5000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-10, { duration: 5000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    posY.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 6000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-10, { duration: 6000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: posX.value }, { translateY: posY.value }],
    opacity: 0.6,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <Svg height="100%" width="100%">
          <Defs>
            <RadialGradient
              id="aurora"
              cx="50%"
              cy="20%"
              rx="60%"
              ry="40%"
              fx="50%"
              fy="20%"
            >
              <Stop offset="0%" stopColor="#22D3A6" stopOpacity="0.4" />
              <Stop offset="50%" stopColor="#885CF6" stopOpacity="0.1" />
              <Stop offset="100%" stopColor="#0B1022" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#aurora)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
