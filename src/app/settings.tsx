import { useState } from "react";
import { Alert, Linking, Pressable, Switch, Text, View } from "react-native";
import { useCanGoBack, useRouter } from "expo-router";
import { F, FONT, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Screen } from "@/components/screen";
import { Btn, Chips, Muted, Rule } from "@/components/ui";
import { fetchBank, useBank, useSetBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { t, type Key } from "@/core/i18n";
import { cancelReminder, scheduleReminder } from "@/core/notify";
import type { Field, Lang, Region, Theme, Track } from "@/core/types";

const FIELD_KEYS: { value: Field; key: Key }[] = [
  { value: "ml", key: "fieldMl" },
  { value: "neuro", key: "fieldNeuro" },
  { value: "cs", key: "fieldCs" },
  { value: "ds", key: "fieldDs" },
  { value: "stats", key: "fieldStats" },
  { value: "medai", key: "fieldMedai" },
  { value: "robo", key: "fieldRobo" },
  { value: "hci", key: "fieldHci" },
  { value: "hw", key: "fieldHw" },
];

const HOURS = [7, 9, 12, 18, 20, 21, 22];

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  const c = usePalette();
  return (
    <View style={{ gap: S.sm }}>
      <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>{label}</Text>
      {children}
    </View>
  );
}

