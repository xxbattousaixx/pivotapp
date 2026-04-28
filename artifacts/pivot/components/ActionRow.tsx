import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withSpring,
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

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.9, {}, () => {
      scale.value = withSpring(1);
    });
    onToggle();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={onPressAction || handleToggle} style={{ opacity: done ? 0.6 : 1 }}>
      <Animated.View style={[styles.container, animatedStyle, { backgroundColor: colors.surface }]}>
        <View style={[styles.iconContainer, { backgroundColor: cat.glow }]}>
          <Feather name={IconName as any} size={18} color={cat.color} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors.text, textDecorationLine: done ? "line-through" : "none" }]}>
            {action.title}
          </Text>
          <Text style={[styles.desc, { color: colors.textMuted }]}>
            +{action.points} pts · {cat.label}
          </Text>
        </View>
        <Pressable onPress={handleToggle} style={styles.checkWrapper}>
          <View
            style={[
              styles.checkbox,
              { 
                borderColor: done ? colors.teal : colors.borderStrong,
                backgroundColor: done ? colors.teal : "transparent",
              }
            ]}
          >
            {done && <Feather name="check" size={14} color="#0B1022" />}
          </View>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  desc: {
    fontSize: 13,
  },
  checkWrapper: {
    padding: 8,
    marginRight: -8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
