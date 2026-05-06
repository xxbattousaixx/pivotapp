import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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
  const {
    user,
    levelInfo,
    points,
    streak,
    logout,
    objectives,
    entries,
    addObjective,
    removeObjective,
    logEntry,
  } = usePivot();

  const [logSheetObj, setLogSheetObj] = useState<Objective | null>(null);
  const [showAddObj, setShowAddObj] = useState(false);
  const [showEditProf, setShowEditProf] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace("/welcome");
  };

  const handleExport = () => {
    Alert.alert(
      "Export Data",
      "Your data export will be sent to your email shortly.",
    );
  };

  const memberSince = user?.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Recently";

  const hasLogged = Object.values(entries).some(arr => arr.length > 0);
  const activeDays = Object.keys(entries).length;
  const hitWeekly = objectives.some(o => {
    const total = weeklyTotal(entries[o.id] || [], 0);
    return o.direction === "up" ? total >= o.weeklyTarget : false;
  });

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: "#040810" }]}
        contentContainerStyle={{
          paddingTop:
            Math.max(insets.top, 24) + (Platform.OS === "web" ? 40 : 0),
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header card ───────────────────────────────────────────── */}
        <View style={styles.headerCard}>
          <LinearGradient
            colors={["rgba(245,158,11,0.12)", "rgba(4,8,16,0)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            pointerEvents="none"
          />
          <View style={styles.headerTop}>
            <AvatarGradient
              letter={user?.name?.[0]?.toUpperCase() || "P"}
              size={72}
            />
            <Pressable
              style={styles.editBtn}
              onPress={() => setShowEditProf(true)}
            >
              <Feather name="edit-2" size={15} color={colors.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.name}>{user?.name}</Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>
            {user?.email}
          </Text>

          <View style={styles.memberBadge}>
            <Feather name="calendar" size={11} color={colors.textFaint} />
            <Text style={[styles.memberText, { color: colors.textFaint }]}>
              Member since {memberSince}
            </Text>
          </View>
        </View>

        {/* ── Stats row ─────────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatBlock
            label="Level"
            value={levelInfo.level.toString()}
            icon="star"
            color={colors.gold}
          />
          <StatBlock
            label="Points"
            value={points >= 1000 ? `${(points / 1000).toFixed(1)}K` : points.toString()}
            icon="zap"
            color={colors.teal}
          />
          <StatBlock
            label="Streak"
            value={`${streak}d`}
            icon="flame"
            color={colors.rose}
          />
          <StatBlock
            label="Active"
            value={`${activeDays}d`}
            icon="calendar"
            color={colors.violet}
          />
        </View>

        {/* ── Life Objectives ───────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>LIFE OBJECTIVES</Text>
            <Text style={styles.sectionTitle}>What you're building</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => setShowAddObj(true)}
          >
            <Feather name="plus" size={16} color="#F59E0B" />
            <Text style={[styles.addBtnText, { color: "#F59E0B" }]}>Add</Text>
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
            <Pressable
              onPress={() => setShowAddObj(true)}
              style={styles.emptyCard}
            >
              <LinearGradient
                colors={["rgba(245,158,11,0.06)", "rgba(4,8,16,0)"]}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <View style={styles.emptyIconBox}>
                <Feather name="target" size={26} color="#F59E0B" />
              </View>
              <Text style={styles.emptyTitle}>Track what matters to you</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                Set targets for health, wealth, and mind.
              </Text>
              <View style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Add first objective →</Text>
              </View>
            </Pressable>
          )}
        </View>

        {/* ── Achievements ─────────────────────────────────────────── */}
        <View style={[styles.sectionHeader, { marginTop: 8 }]}>
          <View>
            <Text style={styles.sectionEyebrow}>ACHIEVEMENTS</Text>
            <Text style={styles.sectionTitle}>Milestones</Text>
          </View>
        </View>
        <View style={styles.achievementsGrid}>
          {ACHIEVEMENTS.map(a => {
            let unlocked = false;
            if (a.id === "a1") unlocked = hasLogged;
            if (a.id === "a2") unlocked = streak >= 7;
            if (a.id === "a5") unlocked = points >= 100;
            if (a.id === "a3") unlocked = objectives.length >= 3;
            if (a.id === "a4") unlocked = hitWeekly;
            if (a.id === "a6") unlocked = levelInfo.level >= 5;

            return (
              <View
                key={a.id}
                style={[
                  styles.achCard,
                  unlocked
                    ? {
                        backgroundColor: "rgba(251,191,36,0.08)",
                        borderColor: "rgba(251,191,36,0.35)",
                        shadowColor: "#FBBF24",
                        shadowOpacity: 0.3,
                        shadowRadius: 10,
                        shadowOffset: { width: 0, height: 0 },
                      }
                    : {
                        backgroundColor: "#0A0E1C",
                        borderColor: colors.border,
                      },
                ]}
              >
                <View
                  style={[
                    styles.achIcon,
                    {
                      backgroundColor: unlocked
                        ? "rgba(251,191,36,0.18)"
                        : "rgba(255,255,255,0.04)",
                    },
                  ]}
                >
                  <Feather
                    name={a.icon as any}
                    size={22}
                    color={unlocked ? "#FBBF24" : colors.textFaint}
                  />
                </View>
                <Text
                  style={[
                    styles.achTitle,
                    { color: unlocked ? "#F4F5FB" : colors.textFaint },
                  ]}
                >
                  {a.title}
                </Text>
                {!unlocked && (
                  <Feather name="lock" size={10} color={colors.textFaint} style={{ marginTop: 4 }} />
                )}
              </View>
            );
          })}
        </View>

        {/* ── Settings ─────────────────────────────────────────────── */}
        <View style={[styles.sectionHeader, { marginTop: 8 }]}>
          <View>
            <Text style={styles.sectionEyebrow}>SETTINGS</Text>
            <Text style={styles.sectionTitle}>Preferences</Text>
          </View>
        </View>
        <View style={styles.settingsGroup}>
          <SettingsRow icon="moon" label="Theme" value="Dark" onPress={() => {}} />
          <SettingsRow icon="download" label="Export data" onPress={handleExport} />
          <SettingsRow icon="shield" label="Privacy" onPress={() => {}} />
          <SettingsRow icon="info" label="Version" value="1.1.0" isLast onPress={() => {}} />
        </View>

        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <Feather name="log-out" size={16} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>
            Log Out
          </Text>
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
      <AddObjectiveSheet
        visible={showAddObj}
        onClose={() => setShowAddObj(false)}
        onAdd={addObjective}
      />
      <EditProfileSheet
        visible={showEditProf}
        onClose={() => setShowEditProf(false)}
      />
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatBlock({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: string;
  color: string;
}) {
  return (
    <View
      style={[
        styles.statBlock,
        {
          borderColor: color + "25",
          shadowColor: color,
        },
      ]}
    >
      <LinearGradient
        colors={[color + "18", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        pointerEvents="none"
      />
      <View style={[styles.statIconWrap, { backgroundColor: color + "20" }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  isLast,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  isLast?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.settingsRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.settingsIconWrap, { backgroundColor: "rgba(255,255,255,0.05)" }]}>
        <Feather name={icon as any} size={16} color={colors.textMuted} />
      </View>
      <Text style={[styles.settingsText, { color: colors.text }]}>{label}</Text>
      <View style={styles.settingsRight}>
        {value && (
          <Text style={[styles.settingsValue, { color: colors.textMuted }]}>
            {value}
          </Text>
        )}
        <Feather name="chevron-right" size={16} color={colors.textFaint} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // ─ Header
  headerCard: {
    marginHorizontal: 20,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.15)",
    marginBottom: 20,
    alignItems: "center",
    backgroundColor: "#0A0E1C",
    overflow: "hidden",
  },
  headerTop: {
    width: "100%",
    alignItems: "center",
    marginBottom: 14,
    position: "relative",
  },
  editBtn: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  name: {
    fontSize: 26,
    fontWeight: "900",
    color: "#F4F5FB",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  email: {
    fontSize: 14,
    marginBottom: 14,
  },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  memberText: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.2,
  },

  // ─ Stats
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 32,
  },
  statBlock: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 18,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    backgroundColor: "#0A0E1C",
    overflow: "hidden",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "900",
    color: "#F4F5FB",
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(244,245,251,0.45)",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  // ─ Section headers
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 24,
    marginBottom: 16,
  },
  sectionEyebrow: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: "#F59E0B",
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#F4F5FB",
    letterSpacing: -0.2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "rgba(245,158,11,0.12)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },

  // ─ Objectives
  objectivesList: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  emptyCard: {
    padding: 28,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
    alignItems: "center",
    backgroundColor: "#0A0E1C",
    overflow: "hidden",
  },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(245,158,11,0.15)",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#F4F5FB",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 19,
  },
  emptyBtn: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: "#F59E0B",
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#040810",
  },

  // ─ Achievements
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 32,
  },
  achCard: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  achIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  achTitle: {
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 14,
    letterSpacing: 0.1,
  },

  // ─ Settings
  settingsGroup: {
    marginHorizontal: 20,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 24,
    backgroundColor: "#0A0E1C",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingsIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsText: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  settingsRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  settingsValue: {
    fontSize: 14,
    fontWeight: "500",
  },

  // ─ Logout
  logoutBtn: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    backgroundColor: "rgba(244,63,94,0.08)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.18)",
    marginBottom: 12,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
