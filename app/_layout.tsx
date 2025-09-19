import { Stack } from "expo-router";

// const isLoggedIn = false;
const isLoggedIn = true;

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Protected guard={!isLoggedIn}>
      <Stack.Screen name="index" options={{ headerShown: false }}  />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      </Stack.Protected>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="private/(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  )
}
