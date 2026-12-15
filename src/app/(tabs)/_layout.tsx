import { useEffect, useMemo } from "react";
import { Tabs } from "expo-router/js-tabs";
import { TabBar } from "@/components/tab-bar";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { t } from "@/core/i18n";
import { buildQueue } from "@/core/srs";
import { setBadge } from "@/core/notify";
import { Colors } from "@/constants/theme";
import { useThemeName } from "@/hooks/use-theme";

export default function TabLayout() {
  const bank = useBank();
  const { store } = useStore();
  const c = Colors[useThemeName()];
  const lang = store.lang;

  const dueCount = useMemo(() => buildQueue(bank.questions, store).due.length, [bank, store]);

  // 아이콘 배지는 "오늘 할 것이 남았다"는 사실만 전한다.
  useEffect(() => {
    void setBadge(dueCount);
  }, [dueCount]);

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.paper } }}
    >
      <Tabs.Screen name="index" options={{ title: t("tabHome", lang) }} />
      <Tabs.Screen
        name="drill"
        options={{
          title: t("tabToday", lang),
          tabBarBadge: dueCount > 0 ? dueCount : undefined,
        }}
      />
      <Tabs.Screen name="bank" options={{ title: t("tabBank", lang) }} />
      <Tabs.Screen name="progress" options={{ title: t("tabProgress", lang) }} />
    </Tabs>
  );
}
