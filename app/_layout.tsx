import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
      <Stack.Screen
        name="steps"
        options={{ title: "Add Steps", presentation: "modal" }}
      />
      <Stack.Screen
        name="health"
        options={{ title: "Add Health Entry", presentation: "modal" }}
      />
    </Stack>
  );
}
