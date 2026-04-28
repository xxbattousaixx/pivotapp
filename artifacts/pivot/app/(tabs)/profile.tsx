import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { usePivot } from "@/context/PivotContext";
import { router } from "expo-router";
import { ACHIEVEMENTS } from "@/constants/data";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, levelInfo, points, streak, logout } = usePivot();
  
  const handleLogout = () => {
    logout();
    router.replace("/welcome");
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: Math.max(insets.top, 24) + (Platform.OS === 'web' ? 40 : 0), paddingBottom: 120 }}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.surfaceStrong }]}>
          <Text style={[styles.avatarText, { color: colors.foreground }]}>{user?.name?.[0]?.toUpperCase() || "P"}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.name, { color: colors.foreground }]}>{user?.name}</Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatBlock label="Level" value={levelInfo.level.toString()} icon="star" color={colors.gold} />
        <StatBlock label="Points" value={points.toLocaleString()} icon="zap" color={colors.teal} />
        <StatBlock label="Streak" value={`${streak} d`} icon="flame" color={colors.rose} />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Achievements</Text>
      <View style={styles.achievementsGrid}>
        {ACHIEVEMENTS.map((a, i) => {
          const unlocked = i < 2; // Mock progress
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
        <Pressable style={styles.settingsRow}>
          <Feather name="info" size={20} color={colors.textMuted} />
          <Text style={[styles.settingsText, { color: colors.foreground }]}>Version</Text>
          <Text style={[styles.settingsValue, { color: colors.textMuted }]}>1.0.0</Text>
        </Pressable>
      </View>

      <Pressable onPress={handleLogout} style={styles.logoutBtn}>
        <Text style={[styles.logoutText, { color: colors.destructive }]}>Log Out</Text>
      </Pressable>
    </ScrollView>
  );
}

function StatBlock({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statBlock, { backgroundColor: colors.surface }]}>
      <Feather name={icon as any} size={20} color={color} style={{ marginBottom: 8 }} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  statBlock: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginHorizontal: 24,
    marginBottom: 16,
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
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  achTitle: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  settingsGroup: {
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 32,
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
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
