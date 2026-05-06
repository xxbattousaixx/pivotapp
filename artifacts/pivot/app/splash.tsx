import React, { useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withTiming,
  withRepeat,
  withDelay,
  interpolate,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Path,
  Defs,
  RadialGradient as SvgRadialGradient,
  LinearGradient as SvgLinGrad,
  Stop,
} from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";

const { width: W, height: H } = Dimensions.get("window");
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const DUST_PALETTE = ["#F59E0B", "#FBBF24", "#D97706", "#FDE68A", "#B45309", "#FCD34D"];

const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  x: ((i * 53 + 17) % 100) / 100 * W,
  size: 1.5 + (i % 4) * 0.75,
  color: DUST_PALETTE[i % DUST_PALETTE.length],
  duration: 3600 + (i % 7) * 600,
  initialOffset: (i * 11 % 100) / 100,
}));

function DustParticle({
  x, size, color, duration, initialOffset,
}: {
  x: number; size: number; color: string; duration: number; initialOffset: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const style = useAnimatedStyle(() => {
    const t = (progress.value + initialOffset) % 1;
    const rise = t * H * 0.85;
    const wave = Math.sin(t * Math.PI * 5) * 7;
    const opacity =
      t < 0.12 ? (t / 0.12) * 0.85
      : t > 0.72 ? ((1 - t) / 0.28) * 0.85
      : 0.85;
    return {
      transform: [{ translateX: wave }, { translateY: -rise }],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: x,
          bottom: H * 0.06,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

function SplashLogo({ size = 80 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 42 42" fill="none">
      <Defs>
        <SvgLinGrad id="splashLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FBBF24" />
          <Stop offset="100%" stopColor="#F59E0B" />
        </SvgLinGrad>
      </Defs>
      <Path
        d="M21 4L4 30H38L21 4Z"
        stroke="url(#splashLogoGrad)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <Path
        d="M14 26C14 26 18 16 21 16C24 16 28 26 28 26"
        stroke="url(#splashLogoGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M21 16V10"
        stroke="url(#splashLogoGrad)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function SplashScreen() {
  const insets = useSafeAreaInsets();

  const logoRotateY = useSharedValue(1);
  const logoScale = useSharedValue(0);
  const glowR = useSharedValue(48);
  const glowOpacity = useSharedValue(0.2);

  const navigate = () => {
    router.replace("/welcome");
  };

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 11, stiffness: 75 });
    logoRotateY.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.ease) });

    glowR.value = withDelay(
      500,
      withRepeat(withTiming(72, { duration: 2000, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
    glowOpacity.value = withDelay(
      500,
      withRepeat(withTiming(0.06, { duration: 2000, easing: Easing.inOut(Easing.quad) }), -1, true),
    );

    let alive = true;
    const t = setTimeout(() => { if (alive) navigate(); }, 3000);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateY: `${interpolate(logoRotateY.value, [0, 1], [0, 90])}deg` },
      { scale: logoScale.value },
    ],
  }));

  const glowProps = useAnimatedProps(() => ({
    r: glowR.value,
    fillOpacity: glowOpacity.value,
  }));

  return (
    <Pressable style={styles.container} onPress={navigate}>
      <LinearGradient
        colors={["#040810", "#080E1C", "#040810"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <LinearGradient
        colors={["rgba(245,158,11,0.14)", "rgba(245,158,11,0)"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.25 }}
        end={{ x: 0.5, y: 0.8 }}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {PARTICLES.map(p => (
          <DustParticle key={p.id} {...p} />
        ))}
      </View>

      <View style={[styles.center, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 80 }]}>
        <View style={styles.logoWrapper}>
          <Svg width={160} height={160} style={StyleSheet.absoluteFill}>
            <Defs>
              <SvgRadialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#F59E0B" stopOpacity="1" />
                <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </SvgRadialGradient>
            </Defs>
            <AnimatedCircle cx={80} cy={80} fill="url(#glowGrad)" animatedProps={glowProps} />
          </Svg>
          <Animated.View style={logoStyle}>
            <SplashLogo size={80} />
          </Animated.View>
        </View>

        <Animated.Text entering={FadeInDown.delay(700).duration(600)} style={styles.title}>
          PIVOT
        </Animated.Text>

        <Animated.Text entering={FadeInDown.delay(1000).duration(600)} style={styles.tagline}>
          Small choices today.{"\n"}Big changes tomorrow.
        </Animated.Text>

        <Animated.View entering={FadeIn.delay(1350).duration(700)} style={styles.divider} />

        <Animated.Text entering={FadeInDown.delay(1450).duration(600)} style={styles.subtitle}>
          Your future is a series of pivots.{"\n"}The first one starts now.
        </Animated.Text>
      </View>

      <Animated.View
        entering={FadeInUp.delay(1650).duration(600)}
        style={[styles.ctaContainer, { paddingBottom: Math.max(insets.bottom + 12, 40) }]}
      >
        <Pressable style={styles.ctaButton} onPress={navigate}>
          <LinearGradient
            colors={["#F59E0B", "#D97706"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
          <Text style={styles.ctaText}>Get Started</Text>
          <Text style={styles.ctaArrow}>→</Text>
        </Pressable>
        <Text style={styles.ctaHint}>Tap anywhere to skip</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#040810",
    justifyContent: "space-between",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrapper: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 36,
  },
  title: {
    fontSize: 54,
    fontWeight: "900",
    color: "#F4F5FB",
    letterSpacing: 12,
    textShadowColor: "rgba(245,158,11,0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  tagline: {
    fontSize: 17,
    color: "rgba(244,245,251,0.72)",
    textAlign: "center",
    marginTop: 14,
    lineHeight: 26,
    letterSpacing: 0.4,
  },
  divider: {
    width: 44,
    height: 1.5,
    backgroundColor: "rgba(245,158,11,0.55)",
    marginVertical: 24,
    borderRadius: 1,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(244,245,251,0.38)",
    textAlign: "center",
    lineHeight: 22,
    fontStyle: "italic",
    letterSpacing: 0.3,
  },
  ctaContainer: {
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 10,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: 58,
    borderRadius: 29,
    overflow: "hidden",
    gap: 10,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#040810",
    letterSpacing: 0.6,
  },
  ctaArrow: {
    fontSize: 19,
    fontWeight: "800",
    color: "#040810",
  },
  ctaHint: {
    fontSize: 12,
    color: "rgba(244,245,251,0.28)",
    letterSpacing: 0.4,
  },
});
