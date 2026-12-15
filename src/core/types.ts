/**
 * 웹 버전의 src/types.ts 와 같은 모양.
 * 질문 데이터를 양쪽이 공유하므로 이 파일은 웹과 어긋나면 안 된다.
 * 앱 1차에서는 지원 현황(JobPosting)과 공고 생성 질문(custom)을 뺐다.
 */

export type Lang = "ko" | "en";
export type Theme = "auto" | "light" | "dark";
export type Track = "phd" | "job";
export type Region = "us" | "kr";

export type Field =
  | "ml"
  | "neuro"
  | "cs"
  | "robo"
  | "stats"
  | "medai"
  | "ds"
  | "hci"
  | "hw"
  | "any";

export type CategoryId =
  | "story"
  | "fit"
  | "vision"
  | "depth"
  | "critique"
  | "behavioral"
  | "craft"
  | "collab"
  | "pressure"
  | "ask";

/** 1 = 거의 반드시 나온다, 2 = 자주 나온다, 3 = 깊게 파고들 때 나온다. */
export type Difficulty = 1 | 2 | 3;

export interface Bilingual {
  ko: string;
  en: string;
}

export interface Question {
  id: string;
  track: Track[];
  region: Region[];
  field: Field[];
  cat: CategoryId;
  diff: Difficulty;
  q: Bilingual;
  asks: Bilingual;
  frame: Bilingual;
  trap?: Bilingual;
  probes?: Bilingual[];
}

export interface Category {
  id: CategoryId;
  name: Bilingual;
  blurb: Bilingual;
  tone: "research" | "people" | "craft" | "edge";
}

export interface CardState {
  qid: string;
  due: number;
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
  lastGrade: Grade | null;
  lastSeen: number | null;
}

export type Grade = "again" | "hard" | "good" | "easy";

export interface AnswerLog {
  id: string;
  qid: string;
  ts: number;
  grade: Grade;
  notes: string;
  seconds: number;
}

export interface Profile {
  track: Track;
  region: Region;
  fields: Field[];
  dailyGoal: number;
}

/** 알림은 앱에만 있는 설정이다. */
export interface Reminder {
  on: boolean;
  /** 0~23 시. 분은 0으로 고정한다. */
  hour: number;
}

export interface Store {
  version: 1;
  profile: Profile;
  cards: Record<string, CardState>;
  logs: AnswerLog[];
  starred: string[];
  days: string[];
  lang: Lang;
  theme: Theme;
  reminder: Reminder;
  /** 첫 실행에서 트랙과 분야를 한 번 물었는지. */
  onboarded: boolean;
}
