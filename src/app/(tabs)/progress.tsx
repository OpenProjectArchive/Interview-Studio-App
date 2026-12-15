import { useMemo } from "react";
import { Text, View } from "react-native";
import { F, FONT, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Screen } from "@/components/screen";
import { Figure, Meter, Muted, Rule } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { pick, t } from "@/core/i18n";
import { dayKey, mastery, matchesProfile, streakOf, weakness } from "@/core/srs";

export default function Progress() {
  const bank = useBank();
  const { store } = useStore();
  const c = usePalette();
  const lang = store.lang;

  const mine = useMemo(
    () => bank.questions.filter((q) => matchesProfile(q, store.profile)),
    [bank, store.profile],
  );

  const byCat = useMemo(() => {
    return bank.categories
      .map((cat) => {
        const ids = mine.filter((q) => q.cat === cat.id).map((q) => q.id);
        return { cat, n: ids.length, pct: mastery(ids, store) };
      })
      .filter((row) => row.n > 0)
      .sort((a, b) => a.pct - b.pct);
  }, [bank.categories, mine, store]);

  const weakest = useMemo(() => {
    return mine
      .map((q) => ({ q, w: weakness(store.cards[q.id]) }))
      .filter((row) => row.w > 0)
      .sort((a, b) => b.w - a.w)
      .slice(0, 5);
  }, [mine, store.cards]);

  const recent = useMemo(() => store.logs.slice(-6).reverse(), [store.logs]);

  const overall = mastery(
    mine.map((q) => q.id),
    store,
  );
  const streak = streakOf(store.days);

  return (
    <Screen title={t("progressTitle", lang)} aside={dayKey(Date.now())}>
      <View style={{ gap: S.xxl }}>
        <View style={{ flexDirection: "row", gap: S.md }}>
          <Figure label={t("statStreak", lang)} value={`${streak}${t("dayCount", lang)}`} />
          <Figure label={t("statDays", lang)} value={`${store.days.length}`} />
        </View>
        <View style={{ flexDirection: "row", gap: S.md }}>
          <Figure label={t("statAnswered", lang)} value={`${store.logs.length}`} />
          <Figure label={t("statMastery", lang)} value={`${overall}`} />
        </View>

        {store.logs.length === 0 ? (
          <Muted>{t("noLogs", lang)}</Muted>
        ) : (
          <>
            <Rule />
            <View style={{ gap: S.md }}>
              <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
                {t("byCategory", lang)}
              </Text>
              <View style={{ gap: 9 }}>
                {byCat.map((row) => (
                  <Meter key={row.cat.id} name={pick(row.cat.name, lang)} pct={row.pct} />
                ))}
              </View>
            </View>

            {weakest.length > 0 ? (
              <View style={{ gap: S.sm }}>
                <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
                  {t("weakest", lang)}
                </Text>
                {weakest.map(({ q }) => (
                  <Text
                    key={q.id}
                    style={{ fontFamily: FONT.regular, fontSize: F.body, lineHeight: 23, color: c.ink }}
                    numberOfLines={2}
                  >
                    {pick(q.q, lang)}
                  </Text>
                ))}
              </View>
            ) : null}

            <View style={{ gap: S.sm }}>
              <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
                {t("recent", lang)}
              </Text>
              {recent.map((log) => {
                const q = bank.questions.find((x) => x.id === log.qid);
                return (
                  <View key={log.id} style={{ gap: 2 }}>
                    <Text
                      style={{ fontFamily: FONT.regular, fontSize: F.body, lineHeight: 22, color: c.ink }}
                      numberOfLines={1}
                    >
                      {q ? pick(q.q, lang) : log.qid}
                    </Text>
                    <Muted>
                      {dayKey(log.ts)} · {t(
                        log.grade === "again"
                          ? "gradeAgain"
                          : log.grade === "hard"
                            ? "gradeHard"
                            : log.grade === "good"
                              ? "gradeGood"
                              : "gradeEasy",
                        lang,
                      )}
                    </Muted>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
