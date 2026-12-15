import { useEffect, useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Btn, Card, Muted, Rule, Tag } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { pick, t } from "@/core/i18n";
import { buildQueue, mastery, matchesProfile, streakOf } from "@/core/srs";

const DIFF = { 1: "diff1", 2: "diff2", 3: "diff3" } as const;

/** 홈은 "지금 뭘 해야 하나"에만 답한다. 설명은 웹 쪽 랜딩이 한다. */
export default function Home() {
  const bank = useBank();
  const { store } = useStore();
  const c = usePalette();
  const inset = useSafeAreaInsets();
  const router = useRouter();
  const lang = store.lang;

  // 첫 실행에서는 트랙과 분야를 한 번 묻는다. 기본값으로 밀어 넣으면 남의 질문을 푼다.
  useEffect(() => {
    if (!store.onboarded) router.replace("/onboarding");
  }, [store.onboarded, router]);

  const queue = useMemo(() => buildQueue(bank.questions, store), [bank, store]);
  const streak = streakOf(store.days);
  const started = store.logs.length > 0;

  const weak = useMemo(() => {
    const mine = bank.questions.filter((q) => matchesProfile(q, store.profile));
    return bank.categories
      .map((cat) => {
        const ids = mine.filter((q) => q.cat === cat.id).map((q) => q.id);
        return { cat, n: ids.length, pct: mastery(ids, store) };
      })
      .filter((row) => row.n > 0)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 3);
  }, [bank, store]);

  const peek = queue.due[0] ?? queue.fresh[0];
  const nothingDue = queue.due.length === 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.paper }}
      contentContainerStyle={{
        paddingTop: inset.top + S.lg,
        paddingHorizontal: S.page,
        paddingBottom: S.xxxl,
        gap: S.xxl,
      }}
    >
      <View
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
      >
        <Text style={{ fontSize: F.title, fontFamily: FONT.semi, color: c.ink, letterSpacing: -0.3 }}>
          {t("appName", lang)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("settingsTitle", lang)}
          onPress={() => router.push("/settings")}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("settingsTitle", lang)}
          </Text>
        </Pressable>
      </View>

      {/* 오늘 할 일. 숫자 두 개와 버튼 하나면 충분하다. */}
      <View style={{ gap: S.lg }}>
        <View style={{ flexDirection: "row", gap: S.lg }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                fontSize: 44,
                lineHeight: 50,
                fontFamily: FONT.semi,
                color: c.ink,
                letterSpacing: -1.4,
                fontVariant: ["tabular-nums"],
              }}
            >
              {queue.due.length}
            </Text>
            <Muted>{t("homeDue", lang)}</Muted>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                fontSize: 44,
                lineHeight: 50,
                fontFamily: FONT.semi,
                color: c.ink3,
                letterSpacing: -1.4,
                fontVariant: ["tabular-nums"],
              }}
            >
              {queue.fresh.length}
            </Text>
            <Muted>{t("homeNew", lang)}</Muted>
          </View>
        </View>

        <Btn
          label={nothingDue && started ? t("homePull", lang) : started ? t("homeResume", lang) : t("homeStart", lang)}
          kind="primary"
          onPress={() => router.push("/drill")}
          style={{ height: 52 }}
        />

        {nothingDue && started ? <Muted>{t("homeClearBody", lang)}</Muted> : null}
      </View>

      <Rule />

      <View style={{ flexDirection: "row", alignItems: "baseline", gap: S.sm }}>
        <Text
          style={{
            fontSize: F.lead,
            fontFamily: FONT.semi,
            color: c.ink,
            fontVariant: ["tabular-nums"],
          }}
        >
          {streak}
          {t("dayCount", lang)}
        </Text>
        <Muted>{streak > 0 ? t("homeStreakOn", lang) : t("homeStreakOff", lang)}</Muted>
      </View>

      {/* 다음에 나올 질문을 미리 보여 주면 "열었다가 그냥 닫는" 일이 줄어든다. */}
      {peek ? (
        <View style={{ gap: S.sm }}>
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("homePeek", lang)}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/drill")}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Card tone="surface" style={{ gap: S.sm }}>
              <Text style={{ fontSize: F.lead, lineHeight: 25, color: c.ink, fontFamily: FONT.medium }}>
                {pick(peek.q, lang)}
              </Text>
              <View style={{ flexDirection: "row", gap: 6 }}>
                <Tag>{pick(bank.categories.find((x) => x.id === peek.cat)?.name ?? peek.q, lang)}</Tag>
                <Tag strong={peek.diff === 1}>{t(DIFF[peek.diff], lang)}</Tag>
              </View>
            </Card>
          </Pressable>
        </View>
      ) : null}

      {started && weak.length > 0 ? (
        <View style={{ gap: S.sm }}>
          <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
            {t("homeWeak", lang)}
          </Text>
          <View style={{ gap: 7 }}>
            {weak.map((row) => (
              <View
                key={row.cat.id}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: c.rule,
                  borderRadius: R.md,
                  paddingHorizontal: S.md,
                  paddingVertical: 11,
                }}
              >
                <Text style={{ fontSize: F.body, color: c.ink, fontFamily: FONT.regular }}>
                  {pick(row.cat.name, lang)}
                </Text>
                <Text
                  style={{
                    fontSize: F.micro,
                    color: c.ink3,
                    fontFamily: FONT.regular,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {row.pct}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <Muted>
        {bank.count} {t("homeOf", lang)} {queue.all.length} {t("bankCount", lang)}
      </Muted>
    </ScrollView>
  );
}
