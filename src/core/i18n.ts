import type { Bilingual, Lang } from "./types";

export const pick = (b: Bilingual, lang: Lang): string => b[lang];

/** 앱에만 있는 문구. 질문 해설은 questions.json 쪽에 들어 있다. */
const DICT = {
  appName: { ko: "Interview Studio", en: "Interview Studio" },

  tabToday: { ko: "오늘", en: "Today" },
  tabBank: { ko: "질문", en: "Bank" },
  tabProgress: { ko: "기록", en: "Progress" },
  tabSettings: { ko: "설정", en: "Settings" },

  // 오늘의 훈련
  todayHeading: { ko: "오늘 할 것", en: "Today's set" },
  todayDone: { ko: "오늘 분량을 끝냈습니다", en: "Today's set is done" },
  todayDoneBody: {
    ko: "복습 예정 카드를 모두 비웠습니다. 더 하고 싶으면 아래에서 계속 뽑을 수 있습니다.",
    en: "Nothing is due right now. You can keep pulling questions below if you want more.",
  },
  todayMore: { ko: "추가로 더 뽑기", en: "Pull more questions" },
  todayEmpty: {
    ko: "선택한 조건에 맞는 질문이 없습니다. 설정에서 분야나 트랙을 넓혀 보세요.",
    en: "No questions match this setup. Widen the track or fields in Settings.",
  },

  asksTitle: { ko: "면접관이 보는 것", en: "What they are checking" },
  frameTitle: { ko: "답변 뼈대", en: "How to frame it" },
  trapTitle: { ko: "주의해야 할 점", en: "Where people fall down" },
  probesTitle: { ko: "이어질 꼬리질문", en: "Likely follow-ups" },
  showHints: { ko: "힌트 보기", en: "Show the notes" },
  hideHints: { ko: "힌트 접기", en: "Hide the notes" },
  hintsLocked: {
    ko: "먼저 소리 내어 답해 보고 펼치세요. 미리 읽으면 훈련이 되지 않습니다.",
    en: "Answer out loud first, then open this. Reading it first turns practice into reading.",
  },
  speak: { ko: "질문 읽어 주기", en: "Read it aloud" },
  speakStop: { ko: "멈추기", en: "Stop" },
  otherLang: { ko: "영어로 보기", en: "한국어로 보기" },
  star: { ko: "모아두기", en: "Save" },
  starred: { ko: "모아둠", en: "Saved" },

  notesLabel: { ko: "답변 메모", en: "Your answer" },
  notesPlaceholder: {
    ko: "소리 내어 답한 뒤, 핵심 뼈대만 적어 두세요. 다음 복습 때 이 메모가 먼저 보입니다.",
    en: "Answer out loud first, then write down the skeleton. You will see this note at the next review.",
  },
  lastNote: { ko: "지난 메모", en: "Last time" },

  gradePrompt: { ko: "방금 답변은 어땠나요?", en: "How did that answer go?" },
  gradeAgain: { ko: "다시", en: "Again" },
  gradeHard: { ko: "어려움", en: "Hard" },
  gradeGood: { ko: "괜찮음", en: "Good" },
  gradeEasy: { ko: "쉬움", en: "Easy" },
  gradeAgainHint: { ko: "막혔습니다", en: "Stalled" },
  gradeHardHint: { ko: "겨우 했습니다", en: "Barely got it out" },
  gradeGoodHint: { ko: "무리 없이 말했습니다", en: "Said it cleanly" },
  gradeEasyHint: { ko: "완전히 익었습니다", en: "Fully owned" },
  againWhen: { ko: "오늘 다시", en: "today" },
  dayUnit: { ko: "일", en: "d" },

  diff1: { ko: "거의 반드시 나옴", en: "Near-certain" },
  diff2: { ko: "자주 나옴", en: "Common" },
  diff3: { ko: "깊게 파고들 때", en: "When they dig" },

  // 질문 은행
  bankTitle: { ko: "질문 은행", en: "Question bank" },
  bankCount: { ko: "문항", en: "questions" },
  searchPlaceholder: { ko: "질문 검색", en: "Search questions" },
  filterAll: { ko: "전체", en: "All" },
  filterFresh: { ko: "아직 안 본 것", en: "Not seen" },
  filterDue: { ko: "복습 예정", en: "Due" },
  filterStar: { ko: "모아둔 것", en: "Saved" },
  bankEmpty: { ko: "조건에 맞는 질문이 없습니다.", en: "Nothing matches." },
  drillThis: { ko: "이 질문부터 훈련", en: "Drill this one" },
  // 질문 은행 목록
  bankFresh: { ko: "안 봄", en: "New" },
  bankDueNow: { ko: "오늘", en: "Due" },
  bankIn: { ko: "일 뒤", en: "d" },
  bankReps: { ko: "회", en: "×" },
  bankDetail: { ko: "질문", en: "Question" },
  bankAll: { ko: "전부", en: "all" },
  bankJump: { ko: "맨 위로", en: "Top" },


  // 기록
  progressTitle: { ko: "기록", en: "Progress" },
  statStreak: { ko: "연속", en: "Streak" },
  statDays: { ko: "훈련한 날", en: "Days trained" },
  statAnswered: { ko: "답한 횟수", en: "Answers" },
  statMastery: { ko: "숙련도", en: "Mastery" },
  byCategory: { ko: "유형별 숙련도", en: "Mastery by type" },
  weakest: { ko: "가장 약한 질문", en: "Weakest questions" },
  recent: { ko: "최근 기록", en: "Recent" },
  noLogs: { ko: "아직 기록이 없습니다. 오늘 탭에서 한 문항만 해 보세요.", en: "Nothing yet. Try one question in Today." },
  dayCount: { ko: "일", en: "d" },

  // 설정
  settingsTitle: { ko: "설정", en: "Settings" },
  trackLabel: { ko: "트랙", en: "Track" },
  trackPhd: { ko: "박사과정", en: "PhD" },
  trackJob: { ko: "취업", en: "Industry" },
  regionLabel: { ko: "면접 시장", en: "Market" },
  regionUs: { ko: "미국·해외", en: "US / global" },
  regionKr: { ko: "국내", en: "Korea" },
  fieldLabel: { ko: "분야", en: "Fields" },
  fieldMl: { ko: "ML · AI", en: "ML / AI" },
  fieldNeuro: { ko: "신경과학 · 생체신호", en: "Neuro / biosignals" },
  fieldCs: { ko: "CS 일반", en: "CS general" },
  fieldDs: { ko: "데이터 사이언스", en: "Data science" },
  fieldStats: { ko: "통계 · 바이오통계", en: "Statistics" },
  fieldMedai: { ko: "의료 AI · 임상", en: "Clinical AI" },
  fieldRobo: { ko: "로보틱스 · 제어", en: "Robotics" },
  fieldHci: { ko: "HCI · 사용자 연구", en: "HCI" },
  fieldHw: { ko: "하드웨어 · 임베디드", en: "Hardware" },
  goalLabel: { ko: "하루 분량", en: "Daily goal" },
  langLabel: { ko: "언어", en: "Language" },
  themeLabel: { ko: "화면", en: "Appearance" },
  themeAuto: { ko: "시스템", en: "System" },
  themeLight: { ko: "밝게", en: "Light" },
  themeDark: { ko: "어둡게", en: "Dark" },

  remindLabel: { ko: "복습 알림", en: "Daily reminder" },
  remindBody: {
    ko: "정한 시각에 오늘 복습할 개수를 알려 드립니다. 간격 반복은 돌아오게 만드는 것이 전부입니다.",
    en: "A nudge at the hour you choose, with how many are due. Spaced repetition only works if you come back.",
  },
  remindDenied: {
    ko: "알림 권한이 꺼져 있습니다. 기기 설정에서 켜 주세요.",
    en: "Notifications are turned off. Enable them in your device settings.",
  },
  remindTitle: { ko: "오늘 복습할 질문이 있습니다", en: "You have questions due" },
  remindAt: { ko: "알림 시각", en: "Time" },

  bankSync: { ko: "질문 은행", en: "Question bank" },
  bankSyncBody: {
    ko: "질문은 웹 버전과 같은 파일을 씁니다. 앱을 열 때 새 질문이 있으면 받아 둡니다.",
    en: "Questions come from the same file as the web version, refreshed when you open the app.",
  },
  bankUpdate: { ko: "지금 확인", en: "Check now" },
  bankUpdating: { ko: "확인 중", en: "Checking" },
  bankUpToDate: { ko: "최신입니다", en: "Up to date" },
  bankUpdated: { ko: "질문을 새로 받았습니다", en: "Questions updated" },
  bankOffline: { ko: "받지 못했습니다. 기기에 있는 것으로 계속합니다.", en: "Could not fetch. Continuing with what is on the device." },
  bankBundled: { ko: "기기에 들어 있는 질문", en: "Bundled with the app" },

  dataTitle: { ko: "데이터", en: "Data" },
  dataBody: {
    ko: "답변 메모와 복습 일정은 이 기기에만 저장되고 어디로도 전송되지 않습니다.",
    en: "Your notes and review schedule stay on this device and are sent nowhere.",
  },
  reset: { ko: "기록 지우기", en: "Erase progress" },
  resetConfirm: { ko: "복습 일정과 메모를 전부 지웁니다. 되돌릴 수 없습니다.", en: "This erases every note and review date. It cannot be undone." },
  cancel: { ko: "취소", en: "Cancel" },
  about: { ko: "정보", en: "About" },
  // 홈
  tabHome: { ko: "홈", en: "Home" },
  homeDue: { ko: "복습할 질문", en: "Due for review" },
  homeNew: { ko: "아직 안 본 질문", en: "Not seen yet" },
  homeStart: { ko: "훈련 시작", en: "Start training" },
  homeResume: { ko: "이어서 하기", en: "Keep going" },
  homeClear: { ko: "오늘 분량을 끝냈습니다", en: "Today's set is done" },
  homeClearBody: {
    ko: "복습 예정이 없습니다. 더 하고 싶으면 새 질문을 뽑을 수 있습니다.",
    en: "Nothing is due. You can still pull new questions.",
  },
  homePull: { ko: "새 질문 뽑기", en: "Pull new questions" },
  homeStreakOn: { ko: "연속 훈련", en: "Current streak" },
  homeStreakOff: {
    ko: "오늘 한 문항만 해도 연속이 이어집니다.",
    en: "One question today keeps the streak alive.",
  },
  homePeek: { ko: "다음에 나올 질문", en: "Up next" },
  homeWeak: { ko: "약한 유형", en: "Weakest types" },
  homeSaved: { ko: "모아둔 질문", en: "Saved questions" },
  homeSavedNone: { ko: "아직 모아둔 질문이 없습니다.", en: "Nothing saved yet." },
  homeOf: { ko: "문항 중", en: "of" },

  // 훈련 화면에서 쓰는 조작
  skip: { ko: "건너뛰기", en: "Skip" },
  undo: { ko: "되돌리기", en: "Undo" },
  undone: { ko: "채점을 되돌렸습니다", en: "Grade undone" },
  close: { ko: "닫기", en: "Close" },
  hintsTitle: { ko: "답변 준비", en: "Notes for this answer" },
  sessionLeft: { ko: "남음", en: "left" },

  // 첫 실행
  onboardTitle: { ko: "무엇을 준비하시나요?", en: "What are you preparing for?" },
  onboardBody: {
    ko: "두 가지만 고르면 302문항에서 지금 필요한 것만 추려 드립니다. 나중에 설정에서 바꿀 수 있습니다.",
    en: "Two choices narrow 302 questions down to the ones that matter now. You can change them later in Settings.",
  },
  onboardFields: { ko: "분야는 여러 개 고를 수 있습니다", en: "Pick as many fields as apply" },
  onboardGo: { ko: "시작하기", en: "Start" },
  onboardCount: { ko: "지금 설정으로 쓸 수 있는 질문", en: "Questions in this setup" },

  webVersion: { ko: "웹 버전 열기", en: "Open the web version" },
} as const;

export type Key = keyof typeof DICT;

export const t = (key: Key, lang: Lang): string => DICT[key][lang];
