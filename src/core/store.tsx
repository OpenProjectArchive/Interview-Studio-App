import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AnswerLog, CardState, Field, Grade, Store } from "./types";
import { dayKey, schedule } from "./srs";

const KEY = "interview-studio.v1";

export const emptyStore = (): Store => ({
  version: 1,
  profile: { track: "phd", region: "us", fields: ["ml", "neuro", "cs"], dailyGoal: 6 },
  cards: {},
  logs: [],
  starred: [],
  days: [],
  lang: "ko",
  theme: "auto",
  reminder: { on: false, hour: 21 },
  onboarded: false,
});

const FIELDS: Field[] = ["ml", "neuro", "cs", "robo", "stats", "medai", "ds", "hci", "hw"];

/** 저장된 값은 기기에서 온 것이라도 그대로 믿지 않는다. 모양이 깨지면 기본값으로 돌린다. */
function revive(raw: string | null): Store {
  const base = emptyStore();
  if (!raw) return base;
  let parsed: Partial<Store>;
  try {
    parsed = JSON.parse(raw) as Partial<Store>;
  } catch {
    return base;
  }
  const p = (parsed.profile ?? {}) as Partial<Store["profile"]>;
  const fields = Array.isArray(p.fields)
    ? p.fields.filter((f): f is Field => FIELDS.includes(f as Field))
    : [];
  const rem = (parsed.reminder ?? {}) as Partial<Store["reminder"]>;
  return {
    version: 1,
    profile: {
      track: p.track === "job" ? "job" : "phd",
      region: p.region === "kr" ? "kr" : "us",
      fields: fields.length > 0 ? Array.from(new Set(fields)) : base.profile.fields,
      dailyGoal: Math.min(15, Math.max(3, Number(p.dailyGoal) || base.profile.dailyGoal)),
    },
    cards: typeof parsed.cards === "object" && parsed.cards ? parsed.cards : {},
    logs: Array.isArray(parsed.logs) ? parsed.logs.slice(-1200) : [],
    starred: Array.isArray(parsed.starred) ? parsed.starred.slice(0, 600) : [],
    days: Array.isArray(parsed.days) ? parsed.days.slice(-400) : [],
    lang: parsed.lang === "en" ? "en" : "ko",
    theme: parsed.theme === "light" || parsed.theme === "dark" ? parsed.theme : "auto",
    reminder: {
      on: rem.on === true,
      hour: Math.min(23, Math.max(0, Number(rem.hour) ?? 21)),
    },
    onboarded: parsed.onboarded === true,
  };
}

interface Ctx {
  store: Store;
  ready: boolean;
  setStore: (fn: (prev: Store) => Store) => void;
  /** 채점 한 번. 카드 일정, 기록, 훈련한 날을 한꺼번에 갱신한다. */
  grade: (qid: string, grade: Grade, notes: string, seconds: number) => void;
  toggleStar: (qid: string) => void;
  /** 방금 매긴 점수를 취소한다. 잘못 누른 채점은 복습 일정을 몇 주 흔든다. */
  revert: (qid: string, before: CardState | undefined) => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setRaw] = useState<Store>(emptyStore);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let live = true;
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (!live) return;
      setRaw(revive(raw));
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  /** 쓰기는 모아서 한다. 채점할 때마다 디스크를 때리면 애니메이션이 끊긴다. */
  const persist = useCallback((next: Store) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void AsyncStorage.setItem(KEY, JSON.stringify(next));
    }, 250);
  }, []);

  const setStore = useCallback(
    (fn: (prev: Store) => Store) => {
      setRaw((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const grade = useCallback(
    (qid: string, g: Grade, notes: string, seconds: number) => {
      setStore((prev) => {
        const now = Date.now();
        const card: CardState = prev.cards[qid] ?? {
          qid,
          due: 0,
          interval: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          lastGrade: null,
          lastSeen: null,
        };
        const log: AnswerLog = {
          id: `${now.toString(36)}-${qid}`,
          qid,
          ts: now,
          grade: g,
          notes: notes.slice(0, 4000),
          seconds,
        };
        const today = dayKey(now);
        return {
          ...prev,
          cards: { ...prev.cards, [qid]: schedule(card, g, now) },
          logs: [...prev.logs, log].slice(-1200),
          days: prev.days.includes(today) ? prev.days : [...prev.days, today],
        };
      });
    },
    [setStore],
  );

  const toggleStar = useCallback(
    (qid: string) => {
      setStore((prev) => ({
        ...prev,
        starred: prev.starred.includes(qid)
          ? prev.starred.filter((x) => x !== qid)
          : [...prev.starred, qid],
      }));
    },
    [setStore],
  );

  const revert = useCallback(
    (qid: string, before: CardState | undefined) => {
      setStore((prev) => {
        const cards = { ...prev.cards };
        if (before) cards[qid] = before;
        else delete cards[qid];
        // 그 질문의 마지막 기록 하나만 걷어낸다.
        const at = prev.logs.map((l) => l.qid).lastIndexOf(qid);
        const logs = at === -1 ? prev.logs : [...prev.logs.slice(0, at), ...prev.logs.slice(at + 1)];
        // 오늘 답한 것이 하나도 안 남으면 "훈련한 날"에서도 오늘을 뺀다.
        const today = dayKey(Date.now());
        const stillToday = logs.some((l) => dayKey(l.ts) === today);
        const days = stillToday ? prev.days : prev.days.filter((d) => d !== today);
        return { ...prev, cards, logs, days };
      });
    },
    [setStore],
  );

  const reset = useCallback(() => {
    setStore((prev) => ({
      ...emptyStore(),
      profile: prev.profile,
      lang: prev.lang,
      theme: prev.theme,
      reminder: prev.reminder,
      onboarded: true,
    }));
  }, [setStore]);

  const value = useMemo<Ctx>(
    () => ({ store, ready, setStore, grade, toggleStar, revert, reset }),
    [store, ready, setStore, grade, toggleStar, revert, reset],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
