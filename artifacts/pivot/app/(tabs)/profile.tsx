import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { router } from "expo-router";
import { ACHIEVEMENTS } from "@/constants/data";
import { ObjectiveCard } from "@/components/ObjectiveCard";
import { LogEntrySheet } from "@/components/LogEntrySheet";
import { AddObjectiveSheet } from "@/components/AddObjectiveSheet";
import { EditProfileSheet } from "@/components/EditProfileSheet";
import { AvatarGradient } from "@/components/AvatarGradient";
import { Objective } from "@/constants/objectives";
import { weeklyTotal } from "@/lib/objectives";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, levelInfo, points, streak, logout, objectives, entries, addObjective, removeObjective, logEntry } = usePivot();
  
  const [logSheetObj, setLogSheetObj] = useState<Objective | null>(null);
  const [showAddObj, setShowAddObj] = useState(false);
  const [showEditProf, setShowEditProf] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace("/welcome");
  };
  
  const handleExport = () => {
    Alert.alert("Export Data", "Your data export will be sent to your email shortly.");
  };

  const memberSince = user?.joinedAt 
    ? new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Recently";

  // Achievement logic
  const hasLogged = Object.values(entries).some(arr => arr.length > 0);
  const activeDays = Object.keys(entries).length; // rough active days logic
  const hitWeekly = objectives.some(o => {
    const total = weeklyTotal(entries[o.id] || [], 0);
    return o.direction === "up" ? total >= o.weeklyTarget : false; // simplified
  });

  return (
    <>
      <ScrollView 
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: Math.max(insets.top, 24) + (Platform.OS === 'web' ? 40 : 0), paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.headerTop}>
            <AvatarGradient letter={user?.name?.[0]?.toUpperCase() || "P"} size={64} />
            <Pressable style={styles.editBtn} onPress={() => setShowEditProf(true)}>
              <Feather name="edit-2" size={16} color={colors.textMuted} />
            </Pressable>
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>{user?.name}</Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>{user?.email}</Text>
          <View style={[styles.memberBadge, { backgroundColor: colors.surfaceStrong }]}>
            <Text style={[styles.memberText, { color: colors.textFaint }]}>Member since {memberSince}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatBlock label="Level" value={levelInfo.level.toString()} icon="star" color={colors.gold} />
          <StatBlock label="Points" value={points.toLocaleString()} icon="zap" color={colors.teal} />
          <StatBlock label="Streak" value={`${streak} d`} icon="flame" color={colors.rose} />
          <StatBlock label="Active" value={`${activeDays} d`} icon="calendar" color={colors.violet} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Life Objectives</Text>
          <Pressable style={styles.addBtn} onPress={() => setShowAddObj(true)}>
            <Feather name="plus" size={16} color={colors.teal} />
            <Text style={[styles.addBtnText, { color: colors.teal }]}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.objectivesList}>
          {objectives.length > 0 ? (
            objectives.map((o, i) => (
              <ObjectiveCard 
                key={o.id} 
                objective={o} 
                entries={entries[o.id] || []} 
                index={i} 
                onLog={() => setLogSheetObj(o)}
                onRemove={() => removeObjective(o.id)}
              />
            ))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.emptyIconBox, { backgroundColor: colors.surfaceStrong }]}>
                <Feather name="target" size={24} color={colors.textMuted} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Track what matters to you</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>Set targets for health, wealth, and mind.</Text>
              <Pressable style={[styles.emptyBtn, { backgroundColor: colors.teal }]} onPress={() => setShowAddObj(true)}>
                <Text style={[styles.emptyBtnText, { color: colors.ink }]}>Add an objective</Text>
              </Pressable>
            </View>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginHorizontal: 24, marginTop: 16 }]}>Achievements</Text>
        <View style={styles.achievementsGrid}>
          {ACHIEVEMENTS.map((a, i) => {
            let unlocked = false;
            if (a.id === "a1") unlocked = hasLogged;
            if (a.id === "a2") unlocked = streak >= 7;
            if (a.id === "a5") unlocked = points >= 100;
            if (a.id === "a3") unlocked = objectives.length >= 3;
            if (a.id === "a4") unlocked = hitWeekly;
            if (a.id === "a6") unlocked = levelInfo.level >= 5;

            return (
              <View key={a.id} style={[styles.achCard, { backgroundColor: unlocked ? colors.surface : colors.background, borderColor: unlocked ? colors.border : colors.surfaceStrong, borderWidth: 1 }]}>
                <View style={[styles.achIcon, { backgroundColor: unlocked ? colors.surfaceStrong : "transparent" }]}>
                  <Feather name={a.icon as any} size={24} color={unlocked ? colors.gold : colors.textFaint} />
                </View>
                <Text style={[styles.achTitle, { color: unlocked ? colors.foreground : colors.textMuted }]}>{a.title}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.settingsGroup}>
          <Pressable style={[styles.settingsRow, { borderBottomColor: colors.borderStrong, borderBottomWidth: 1 }]}>
            <Feather name="moon" size={20} color={colors.textMuted} />
            <Text style={[styles.settingsText, { color: colors.foreground }]}>Theme</Text>
            <Text style={[styles.settingsValue, { color: colors.textMuted }]}>Dark</Text>
          </Pressable>
          <Pressable style={[styles.settingsRow, { borderBottomColor: colors.borderStrong, borderBottomWidth: 1 }]} onPress={handleExport}>
            <Feather name="download" size={20} color={colors.textMuted} />
            <Text style={[styles.settingsText, { color: colors.foreground }]}>Export data</Text>
          </Pressable>
          <Pressable style={[styles.settingsRow, { borderBottomColor: colors.borderStrong, borderBottomWidth: 1 }]}>
            <Feather name="shield" size={20} color={colors.textMuted} />
            <Text style={[styles.settingsText, { color: colors.foreground }]}>Privacy</Text>
          </Pressable>
          <Pressable style={styles.settingsRow}>
            <Feather name="info" size={20} color={colors.textMuted} />
            <Text style={[styles.settingsText, { color: colors.foreground }]}>Version</Text>
            <Text style={[styles.settingsValue, { color: colors.textMuted }]}>1.1.0</Text>
          </Pressable>
        </View>

        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Log Out</Text>
        </Pressable>
      </ScrollView>

      <LogEntrySheet 
        visible={!!logSheetObj} 
        objective={logSheetObj} 
        onClose={() => setLogSheetObj(null)} 
        onSave={(val, date) => {
          if (logSheetObj) logEntry(logSheetObj.id, val, date);
        }}
      />
      <AddObjectiveSheet visible={showAddObj} onClose={() => setShowAddObj(false)} onAdd={addObjective} />
      <EditProfileSheet visible={showEditProf} onClose={() => setShowEditProf(false)} />
    </>
  );
}

function StatBlock({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statBlock, { backgroundColor: colors.surface }]}>
      <Feather name={icon as any} size={18} color={color} style={{ marginBottom: 6 }} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    marginHorizontal: 20,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 24,
    alignItems: "center",
  },
  headerTop: {
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
    position: "relative",
  },
  editBtn: {
    position: "absolute",
    top: 0,
    right: 0,
    padding: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
    marginBottom: 16,
  },
  memberBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  memberText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  statBlock: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(34, 211, 166, 0.1)",
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  objectivesList: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  emptyCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },
  emptyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  emptyBtnText: {
    fontSize: 15,
    fontWeight: "600",
  },
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 32,
  },
  achCard: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  achIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  achTitle: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  settingsGroup: {
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 32,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  settingsText: {
    fontSize: 16,
    flex: 1,
    marginLeft: 12,
  },
  settingsValue: {
    fontSize: 15,
  },
  logoutBtn: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    backgroundColor: "rgba(251, 113, 133, 0.1)",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});