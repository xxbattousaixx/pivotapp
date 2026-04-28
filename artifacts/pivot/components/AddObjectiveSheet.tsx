import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, TextInput, Modal, ScrollView, Platform } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeIn, SlideInDown, SlideOutDown, FadeOut } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { OBJECTIVE_TEMPLATES, ObjectiveColor, Objective } from "@/constants/objectives";
import { PrimaryButton } from "./PrimaryButton";

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (o: Omit<Objective, "id" | "createdAt">) => void;
}

export function AddObjectiveSheet({ visible, onClose, onAdd }: Props) {
  const colors = useColors();
  const [isCustom, setIsCustom] = useState(false);
  
  // Custom form state
  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState("");
  const [target, setTarget] = useState("");
  const [color, setColor] = useState<ObjectiveColor>("teal");

  React.useEffect(() => {
    if (visible) {
      setIsCustom(false);
      setTitle("");
      setUnit("");
      setTarget("");
      setColor("teal");
    }
  }, [visible]);

  if (!visible) return null;

  const handleSelectTemplate = (t: Omit<Objective, "id" | "createdAt">) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd(t);
    onClose();
  };

  const handleSaveCustom = () => {
    if (!title || !unit || !target) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd({
      title,
      unit,
      weeklyTarget: parseFloat(target) || 0,
      color,
      category: "custom",
      direction: "up",
      icon: "target",
      iconSet: "feather",
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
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

          <Text style={[styles.title, { color: colors.foreground }]}>Add Objective</Text>

          <ScrollView style={{ maxHeight: "80%" }} showsVerticalScrollIndicator={false}>
            {!isCustom ? (
              <>
                <View style={styles.grid}>
                  {OBJECTIVE_TEMPLATES.map((t, i) => {
                    const themeColor = colors[t.color];
                    const IconComp = t.iconSet === "mci" ? MaterialCommunityIcons : Feather;
                    return (
                      <Pressable 
                        key={i} 
                        style={[styles.templateCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        onPress={() => handleSelectTemplate(t)}
                      >
                        <View style={[styles.templateIcon, { backgroundColor: themeColor + "20" }]}>
                          <IconComp name={t.icon as any} size={20} color={themeColor} />
                        </View>
                        <Text style={[styles.templateTitle, { color: colors.foreground }]}>{t.title}</Text>
                        <Text style={[styles.templateSub, { color: colors.textMuted }]}>{t.unit}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Pressable style={styles.customBtn} onPress={() => setIsCustom(true)}>
                  <Text style={[styles.customBtnText, { color: colors.teal }]}>Or create custom objective</Text>
                </Pressable>
              </>
            ) : (
              <View style={styles.customForm}>
                <Pressable onPress={() => setIsCustom(false)} style={styles.backBtn}>
                  <Feather name="arrow-left" size={20} color={colors.textMuted} />
                  <Text style={{ color: colors.textMuted }}>Back to templates</Text>
                </Pressable>

                <Text style={[styles.label, { color: colors.textMuted }]}>Title</Text>
                <TextInput
                  style={[styles.input, { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border }]}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Meditate"
                  placeholderTextColor={colors.textFaint}
                />

                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: colors.textMuted }]}>Unit</Text>
                    <TextInput
                      style={[styles.input, { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border }]}
                      value={unit}
                      onChangeText={setUnit}
                      placeholder="e.g. min"
                      placeholderTextColor={colors.textFaint}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: colors.textMuted }]}>Weekly Target</Text>
                    <TextInput
                      style={[styles.input, { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border }]}
                      value={target}
                      onChangeText={setTarget}
                      placeholder="e.g. 100"
                      keyboardType="decimal-pad"
                      placeholderTextColor={colors.textFaint}
                    />
                  </View>
                </View>

                <Text style={[styles.label, { color: colors.textMuted, marginTop: 8 }]}>Color</Text>
                <View style={styles.colorRow}>
                  {(["teal", "violet", "gold", "rose"] as ObjectiveColor[]).map((c) => (
                    <Pressable
                      key={c}
                      style={[
                        styles.colorCircle,
                        { backgroundColor: colors[c], opacity: color === c ? 1 : 0.4 },
                        color === c && { borderWidth: 2, borderColor: colors.foreground }
                      ]}
                      onPress={() => setColor(c)}
                    />
                  ))}
                </View>

                <PrimaryButton 
                  title="Create Objective" 
                  onPress={handleSaveCustom} 
                  disabled={!title || !unit || !target}
                  style={{ marginTop: 32 }}
                />
              </View>
            )}
            <View style={{ height: Platform.OS === 'ios' ? 40 : 24 }} />
          </ScrollView>
        </Animated.View>
      </View>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  templateCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  templateIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  templateSub: {
    fontSize: 13,
  },
  customBtn: {
    padding: 20,
    alignItems: "center",
  },
  customBtnText: {
    fontSize: 16,
    fontWeight: "600",
  },
  customForm: {
    gap: 16,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: -8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  colorRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
  },
  colorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
});
