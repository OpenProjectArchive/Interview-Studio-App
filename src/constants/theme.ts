/**
 * 웹 버전(styles.css)의 토큰을 그대로 옮긴 것.
 * 색은 흰색과 검정 두 벌뿐이고, 강조는 색이 아니라 굵기와 테두리로 한다.
 */
export interface Palette {
  paper: string;
  surface: string;
  surface2: string;
  ink: string;
  ink2: string;
  ink3: string;
  rule: string;
  rule2: string;
  accent: string;
  onAccent: string;
  shadow: string;
}

export type ThemeName = "light" | "dark";

export const Colors: Record<ThemeName, Palette> = {
  light: {
    paper: "#ffffff",
    surface: "#fafafa",
    surface2: "#f3f3f3",
    ink: "#111111",
    ink2: "#565656",
    ink3: "#8c8c8c",
    rule: "#e9e9e9",
    rule2: "#d6d6d6",
    accent: "#111111",
    onAccent: "#ffffff",
    /** 안드로이드에서만 쓰는 아주 옅은 그림자. iOS는 테두리로 충분하다. */
    shadow: "#000000",
  },
  dark: {
    paper: "#0a0a0a",
    surface: "#141414",
    surface2: "#1d1d1d",
    ink: "#fafafa",
    ink2: "#a6a6a6",
    ink3: "#767676",
    rule: "#242424",
    rule2: "#353535",
    accent: "#fafafa",
    onAccent: "#0a0a0a",
    shadow: "#000000",
  },
};

/** 모서리. 웹과 같은 값. */
export const R = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;

/** 간격. 4의 배수로만 쓴다. */
export const S = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  page: 20,
} as const;

/** 글자 크기. 작은 글씨에 자간을 벌리거나 대문자로 바꾸지 않는다. */
export const F = {
  micro: 13,
  body: 14.5,
  lead: 16,
  title: 20,
  question: 24,
  figure: 30,
} as const;

/**
 * Pretendard. 굵기마다 파일이 따로라서 fontWeight가 아니라 fontFamily로 고른다.
 * 안드로이드는 한 패밀리 안에서 굵기를 찾아 주지 않고, 못 찾으면 가짜 굵게를 그린다.
 */
export const FONT = {
  regular: "Pretendard-Regular",
  medium: "Pretendard-Medium",
  semi: "Pretendard-SemiBold",
} as const;

/** expo-font에 넘기는 목록. 이름이 위의 FONT와 어긋나면 글자가 안 보인다. */
export const FONT_FILES = {
  "Pretendard-Regular": require("@/assets/fonts/Pretendard-Regular.ttf"),
  "Pretendard-Medium": require("@/assets/fonts/Pretendard-Medium.ttf"),
  "Pretendard-SemiBold": require("@/assets/fonts/Pretendard-SemiBold.ttf"),
};
