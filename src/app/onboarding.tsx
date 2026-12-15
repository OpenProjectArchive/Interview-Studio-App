import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Btn, Chips, Muted } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { t, type Key } from "@/core/i18n";
import { matchesProfile } from "@/core/srs";
import { tapDone } from "@/core/haptics";
import type { Field, Region, Track } from "@/core/types";

const FIELDS: { value: Field; key: Key }[] = [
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

/** 한 번만 묻는다. 기본값으로 밀어 넣으면 남의 분야 질문을 푸는 것부터 시작하게 된다. */
export default function Onboarding() {
  const bank = useBank();
  const { store, setStore } = useStore();
  const c = usePalette();
  const inset = useSafeAreaInsets();
  const router = useRouter();
  const lang = store.lang;

  const setProfile = (patch: Partial<typeof store.profile>) =>
    setStore((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  const toggleField = (f: Field) => {
    const on = store.profile.fields.includes(f);
    if (on && store.profile.fields.length === 1) return;
    setProfile({
      fields: on ? store.profile.fields.filter((x) => x !== f) : [...store.profile.fields, f],
    });
  };

  const count = useMemo(
    () => bank.questions.filter((q) => matchesProfile(q, store.profile)).length,
    [bank, store.profile],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: inset.top + S.xxl,
          paddingHorizontal: S.page,
          paddingBottom: S.xl,
          gap: S.xxl,
        }}
      >
        <View style={{ gap: S.sm }}>
          <Text
            style={{
              fontSize: 26,
              lineHeight: 34,
              fontFamily: FONT.semi,
              color: c.ink,
              letterSpacing: -0.5,
            }}
          >
            {t("onboardTitle", lang)}
          </Text>
          <Text style={{ fontSize: F.body, lineHeight: 24, color: c.ink2, fontFamily: FONT.regular }}>
            {t("onboardBody", lang)}
          </Text>
        </View>

        <View style={{ gap: S.sm }}>
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("trackLabel", lang)}
          </Text>
          <Chips<Track>
            value={store.profile.track}
            onPick={(v) => setProfile({ track: v })}
            options={[
              { value: "phd", label: t("trackPhd", lang) },
              { value: "job", label: t("trackJob", lang) },
            ]}
          />
        </View>

        <View style={{ gap: S.sm }}>
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("regionLabel", lang)}
          </Text>
          <Chips<Region>
            value={store.profile.region}
            onPick={(v) => setProfile({ region: v })}
            options={[
              { value: "us", label: t("regionUs", lang) },
              { value: "kr", label: t("regionKr", lang) },
            ]}
          />
        </View>

        <View style={{ gap: S.sm }}>
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("fieldLabel", lang)}
          </Text>
          <Muted>{t("onboardFields", lang)}</Muted>
          <Chips<Field>
            value={store.profile.fields}
            onPick={toggleField}
            options={FIELDS.map((f) => ({ value: f.value, label: t(f.key, lang) }))}
          />
        </View>
      </ScrollView>

      <View
        style={{
          paddingHorizontal: S.page,
          paddingTop: S.md,
          paddingBottom: Math.max(S.md, inset.bottom),
          gap: S.sm,
          backgroundColor: c.paper,
        }}
      >
        <Muted>
          {t("onboardCount", lang)} {count}
        </Muted>
        <Btn
          label={t("onboardGo", lang)}
          kind="primary"
          style={{ height: 52 }}
          onPress={() => {
            tapDone();
            setStore((prev) => ({ ...prev, onboarded: true }));
            router.replace("/");
          }}
        />
      </View>
    </View>
  );
}
