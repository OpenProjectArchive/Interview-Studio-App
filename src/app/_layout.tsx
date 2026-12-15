import { useEffect, useState } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Stack } from "expo-router/stack";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Colors, FONT_FILES } from "@/constants/theme";
import { BankCtx, SetBankCtx, loadBank, type Bank } from "@/core/bank";
import { StoreProvider, useStore } from "@/core/store";
import { useThemeName } from "@/hooks/use-theme";

void SplashScreen.preventAutoHideAsync();

function Shell() {
  const { ready } = useStore();
  const scheme = useThemeName();
  const c = Colors[scheme];
  const [bank, setBank] = useState<Bank | null>(null);
  // 폰트가 오기 전에 글자를 그리면 기기 기본 글꼴로 한 번 깜빡인다.
  const [fontsReady] = useFonts(FONT_FILES);

  useEffect(() => {
    void loadBank().then(setBank);
  }, []);

  useEffect(() => {
    if (ready && bank && fontsReady) void SplashScreen.hideAsync();
  }, [ready, bank, fontsReady]);

  if (!ready || !bank || !fontsReady) {
    return <View style={{ flex: 1, backgroundColor: c.paper }} />;
  }

  return (
    <SetBankCtx.Provider value={setBank}>
      <BankCtx.Provider value={bank}>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: c.paper },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="settings" options={{ presentation: "modal" }} />
          <Stack.Screen
            name="onboarding"
            options={{ presentation: "modal", gestureEnabled: false }}
          />
        </Stack>
      </BankCtx.Provider>
    </SetBankCtx.Provider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
