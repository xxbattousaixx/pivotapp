import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  useSharedValue,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Suggestion, ICONS, CATEGORIES } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

interface ActionRowProps {
  action: Suggestion;
  done: boolean;
  onToggle: () => void;
  onPressAction?: () => void;
}

export function ActionRow({ action, done, onToggle, onPressAction }: ActionRowProps) {
  const colors = useColors();
  const IconName = ICONS[action.icon] || "zap";
  const cat = CATEGORIES[action.category];

  const scale = useSharedValue(1);
  const checkScale = useSharedValue(1);

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSequence(
      withSpring(0.97, { damping: 14, stiffness: 400 }),
      withSpring(1, { damping: 12, stiffness: 300 }),
    );
    checkScale.value = withSequence(
      withSpring(1.3, { damping: 8, stiffness: 300 }),
      withSpring(1, { damping: 12, stiffness: 250 }),
    );
    onToggle();
  };

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const borderColor = done
    ? cat.color + "55"
    : colors.border;

  return (
    <Pressable onPress={onPressAction || handleToggle}>
      <Animated.View
        style={[
          styles.card,
          rowStyle,
          {
            backgroundColor: done ? cat.color + "0D" : "#0A0E1C",
            borderColor,
          },
        ]}
      >
        {/* Left category accent bar */}
        <View style={[styles.accentBar, { backgroundColor: cat.color }]} />

        {/* Icon bubble */}
        <View
          style={[
            styles.iconBubble,
            {
              backgroundColor: cat.glow,
              shadowColor: cat.color,
            },
          ]}
        >
          <Feather name={IconName as any} size={19} color={cat.color} />
        </View>

        {/* Text */}
        <View style={styles.textBlock}>
          <Text
            style={[
              styles.title,
              {
                color: done ? colors.textMuted : colors.text,
                textDecorationLine: done ? "line-through" : "none",
              },
            ]}
            numberOfLines={1}
          >
            {action.title}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.pts, { color: "#F59E0B" }]}>
              +{action.points}
            </Text>
            <Text style={[styles.metaDot, { color: colors.textFaint }]}>·</Text>
            <Text style={[styles.catLabel, { color: cat.color + "CC" }]}>
              {cat.label}
            </Text>
          </View>
        </View>

        {/* Checkbox */}
        <Pressable onPress={handleToggle} hitSlop={12} style={styles.checkWrap}>
          <Animated.View
            style={[
              styles.checkbox,
              checkStyle,
              done
                ? {
                    backgroundColor: "#F59E0B",
                    borderColor: "#F59E0B",
                    shadowColor: "#F59E0B",
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 0 },
                  }
                : {
                    backgroundColor: "transparent",
                    borderColor: colors.borderStrong,
                  },
            ]}
          >
            {done && (
              <Feather name="check" size={13} color="#040810" strokeWidth={3} />
            )}
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 14,
    overflow: "hidden",
    gap: 12,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    opacity: 0.8,
  },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    flexShrink: 0,
    marginLeft: 4,
  },
  textBlock: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.1,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  pts: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  metaDot: {
    fontSize: 12,
  },
  catLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  checkWrap: {
    padding: 4,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
