import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Platform } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeIn, SlideInDown, SlideOutDown, FadeOut } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Objective, ObjectiveEntry } from "@/constants/objectives";
import { AreaChart } from "./AreaChart";
import { PrimaryButton } from "./PrimaryButton";

interface Props {
  objective: Objective | null;
  entries: ObjectiveEntry[];
  visible: boolean;
  onClose: () => void;
  onLog: () => void;
  onRemoveEntry: (date: string) => void;
}

export function ObjectiveDetailSheet({ objective, entries, visible, onClose, onLog, onRemoveEntry }: Props) {
  const colors = useColors();

  if (!visible || !objective) return null;

  const themeColor = colors[objective.color] || colors.teal;
  const IconComp = objective.iconSet === "mci" ? MaterialCommunityIcons : Feather;

  const sortedEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const recent = sortedEntries.slice(0, 10);

  // Generate chart data for detail view
  let rawData = [...sortedEntries].reverse().slice(-90).map((e, i) => ({ x: i, y: e.value }));
  if (rawData.length === 0) {
    rawData = [{ x: 0, y: 0 }];
  }

  const handleRemove = (date: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemoveEntry(date);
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

          <View style={styles.header}>
            <View style={[styles.iconBox, { backgroundColor: themeColor + "20" }]}>
              <IconComp name={objective.icon as any} size={24} color={themeColor} />
            </View>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>{objective.title}</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>Weekly target: {objective.weeklyTarget} {objective.unit}</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.chartBox}>
              <AreaChart data={rawData} width={320} height={140} />
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Entries</Text>
            {recent.length > 0 ? (
              <View style={styles.entriesList}>
                {recent.map((e, i) => {
                  const d = new Date(e.date);
                  const dateStr = d.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' });
                  return (
                    <View key={`${e.date}-${i}`} style={[styles.entryRow, { borderBottomColor: colors.border }]}>
                      <Text style={[styles.entryDate, { color: colors.textMuted }]}>{dateStr}</Text>
                      <View style={styles.entryRight}>
                        <Text style={[styles.entryValue, { color: colors.foreground }]}>{e.value} {objective.unit}</Text>
                        <Pressable onPress={() => handleRemove(e.date)} style={styles.delBtn}>
                          <Feather name="x" size={16} color={colors.rose} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.emptyBox, { backgroundColor: colors.surface }]}>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>No entries logged yet.</Text>
              </View>
            )}
            
            <View style={{ height: 100 }} />
          </ScrollView>

          <View style={[styles.footer, { backgroundColor: colors.inkElevated, borderTopColor: colors.border }]}>
            <PrimaryButton 
              title="Log new entry" 
              onPress={() => {
                onClose();
                onLog();
              }} 
            />
          </View>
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
    height: "85%",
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  chartBox: {
    paddingHorizontal: 24,
    marginBottom: 32,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  entriesList: {
    paddingHorizontal: 24,
  },
  entryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  entryDate: {
    fontSize: 15,
  },
  entryRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  entryValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  delBtn: {
    padding: 4,
  },
  emptyBox: {
    marginHorizontal: 24,
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    borderTopWidth: 1,
  }
});
