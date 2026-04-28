import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform } from "react-native";
import Animated, { FadeIn, SlideInDown, SlideOutDown, FadeOut } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { PrimaryButton } from "./PrimaryButton";
import { usePivot } from "@/context/PivotContext";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function EditProfileSheet({ visible, onClose }: Props) {
  const colors = useColors();
  const { user, updateUser } = usePivot();
  const [name, setName] = useState(user?.name || "");

  React.useEffect(() => {
    if (visible && user) {
      setName(user.name);
    }
  }, [visible, user]);

  if (!visible) return null;

  const handleSave = () => {
    if (!name.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateUser({ name: name.trim() });
    onClose();
  };

  const memberSince = user?.joinedAt 
    ? new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Recently";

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

          <Text style={[styles.title, { color: colors.foreground }]}>Edit Profile</Text>

          <View style={styles.form}>
            <View>
              <Text style={[styles.label, { color: colors.textMuted }]}>Name</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border }]}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={colors.textFaint}
                autoFocus
              />
            </View>

            <View>
              <Text style={[styles.label, { color: colors.textMuted }]}>Email</Text>
              <TextInput
                style={[styles.input, { color: colors.textMuted, backgroundColor: colors.surface, borderColor: colors.border, opacity: 0.7 }]}
                value={user?.email || ""}
                editable={false}
              />
            </View>

            <Text style={[styles.memberSince, { color: colors.textFaint }]}>Member since {memberSince}</Text>
          </View>

          <PrimaryButton 
            title="Save Changes" 
            onPress={handleSave} 
            disabled={!name.trim()}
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
    marginBottom: 24,
    textAlign: "center",
  },
  form: {
    gap: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  memberSince: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
});