export default function Settings() {
  const bank = useBank();
  const setBank = useSetBank();
  const { store, setStore, reset } = useStore();
  const router = useRouter();
  // 설정을 주소로 바로 열면 뒤로 갈 곳이 없다. 그때는 홈으로 되돌린다.
  const canGoBack = useCanGoBack();
  const c = usePalette();
  const lang = store.lang;
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  const setProfile = (patch: Partial<typeof store.profile>) =>
    setStore((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  /** 분야는 여러 개를 고를 수 있지만, 전부 끄면 질문이 하나도 남지 않으므로 마지막 하나는 지키게 둔다. */
  const toggleField = (f: Field) => {
    const on = store.profile.fields.includes(f);
    if (on && store.profile.fields.length === 1) return;
    setProfile({
      fields: on
        ? store.profile.fields.filter((x) => x !== f)
        : [...store.profile.fields, f],
    });
  };

  const setReminder = async (on: boolean, hour: number) => {
    if (!on) {
      await cancelReminder();
      setStore((prev) => ({ ...prev, reminder: { on: false, hour } }));
      return;
    }
    const ok = await scheduleReminder(hour, lang);
    if (!ok) {
      Alert.alert(t("remindLabel", lang), t("remindDenied", lang));
      setStore((prev) => ({ ...prev, reminder: { on: false, hour } }));
      return;
    }
    setStore((prev) => ({ ...prev, reminder: { on: true, hour } }));
  };

  const checkBank = async () => {
    setSyncing(true);
    setSyncMsg("");
    const res = await fetchBank(bank);
    // 받아만 두고 다음 실행까지 기다리게 하지 않는다.
    if (res.status === "updated") setBank(res.bank);
    setSyncing(false);
    setSyncMsg(
      res.status === "updated"
        ? t("bankUpdated", lang)
        : res.status === "current"
          ? t("bankUpToDate", lang)
          : t("bankOffline", lang),
    );
  };

  const confirmReset = () => {
    Alert.alert(t("reset", lang), t("resetConfirm", lang), [
      { text: t("cancel", lang), style: "cancel" },
      { text: t("reset", lang), style: "destructive", onPress: reset },
    ]);
  };

  return (
    <Screen
      title={t("settingsTitle", lang)}
      action={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("close", lang)}
          onPress={() => (canGoBack ? router.back() : router.replace("/"))}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("close", lang)}
          </Text>
        </Pressable>
      }
    >
      <View style={{ gap: S.xxl }}>
        <Group label={t("trackLabel", lang)}>
          <Chips<Track>
            value={store.profile.track}
            onPick={(v) => setProfile({ track: v })}
            options={[
              { value: "phd", label: t("trackPhd", lang) },
              { value: "job", label: t("trackJob", lang) },
            ]}
          />
        </Group>

        <Group label={t("regionLabel", lang)}>
          <Chips<Region>
            value={store.profile.region}
            onPick={(v) => setProfile({ region: v })}
            options={[
              { value: "us", label: t("regionUs", lang) },
              { value: "kr", label: t("regionKr", lang) },
            ]}
          />
        </Group>

        <Group label={t("fieldLabel", lang)}>
          <Chips<Field>
            value={store.profile.fields}
            onPick={toggleField}
            options={FIELD_KEYS.map((f) => ({ value: f.value, label: t(f.key, lang) }))}
          />
        </Group>

        <Group label={t("goalLabel", lang)}>
          <Chips<string>
            value={String(store.profile.dailyGoal)}
            onPick={(v) => setProfile({ dailyGoal: Number(v) })}
            options={[3, 6, 9, 12].map((n) => ({ value: String(n), label: String(n) }))}
          />
        </Group>

        <Rule />

        <Group label={t("remindLabel", lang)}>
          <View
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
          >
            <Text style={{ fontFamily: FONT.regular, fontSize: F.body, color: c.ink, flex: 1, paddingRight: S.md }}>
              {t("remindBody", lang)}
            </Text>
            <Switch
              value={store.reminder.on}
              onValueChange={(v) => void setReminder(v, store.reminder.hour)}
              trackColor={{ true: c.accent, false: c.rule2 }}
              thumbColor={c.paper}
            />
          </View>
          {store.reminder.on ? (
            <View style={{ gap: 6, marginTop: 2 }}>
              <Muted>{t("remindAt", lang)}</Muted>
              <Chips<string>
                value={String(store.reminder.hour)}
                onPick={(v) => void setReminder(true, Number(v))}
                options={HOURS.map((h) => ({ value: String(h), label: `${h}:00` }))}
              />
            </View>
          ) : null}
        </Group>

        <Rule />

        <Group label={t("langLabel", lang)}>
          <Chips<Lang>
            value={store.lang}
            onPick={(v) => setStore((prev) => ({ ...prev, lang: v }))}
            options={[
              { value: "ko", label: "한국어" },
              { value: "en", label: "English" },
            ]}
          />
        </Group>

        <Group label={t("themeLabel", lang)}>
          <Chips<Theme>
            value={store.theme}
            onPick={(v) => setStore((prev) => ({ ...prev, theme: v }))}
            options={[
              { value: "auto", label: t("themeAuto", lang) },
              { value: "light", label: t("themeLight", lang) },
              { value: "dark", label: t("themeDark", lang) },
            ]}
          />
        </Group>

        <Rule />

        <Group label={t("bankSync", lang)}>
          <Text style={{ fontFamily: FONT.regular, fontSize: F.body, lineHeight: 23, color: c.ink2 }}>
            {t("bankSyncBody", lang)}
          </Text>
          <Muted>
            {bank.count} {t("bankCount", lang)}
            {bank.generatedAt ? ` · ${bank.generatedAt}` : ""}
            {bank.source === "bundled" ? ` · ${t("bankBundled", lang)}` : ""}
          </Muted>
          <Btn
            label={syncing ? t("bankUpdating", lang) : t("bankUpdate", lang)}
            kind="line"
            disabled={syncing}
            onPress={() => void checkBank()}
            style={{ alignSelf: "flex-start", marginTop: 2 }}
          />
          {syncMsg ? <Muted>{syncMsg}</Muted> : null}
        </Group>

        <Group label={t("dataTitle", lang)}>
          <Text style={{ fontFamily: FONT.regular, fontSize: F.body, lineHeight: 23, color: c.ink2 }}>
            {t("dataBody", lang)}
          </Text>
          <Btn
            label={t("reset", lang)}
            kind="warn"
            onPress={confirmReset}
            style={{ alignSelf: "flex-start", marginTop: 2 }}
          />
        </Group>

        <Group label={t("about", lang)}>
          <Btn
            label={t("webVersion", lang)}
            kind="ghost"
            onPress={() => {
              void Linking.openURL("https://openprojectarchive.github.io/Interview-Studio-Web/");
            }}
            style={{ alignSelf: "flex-start" }}
          />
        </Group>
      </View>
    </Screen>
  );
}
