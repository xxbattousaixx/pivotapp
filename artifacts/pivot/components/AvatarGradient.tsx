import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";

export function AvatarGradient({ letter, size = 64 }: { letter: string; size?: number }) {
  const colors = useColors();
  
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }]}>
      <LinearGradient
        colors={[colors.teal, colors.violet]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.2)" }]} />
    </View>
  );
}