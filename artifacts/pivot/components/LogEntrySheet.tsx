import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeIn, SlideInDown, SlideOutDown, FadeOut } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Objective } from "@/constants/objectives";
import { PrimaryButton } from "./PrimaryButton";
import { todayKey, daysAgo } from "@/lib/calc";

interface Props {
  objective: Objective | null;
  visible: boolean;
  onClose: () => void;
  onSave: (value: number, date: string) => void;
}

export function LogEntrySheet({ objective, visible, onClose, onSave }: Props) {
  const colors = useColors();
  const [value, setValue] = useState("");
  const [isToday, setIsToday] = useState(true);

  // Reset when opened
  React.useEffect(() => {
    if (visible) {
      setValue("");
      setIsToday(true);
    }
  }, [visible]);

  if (!visible || !objective) return null;

  const handleSave = () => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSave(num, isToday ? todayKey() : daysAgo(1));
      onClose();
    }
  };

  const handleStep = (step: number) => {
    const current = parseFloat(value) || 0;
    setValue(Math.max(0, current + step).toString());
    Haptics.selectionAsync();
  };

  // Determine a sane step
  let step = 1;
  if (objective.unit === "steps") step = 100;
  if (objective.unit === "kg" || objective.unit === "lbs") step = 0.1;
  if (objective.unit === "oz" || objective.unit === "min") step = 5;
  if (objective.unit === "$") step = 10;
  if (objective.unit === "pages") step = 10;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={StyleSheet.absoluteFill}>
          <Pressable style={[StyleSheet.absoluteFill, styles.backdrop]} onPress={onClose} />
        </Animated.View>

        <Animated.View 
          entering={SlideInDown.springify().damping(24).stiffness(200)} 
          exiting={SlideOutDown.duration(200)}
          style={[styles.sheet, { backgroundColor: colors.inkElevated, borderColor: colors.border }]}
        >
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: colors.borderStrong }]} />
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>Log {objective.title}</Text>

          <View style={styles.dateToggle}>
            <Pressable 
              style={[styles.dateBtn, isToday && { backgroundColor: colors.surfaceStrong }]} 
              onPress={() => setIsToday(true)}
            >
              <Text style={[styles.dateText, { color: isToday ? colors.foreground : colors.textMuted }]}>Today</Text>
            </Pressable>
            <Pressable 
              style={[styles.dateBtn, !isToday && { backgroundColor: colors.surfaceStrong }]} 
              onPress={() => setIsToday(false)}
            >
              <Text style={[styles.dateText, { color: !isToday ? colors.foreground : colors.textMuted }]}>Yesterday</Text>
            </Pressable>
          </View>

          <View style={styles.inputRow}>
            <Pressable style={[styles.stepBtn, { backgroundColor: colors.surface }]} onPress={() => handleStep(-step)}>
              <Feather name="minus" size={24} color={colors.foreground} />
            </Pressable>

            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                value={value}
                onChangeText={setValue}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.textFaint}
                autoFocus
              />
              <Text style={[styles.unit, { color: colors.textMuted }]}>{objective.unit}</Text>
            </View>

            <Pressable style={[styles.stepBtn, { backgroundColor: colors.surface }]} onPress={() => handleStep(step)}>
              <Feather name="plus" size={24} color={colors.foreground} />
            </Pressable>
          </View>

          <PrimaryButton 
            title="Save Entry" 
            onPress={handleSave} 
            disabled={!value || isNaN(parseFloat(value))}
            style={{ marginTop: 24, marginBottom: Platform.OS === 'ios' ? 24 : 16 }}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: 24,
    paddingTop: 12,
  },
  handle: {
    alignItems: "center",
    marginBottom: 16,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 20,
    textAlign: "center",
  },
  dateToggle: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
  },
  dateBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  dateText: {
    fontSize: 15,
    fontWeight: "600",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    flex: 1,
  },
  input: {
    fontSize: 48,
    fontWeight: "800",
    textAlign: "center",
    minWidth: 80,
  },
  unit: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    marginLeft: 8,
  },
});
