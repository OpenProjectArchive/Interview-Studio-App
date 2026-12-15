import { useMemo, useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { QuestionSheet } from "@/components/question-sheet";
import { Chips, Muted } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { pick, t } from "@/core/i18n";
import { matchesProfile } from "@/core/srs";
import type { CategoryId, Question } from "@/core/types";

type Filter = "all" | "fresh" | "due" | "star";

/** 훈련에서 질문이 나오는 순서와 같게 묶는다. 목록과 훈련이 다른 순서면 머릿속 지도가 두 개가 된다. */
const ORDER: CategoryId[] = [
  "story",
  "fit",
  "behavioral",
  "vision",
  "depth",
  "critique",
  "collab",
  "craft",
  "pressure",
  "ask",
];

export default function Bank() {
  const bank = useBank();
  const { store } = useStore();
  const c = usePalette();
  const inset = useSafeAreaInsets();
  const lang = store.lang;

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Question | null>(null);

  const rows = useMemo(() => {
    const now = Date.now();
    const needle = query.trim().toLowerCase();
    return bank.questions.filter((q) => {
      if (!matchesProfile(q, store.profile)) return false;
      const card = store.cards[q.id];
      if (filter === "fresh" && card && card.reps > 0) return false;
      if (filter === "due" && !(card && card.reps > 0 && card.due <= now)) return false;
      if (filter === "star" && !store.starred.includes(q.id)) return false;
      if (!needle) return true;
      return (
        q.q.ko.toLowerCase().includes(needle) ||
        q.q.en.toLowerCase().includes(needle) ||
        q.asks.ko.toLowerCase().includes(needle) ||
        q.asks.en.toLowerCase().includes(needle)
      );
    });
  }, [bank, store.profile, store.cards, store.starred, filter, query]);

  const sections = useMemo(() => {
    const byCat = new Map<CategoryId, Question[]>();
    for (const q of rows) {
      const list = byCat.get(q.cat);
      if (list) list.push(q);
      else byCat.set(q.cat, [q]);
    }
    return ORDER.filter((id) => byCat.has(id)).map((id) => {
      const cat = bank.categories.find((x) => x.id === id);
      return {
        key: id,
        title: cat ? pick(cat.name, lang) : id,
        data: (byCat.get(id) ?? []).sort((a, b) => a.diff - b.diff || a.id.localeCompare(b.id)),
      };
    });
  }, [rows, bank.categories, lang]);

  /** 행 오른쪽에 붙는 한 조각. 지금 이 질문이 나에게 어떤 상태인지만 말한다. */
  const stateOf = (q: Question): { text: string; strong: boolean } => {
    if (store.starred.includes(q.id)) return { text: t("starred", lang), strong: true };
    const card = store.cards[q.id];
    if (!card || card.reps === 0) return { text: t("bankFresh", lang), strong: false };
    if (card.due <= Date.now()) return { text: t("bankDueNow", lang), strong: true };
    return { text: `${card.interval}${t("bankIn", lang)}`, strong: false };
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.paper, paddingTop: inset.top + S.md }}>
      <View style={{ paddingHorizontal: S.page, gap: S.md, paddingBottom: S.md }}>
        <View
          style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}
        >
          <Text style={{ fontSize: F.title, fontFamily: FONT.semi, color: c.ink, letterSpacing: -0.3 }}>
            {t("bankTitle", lang)}
          </Text>
          <Text
            style={{
              fontSize: F.micro,
              color: c.ink3,
              fontFamily: FONT.regular,
              fontVariant: ["tabular-nums"],
            }}
          >
            {rows.length} {t("bankCount", lang)}
          </Text>
        </View>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("searchPlaceholder", lang)}
          placeholderTextColor={c.ink3}
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={{
            height: 42,
            borderWidth: 1,
            borderColor: c.rule,
            borderRadius: R.md,
            paddingHorizontal: S.md,
            fontSize: F.body,
            color: c.ink,
            backgroundColor: c.surface,
            fontFamily: FONT.regular,
          }}
        />

        <Chips<Filter>
          value={filter}
          onPick={setFilter}
          options={[
            { value: "all", label: t("filterAll", lang) },
            { value: "fresh", label: t("filterFresh", lang) },
            { value: "due", label: t("filterDue", lang) },
            { value: "star", label: t("filterStar", lang) },
          ]}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={{ paddingBottom: S.xxxl }}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={7}
        ListEmptyComponent={
          <Muted style={{ paddingHorizontal: S.page, paddingTop: S.lg }}>
            {t("bankEmpty", lang)}
          </Muted>
        }
        renderSectionHeader={({ section }) => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: S.page,
              paddingVertical: 7,
              backgroundColor: c.surface,
              borderTopWidth: StyleSheet.hairlineWidth * 2,
              borderBottomWidth: StyleSheet.hairlineWidth * 2,
              borderColor: c.rule,
            }}
          >
            <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
              {section.title}
            </Text>
            <Text
              style={{
                fontSize: F.micro,
                fontFamily: FONT.regular,
                color: c.ink3,
                fontVariant: ["tabular-nums"],
              }}
            >
              {section.data.length}
            </Text>
          </View>
        )}
        renderItem={({ item }) => {
          const state = stateOf(item);
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(item)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "flex-start",
                gap: S.md,
                paddingHorizontal: S.page,
                paddingVertical: 14,
                borderBottomWidth: StyleSheet.hairlineWidth * 2,
                borderBottomColor: c.rule,
                backgroundColor: pressed ? c.surface : c.paper,
              })}
            >
              <Text
                style={{
                  flex: 1,
                  fontSize: F.body,
                  lineHeight: 23,
                  color: c.ink,
                  fontFamily: FONT.regular,
                }}
                numberOfLines={2}
              >
                {pick(item.q, lang)}
              </Text>
              <Text
                style={{
                  fontSize: 12.5,
                  lineHeight: 23,
                  fontFamily: state.strong ? FONT.medium : FONT.regular,
                  color: state.strong ? c.ink2 : c.ink3,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {state.text}
              </Text>
            </Pressable>
          );
        }}
      />

      <QuestionSheet q={open} onClose={() => setOpen(null)} />
    </View>
  );
}
