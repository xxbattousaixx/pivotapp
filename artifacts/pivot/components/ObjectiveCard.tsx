import React from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Objective, ObjectiveEntry } from "@/constants/objectives";
import { Sparkline } from "./Sparkline";
import { weeklyTotal, latestValue, progressToTarget, sparklinePoints } from "@/lib/objectives";

interface Props {
  objective: Objective;
  entries: ObjectiveEntry[];
  index: number;
  onLog: () => void;
  onRemove: () => void;
}

export function ObjectiveCard({ objective, entries, index, onLog, onRemove }: Props) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const isDown = objective.direction === "down";
  const currentTotal = isDown ? latestValue(entries) ?? 0 : weeklyTotal(entries, 0);
  const progress = isDown ? 0 : progressToTarget(entries, objective.weeklyTarget);
  
  const points = sparklinePoints(entries, 30);
  const themeColor = colors[objective.color] || colors.teal;

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handleRemove = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "Remove Objective",
      `Are you sure you want to stop tracking ${objective.title}? This will delete all history.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: onRemove },
      ]
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const IconComp = objective.iconSet === "mci" ? MaterialCommunityIcons : Feather;

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()} style={[animatedStyle]}>
      <Pressable 
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={handleRemove}
        delayLongPress={500}
      >
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <View style={[styles.iconBox, { backgroundColor: themeColor + "20" }]}>
              <IconComp name={objective.icon as any} size={18} color={themeColor} />
            </View>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>{objective.title}</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>{objective.unit}</Text>
            </View>
          </View>
          
          <Pressable style={[styles.logBtn, { backgroundColor: themeColor }]} onPress={onLog}>
            <Text style={[styles.logBtnText, { color: colors.ink }]}>Log</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.numberBlock}>
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
              <Text style={[styles.currentValue, { color: colors.foreground }]}>
                {currentTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
              </Text>
              {!isDown && (
                <Text style={[styles.targetValue, { color: colors.textFaint }]}>
                  / {objective.weeklyTarget.toLocaleString()} {objective.unit}
                </Text>
              )}
            </View>
            {!isDown && (
              <View style={[styles.progressTrack, { backgroundColor: colors.surfaceStrong }]}>
                <View style={[styles.progressFill, { backgroundColor: themeColor, width: `${Math.min(100, progress * 100)}%` }]} />
              </View>
            )}
          </View>
          
          <View style={styles.sparklineWrap}>
            <Sparkline points={points} width={80} height={32} color={themeColor} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 13,
  },
  logBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  logBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  numberBlock: {
    flex: 1,
  },
  currentValue: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -1,
  },
  targetValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    width: "80%",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  sparklineWrap: {
    width: 80,
    height: 32,
    justifyContent: "flex-end",
  },
});
