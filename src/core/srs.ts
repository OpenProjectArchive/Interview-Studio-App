/**
 * 웹 버전 src/lib/srs.ts 와 같은 스케줄러.
 * 두 저장소가 같은 질문 JSON을 쓰므로 이 파일도 같은 결과를 내야 한다.
 */
import type { CardState, CategoryId, Grade, Question, Profile, Store } from "./types";

/** 처음 보는 질문을 꺼내는 순서. 연구 스토리와 지원 동기가 면접의 앞머리이자 가장 자주 무너지는 곳이다. */
const CATEGORY_ORDER: CategoryId[] = [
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

const catRank = (cat: CategoryId): number => {
  const i = CATEGORY_ORDER.indexOf(cat);
  return i === -1 ? CATEGORY_ORDER.length : i;
};

export const DAY = 86_400_000;

export const dayKey = (ts: number): string => {
  const d = new Date(ts);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

export const startOfToday = (now = Date.now()): number => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const freshCard = (qid: string): CardState => ({
  qid,
  due: 0,
  interval: 0,
  ease: 2.5,
  reps: 0,
  lapses: 0,
  lastGrade: null,
  lastSeen: null,
});

/**
 * SM-2를 면접 연습에 맞게 줄인 스케줄러.
 * 첫 간격을 1일이 아니라 2일로 두는 이유: 면접 답변은 하루 안에 두 번 말해 봐야 문장이 굳는다.
 */
export function schedule(card: CardState, grade: Grade, now = Date.now()): CardState {
  const next: CardState = { ...card, reps: card.reps + 1, lastGrade: grade, lastSeen: now };

  if (grade === "again") {
    next.lapses = card.lapses + 1;
    next.ease = Math.max(1.3, card.ease - 0.2);
    next.interval = 0;
    // 같은 세션 안에서 다시 돌아오게 한다.
    next.due = now + 10 * 60 * 1000;
    return next;
  }

  const bump = grade === "hard" ? -0.15 : grade === "easy" ? 0.1 : 0;
  next.ease = Math.min(2.8, Math.max(1.3, card.ease + bump));

  if (card.interval === 0) {
    next.interval = grade === "hard" ? 1 : grade === "easy" ? 4 : 2;
  } else {
    const factor = grade === "hard" ? 1.25 : next.ease;
    next.interval = Math.max(1, Math.round(card.interval * factor));
  }
  next.interval = Math.min(next.interval, 120);
  next.due = startOfToday(now) + next.interval * DAY;
  return next;
}

/** 다음 복습까지 며칠인지 미리 보여 주기 위한 계산. */
export function previewInterval(card: CardState, grade: Grade): number {
  return schedule(card, grade, Date.now()).interval;
}

/** 현재 프로필에 해당하는 질문만 남긴다. */
export function matchesProfile(q: Question, p: Profile): boolean {
  if (!q.track.includes(p.track)) return false;
  if (!q.region.includes(p.region)) return false;
  if (q.field.includes("any")) return true;
  return q.field.some((f) => p.fields.includes(f));
}

export interface Queue {
  due: Question[];
  fresh: Question[];
  all: Question[];
}

/**
 * 오늘의 큐. 복습 예정 카드를 먼저 비우고, 남는 자리에 새 질문을 넣는다.
 * 새 질문은 난이도(거의 반드시 나오는 것)부터 들어온다.
 */
export function buildQueue(questions: Question[], store: Store, now = Date.now()): Queue {
  const all = questions.filter((q) => matchesProfile(q, store.profile));
  const due: Question[] = [];
  const fresh: Question[] = [];
  for (const q of all) {
    const card = store.cards[q.id];
    if (!card || card.reps === 0) fresh.push(q);
    else if (card.due <= now) due.push(q);
  }
  due.sort((a, b) => (store.cards[a.id]?.due ?? 0) - (store.cards[b.id]?.due ?? 0));
  fresh.sort(
    (a, b) => a.diff - b.diff || catRank(a.cat) - catRank(b.cat) || a.id.localeCompare(b.id),
  );
  return { due, fresh, all };
}

export function todaySession(queue: Queue, goal: number): Question[] {
  const out = queue.due.slice(0, goal);
  for (const q of queue.fresh) {
    if (out.length >= goal) break;
    out.push(q);
  }
  return out;
}

const GRADE_SCORE: Record<Grade, number> = { again: 0, hard: 0.5, good: 0.85, easy: 1 };

/**
 * 숙련도 0~100. 최근 평가에 더 큰 가중치를 주고, 복습 간격이 길수록 가점한다.
 * 한 번도 안 본 질문은 계산에서 빼지 않고 0으로 둔다 — 안 본 것도 약한 것이다.
 */
export function mastery(qids: string[], store: Store): number {
  if (qids.length === 0) return 0;
  let total = 0;
  for (const qid of qids) {
    const card = store.cards[qid];
    if (!card || card.reps === 0) continue;
    const base = GRADE_SCORE[card.lastGrade ?? "again"];
    const retention = Math.min(1, card.interval / 21);
    total += 0.6 * base + 0.4 * retention;
  }
  return Math.round((total / qids.length) * 100);
}

export function streakOf(days: string[], now = Date.now()): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  let streak = 0;
  let cursor = startOfToday(now);
  // 오늘 아직 안 했으면 어제부터 센다.
  if (!set.has(dayKey(cursor))) cursor -= DAY;
  while (set.has(dayKey(cursor))) {
    streak += 1;
    cursor -= DAY;
  }
  return streak;
}

/** 복습이 밀려 있는 정도. 약한 질문을 고를 때 쓴다. */
export function weakness(card: CardState | undefined): number {
  if (!card || card.reps === 0) return 0;
  const gradePenalty = card.lastGrade === "again" ? 3 : card.lastGrade === "hard" ? 1.5 : 0;
  return card.lapses * 2 + gradePenalty + Math.max(0, 14 - card.interval) / 14;
}
