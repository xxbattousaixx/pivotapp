import { Redirect } from "expo-router";
import { usePivot } from "../context/PivotContext";
import { View, ActivityIndicator } from "react-native";

export default function Index() {
  const { user, isLoading } = usePivot();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#040810" }}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/splash" />;
  }

  return <Redirect href="/(tabs)" />;
}
