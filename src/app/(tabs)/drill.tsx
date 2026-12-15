import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Hints } from "@/components/hints";
import { Sheet } from "@/components/sheet";
import { Btn, Muted, Tag } from "@/components/ui";
import { useBank } from "@/core/bank";
import { useStore } from "@/core/store";
import { pick, t, type Key } from "@/core/i18n";
import { useSpeech } from "@/core/speak";
import { tapDone, tapLight, tapSelect } from "@/core/haptics";
import { buildQueue, freshCard, previewInterval, todaySession } from "@/core/srs";
import type { CardState, Grade, Lang, Question } from "@/core/types";

const GRADES: { g: Grade; label: Key }[] = [
  { g: "again", label: "gradeAgain" },
  { g: "hard", label: "gradeHard" },
  { g: "good", label: "gradeGood" },
  { g: "easy", label: "gradeEasy" },
];

const DIFF = { 1: "diff1", 2: "diff2", 3: "diff3" } as const;

interface Step {
  qid: string;
  before: CardState | undefined;
}

export default function Drill() {
  const bank = useBank();
  const { store, grade, toggleStar, revert } = useStore();
  const c = usePalette();
  const inset = useSafeAreaInsets();
  const lang = store.lang;
  const { speaking, say, stop } = useSpeech();
  // 질문 은행에서 "이 질문부터 훈련"으로 들어오면 그 질문을 맨 앞에 끼운다.
  const { qid } = useLocalSearchParams<{ qid?: string }>();

  const [extra, setExtra] = useState(0);
  const [history, setHistory] = useState<Step[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [sheet, setSheet] = useState(false);
  const [notes, setNotes] = useState("");
  const started = useRef(Date.now());

  const queue = useMemo(() => buildQueue(bank.questions, store), [bank, store]);
  const goal = store.profile.dailyGoal + extra;
  const session = useMemo(() => {
    const base = todaySession(queue, goal);
    if (!qid) return base;
    const pinned = queue.all.find((q) => q.id === qid);
    if (!pinned) return base;
    return [pinned, ...base.filter((q) => q.id !== pinned.id)];
  }, [queue, goal, qid]);

  const graded = useMemo(() => new Set(history.map((h) => h.qid)), [history]);
  const q: Question | undefined = session.find(
    (item) => !graded.has(item.id) && !skipped.includes(item.id),
  );

  // 질문이 바뀌면 메모와 힌트를 닫고 시간을 다시 잰다.
  useEffect(() => {
    setNotes("");
    setSheet(false);
    started.current = Date.now();
    stop();
  }, [q?.id, stop]);

  const lastNote = useMemo(() => {
    if (!q) return "";
    for (let i = store.logs.length - 1; i >= 0; i -= 1) {
      const log = store.logs[i];
      if (log.qid === q.id && log.notes.trim()) return log.notes;
    }
    return "";
  }, [q, store.logs]);

  const onGrade = useCallback(
    (g: Grade) => {
      if (!q) return;
      tapLight();
      setHistory((prev) => [...prev, { qid: q.id, before: store.cards[q.id] }]);
      grade(q.id, g, notes, Math.round((Date.now() - started.current) / 1000));
    },
    [q, store.cards, grade, notes],
  );

  const onUndo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    tapSelect();
    revert(last.qid, last.before);
    setHistory((prev) => prev.slice(0, -1));
  }, [history, revert]);

  const doneCount = history.length;
  const total = session.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const header = (
    <View style={{ paddingTop: inset.top + S.sm, paddingHorizontal: S.page, gap: S.sm }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Muted>
          {doneCount} / {total}
        </Muted>
        {history.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onUndo}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
              {t("undo", lang)}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ height: 3, borderRadius: R.pill, backgroundColor: c.surface2 }}>
        <View
          style={{ width: `${pct}%`, height: 3, borderRadius: R.pill, backgroundColor: c.accent }}
        />
      </View>
    </View>
  );

  if (queue.all.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        {header}
        <View style={{ padding: S.page }}>
          <Text style={{ fontSize: F.body, lineHeight: 24, color: c.ink2, fontFamily: FONT.regular }}>
            {t("todayEmpty", lang)}
          </Text>
        </View>
      </View>
    );
  }

  if (!q) {
    return (
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        {header}
        <View style={{ padding: S.page, gap: S.md }}>
          <Text style={{ fontSize: F.title, fontFamily: FONT.semi, color: c.ink }}>
            {t("todayDone", lang)}
          </Text>
          <Text style={{ fontSize: F.body, lineHeight: 24, color: c.ink2, fontFamily: FONT.regular }}>
            {t("todayDoneBody", lang)}
          </Text>
          <Btn
            label={t("todayMore", lang)}
            kind="line"
            style={{ alignSelf: "flex-start", marginTop: S.xs }}
            onPress={() => {
              tapDone();
              setSkipped([]);
              setExtra((n) => n + 3);
            }}
          />
        </View>
      </View>
    );
  }

  const cat = bank.categories.find((x) => x.id === q.cat);
  const other: Lang = lang === "ko" ? "en" : "ko";
  const isStarred = store.starred.includes(q.id);
  const card = store.cards[q.id] ?? freshCard(q.id);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.paper }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {header}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: S.page, paddingBottom: S.xl, gap: S.lg }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {cat ? <Tag>{pick(cat.name, lang)}</Tag> : null}
          <Tag strong={q.diff === 1}>{t(DIFF[q.diff], lang)}</Tag>
        </View>

        <Text
          style={{
            fontSize: F.question,
            lineHeight: 34,
            fontFamily: FONT.semi,
            color: c.ink,
            letterSpacing: -0.4,
          }}
        >
          {pick(q.q, lang)}
        </Text>

        <Text style={{ fontSize: F.body, lineHeight: 22, color: c.ink3, fontFamily: FONT.regular }}>
          {pick(q.q, other)}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: S.lg, paddingTop: 2 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => (speaking ? stop() : say(pick(q.q, lang), lang))}
            hitSlop={10}
          >
            <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
              {speaking ? t("speakStop", lang) : t("speak", lang)}
            </Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => toggleStar(q.id)} hitSlop={10}>
            <Text
              style={{
                fontSize: F.micro,
                fontFamily: FONT.medium,
                color: isStarred ? c.ink : c.ink3,
              }}
            >
              {isStarred ? t("starred", lang) : t("star", lang)}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              tapSelect();
              setSkipped((prev) => [...prev, q.id]);
            }}
            hitSlop={10}
          >
            <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink3 }}>
              {t("skip", lang)}
            </Text>
          </Pressable>
        </View>

        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder={t("notesPlaceholder", lang)}
          placeholderTextColor={c.ink3}
          multiline
          textAlignVertical="top"
          style={{
            minHeight: 96,
            borderWidth: 1,
            borderColor: c.rule,
            borderRadius: R.md,
            padding: S.md,
            fontSize: F.body,
            lineHeight: 23,
            color: c.ink,
            backgroundColor: c.surface,
            fontFamily: FONT.regular,
          }}
        />

        {lastNote ? (
          <View style={{ gap: 3 }}>
            <Muted>{t("lastNote", lang)}</Muted>
            <Text style={{ fontSize: F.micro, lineHeight: 21, color: c.ink2, fontFamily: FONT.regular }}>
              {lastNote}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* 채점은 늘 엄지가 닿는 자리에 있어야 한다. 스크롤해서 찾게 두면 훈련이 끊긴다. */}
      <View
        style={{
          paddingHorizontal: S.page,
          paddingTop: S.md,
          paddingBottom: Math.max(S.md, inset.bottom),
          borderTopWidth: StyleSheet.hairlineWidth * 2,
          borderTopColor: c.rule,
          backgroundColor: c.paper,
          gap: S.sm,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            tapSelect();
            setSheet(true);
          }}
          style={({ pressed }) => ({
            height: 40,
            borderRadius: R.md,
            borderWidth: 1,
            borderColor: c.rule2,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ fontSize: F.body, fontFamily: FONT.medium, color: c.ink }}>
            {t("showHints", lang)}
          </Text>
        </Pressable>

        <View style={{ flexDirection: "row", gap: 6 }}>
          {GRADES.map(({ g, label }) => {
            const days = previewInterval(card, g);
            const when = g === "again" ? t("againWhen", lang) : `${days}${t("dayUnit", lang)}`;
            const primary = g === "good";
            return (
              <Pressable
                key={g}
                accessibilityRole="button"
                onPress={() => onGrade(g)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 54,
                  borderRadius: R.md,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  backgroundColor: primary ? c.accent : "transparent",
                  borderWidth: primary ? 0 : 1,
                  borderColor: c.rule2,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: FONT.semi,
                    color: primary ? c.onAccent : c.ink,
                  }}
                >
                  {t(label, lang)}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: FONT.regular,
                    color: primary ? c.onAccent : c.ink3,
                    opacity: primary ? 0.7 : 1,
                  }}
                >
                  {when}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Sheet
        open={sheet}
        title={t("hintsTitle", lang)}
        closeLabel={t("close", lang)}
        onClose={() => setSheet(false)}
      >
        <Hints q={q} lang={lang} />
      </Sheet>
    </KeyboardAvoidingView>
  );
}
