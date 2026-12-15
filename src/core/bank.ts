import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext } from "react";
import bundled from "@/assets/questions.json";
import type { Category, Question } from "./types";

/**
 * 질문은 웹 버전이 배포하는 파일 하나를 양쪽이 같이 쓴다.
 * 앱에는 같은 파일을 번들로도 넣어 두어서, 네트워크가 없어도 바로 훈련할 수 있다.
 */
export const BANK_URL = "https://openprojectarchive.github.io/Interview-Studio-Web/questions.json";

const CACHE_KEY = "interview-studio.bank.v1";

export interface Bank {
  schema: number;
  generatedAt: string;
  count: number;
  categories: Category[];
  questions: Question[];
  /** 이 은행이 어디서 왔는지. 설정 화면에 그대로 보여 준다. */
  source: "bundled" | "cache" | "network";
}

const asBank = (raw: unknown, source: Bank["source"]): Bank | null => {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Partial<Bank>;
  if (b.schema !== 1) return null;
  if (!Array.isArray(b.questions) || b.questions.length === 0) return null;
  if (!Array.isArray(b.categories) || b.categories.length === 0) return null;
  return {
    schema: 1,
    generatedAt: typeof b.generatedAt === "string" ? b.generatedAt : "",
    count: b.questions.length,
    categories: b.categories,
    questions: b.questions,
    source,
  };
};

export const BUNDLED: Bank = asBank(bundled, "bundled") ?? {
  schema: 1,
  generatedAt: "",
  count: 0,
  categories: [],
  questions: [],
  source: "bundled",
};

/** 앱을 열 때 쓰는 은행. 캐시가 번들보다 새로우면 캐시를 쓴다. */
export async function loadBank(): Promise<Bank> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = asBank(JSON.parse(raw), "cache");
      if (cached && cached.generatedAt >= BUNDLED.generatedAt) return cached;
    }
  } catch {
    // 캐시가 깨졌으면 조용히 번들로 간다.
  }
  return BUNDLED;
}

/** 은행의 내용만 한 줄로 만든다. 날짜가 같아도 문장 하나가 바뀌면 달라진다. */
const contentOf = (b: Pick<Bank, "categories" | "questions">): string =>
  JSON.stringify([b.categories, b.questions]);

export type FetchResult =
  | { status: "updated"; bank: Bank }
  | { status: "current" }
  | { status: "failed" };

/** 새 질문이 있는지 확인한다. 실패해도 훈련은 그대로 돌아가야 하므로 던지지 않는다. */
export async function fetchBank(current: Bank, timeoutMs = 8000): Promise<FetchResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(BANK_URL, { signal: ctl.signal });
    if (!res.ok) return { status: "failed" };
    const next = asBank(await res.json(), "network");
    if (!next) return { status: "failed" };
    // 날짜와 개수로 견주면 개수가 그대로인 수정은 영영 못 받는다. 내용을 그대로 비교한다.
    if (contentOf(next) === contentOf(current)) return { status: "current" };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next));
    return { status: "updated", bank: next };
  } catch {
    return { status: "failed" };
  } finally {
    clearTimeout(timer);
  }
}

export const BankCtx = createContext<Bank>(BUNDLED);

export const useBank = (): Bank => useContext(BankCtx);

/** 새로 받은 은행을 앱을 다시 켜지 않고도 적용하기 위한 통로. */
export const SetBankCtx = createContext<(bank: Bank) => void>(() => {});

export const useSetBank = (): ((bank: Bank) => void) => useContext(SetBankCtx);

export function categoryName(bank: Bank, id: string): Category | undefined {
  return bank.categories.find((c) => c.id === id);
}
