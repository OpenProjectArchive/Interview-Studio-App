import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { F, FONT, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Hints } from "@/components/hints";
import { Sheet } from "@/components/sheet";
import { Btn, Muted, Tag } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { pick, t } from "@/core/i18n";
import { useSpeech } from "@/core/speak";
import { tapSelect } from "@/core/haptics";
import type { Lang, Question } from "@/core/types";

const DIFF = { 1: "diff1", 2: "diff2", 3: "diff3" } as const;

/**
 * 목록에서 질문 하나를 열어 보는 패널.
 * 목록 안에서 펼치면 아래 행들이 밀려나 방금 보던 자리를 잃는다.
 */
export function QuestionSheet({ q, onClose }: { q: Question | null; onClose: () => void }) {
  const bank = useBank();
  const { store, toggleStar } = useStore();
  const c = usePalette();
  const router = useRouter();
  const lang = store.lang;
  const { speaking, say, stop } = useSpeech();

  const cat = q ? bank.categories.find((x) => x.id === q.cat) : undefined;
  const other: Lang = lang === "ko" ? "en" : "ko";
  const card = q ? store.cards[q.id] : undefined;
  const starred = q ? store.starred.includes(q.id) : false;

  return (
    <Sheet
      open={q !== null}
      title={cat ? pick(cat.name, lang) : t("bankDetail", lang)}
      closeLabel={t("close", lang)}
      onClose={() => {
        stop();
        onClose();
      }}
    >
      {q ? (
        <View style={{ gap: S.lg, paddingTop: S.xs }}>
          <Text
            style={{
              fontSize: 21,
              lineHeight: 30,
              fontFamily: FONT.semi,
              color: c.ink,
              letterSpacing: -0.3,
            }}
          >
            {pick(q.q, lang)}
          </Text>

          <Text style={{ fontSize: F.body, lineHeight: 22, color: c.ink3, fontFamily: FONT.regular }}>
            {pick(q.q, other)}
          </Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            <Tag strong={q.diff === 1}>{t(DIFF[q.diff], lang)}</Tag>
            {card && card.reps > 0 ? (
              <Muted>
                {card.reps}
                {t("bankReps", lang)} · {card.interval}
                {t("bankIn", lang)}
              </Muted>
            ) : (
              <Muted>{t("bankFresh", lang)}</Muted>
            )}
          </View>

          <View style={{ flexDirection: "row", gap: S.lg }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => (speaking ? stop() : say(pick(q.q, lang), lang))}
              hitSlop={10}
            >
              <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
                {speaking ? t("speakStop", lang) : t("speak", lang)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                tapSelect();
                toggleStar(q.id);
              }}
              hitSlop={10}
            >
              <Text
                style={{
                  fontSize: F.micro,
                  fontFamily: FONT.medium,
                  color: starred ? c.ink : c.ink3,
                }}
              >
                {starred ? t("starred", lang) : t("star", lang)}
              </Text>
            </Pressable>
          </View>

          <Hints q={q} lang={lang} />

          <Btn
            label={t("drillThis", lang)}
            kind="primary"
            style={{ height: 48 }}
            onPress={() => {
              stop();
              onClose();
              router.push(`/drill?qid=${q.id}`);
            }}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
