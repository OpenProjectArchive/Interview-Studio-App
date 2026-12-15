import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { F, FONT, R, S, type Palette } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";

/** 13px 보조 글씨. 자간을 벌리거나 대문자로 바꾸지 않는다. */
export function Micro({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = usePalette();
  return (
    <Text style={[{ fontSize: F.micro, lineHeight: 20, color: c.ink2, fontFamily: FONT.medium }, style]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = usePalette();
  return (
    <Text style={[{ fontFamily: FONT.regular, fontSize: F.micro, lineHeight: 20, color: c.ink3 }, style]}>{children}</Text>
  );
}

export function Body({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = usePalette();
  return (
    <Text style={[{ fontFamily: FONT.regular, fontSize: F.body, lineHeight: 24, color: c.ink }, style]}>{children}</Text>
  );
}

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = usePalette();
  return (
    <Text
      style={[
        { fontSize: F.title, lineHeight: 28, color: c.ink, fontFamily: FONT.semi, letterSpacing: -0.3 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
  tone = "paper",
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "paper" | "surface";
}) {
  const c = usePalette();
  return (
    <View
      style={[
        {
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderColor: c.rule,
          borderRadius: R.lg,
          backgroundColor: tone === "paper" ? c.paper : c.surface,
          padding: S.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** 알약 꼬리표. 반복해서 쓰이므로 검은 덩어리 대신 테두리로만 강조한다. */
export function Tag({
  children,
  strong = false,
  style,
}: {
  children: React.ReactNode;
  strong?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = usePalette();
  return (
    <View
      style={[
        {
          paddingHorizontal: 10,
          paddingVertical: 3,
          borderRadius: R.pill,
          backgroundColor: strong ? "transparent" : c.surface2,
          borderWidth: strong ? 1 : 0,
          borderColor: c.ink,
          alignSelf: "flex-start",
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: 12.5,
          lineHeight: 18,
          fontFamily: strong ? FONT.semi : FONT.medium,
          color: strong ? c.ink : c.ink2,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

type BtnKind = "primary" | "line" | "ghost" | "warn";

export function Btn({
  label,
  kind = "line",
  onPress,
  disabled,
  style,
  ...rest
}: {
  label: string;
  kind?: BtnKind;
  style?: StyleProp<ViewStyle>;
} & Omit<PressableProps, "style" | "children">) {
  const c = usePalette();
  const bg: Record<BtnKind, string> = {
    primary: c.accent,
    line: "transparent",
    ghost: "transparent",
    warn: "transparent",
  };
  const fg: Record<BtnKind, string> = {
    primary: c.onAccent,
    line: c.ink,
    ghost: c.ink2,
    warn: c.ink,
  };
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 44,
          paddingHorizontal: 18,
          borderRadius: R.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: bg[kind],
          borderWidth: kind === "primary" ? 0 : 1,
          borderStyle: kind === "warn" ? "dashed" : "solid",
          borderColor: kind === "ghost" ? "transparent" : c.rule2,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
        style,
      ]}
      {...rest}
    >
      <Text style={{ fontSize: F.body, fontFamily: FONT.semi, color: fg[kind] }}>{label}</Text>
    </Pressable>
  );
}

/** 가로로 늘어놓는 선택지. 설정 화면의 트랙·시장·분야에 쓴다. */
export function Chips<T extends string>({
  options,
  value,
  onPick,
}: {
  options: { value: T; label: string }[];
  value: T | T[];
  onPick: (v: T) => void;
}) {
  const c = usePalette();
  const on = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
      {options.map((o) => {
        const active = on(o.value);
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onPick(o.value)}
            style={({ pressed }) => ({
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: R.pill,
              backgroundColor: active ? c.accent : c.surface2,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 13.5,
                fontFamily: FONT.medium,
                color: active ? c.onAccent : c.ink2,
              }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Rule({ style }: { style?: StyleProp<ViewStyle> }) {
  const c = usePalette();
  return <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: c.rule }, style]} />;
}

export function Figure({ label, value }: { label: string; value: string }) {
  const c = usePalette();
  return (
    <View style={{ gap: 2, flex: 1 }}>
      <Text
        style={{
          fontSize: F.figure,
          lineHeight: 36,
          fontFamily: FONT.semi,
          color: c.ink,
          letterSpacing: -0.6,
          fontVariant: ["tabular-nums"],
        }}
      >
        {value}
      </Text>
      <Text style={{ fontFamily: FONT.regular, fontSize: F.micro, color: c.ink3 }}>{label}</Text>
    </View>
  );
}

/** 0~100 막대. 색을 쓰지 않고 채움으로만 보여 준다. */
export function Meter({ name, pct }: { name: string; pct: number }) {
  const c = usePalette();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: S.md }}>
      <Text style={{ width: 112, fontFamily: FONT.regular, fontSize: F.micro, color: c.ink2 }} numberOfLines={1}>
        {name}
      </Text>
      <View style={{ flex: 1, height: 6, borderRadius: R.pill, backgroundColor: c.surface2 }}>
        <View
          style={{
            width: `${Math.max(2, Math.min(100, pct))}%`,
            height: 6,
            borderRadius: R.pill,
            backgroundColor: c.accent,
          }}
        />
      </View>
      <Text
        style={{
          width: 34,
          textAlign: "right",
          fontFamily: FONT.regular, fontSize: F.micro,
          color: c.ink3,
          fontVariant: ["tabular-nums"],
        }}
      >
        {pct}
      </Text>
    </View>
  );
}

export function paletteShadow(c: Palette) {
  return {
    shadowColor: c.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  } as const;
}
