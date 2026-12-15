import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { Text } from "react-native";

/** 모든 화면이 쓰는 틀. 위쪽 여백과 제목 자리를 한 곳에서 정한다. */
export function Screen({
  title,
  aside,
  action,
  children,
  scroll = true,
}: {
  title: string;
  aside?: string;
  /** 제목 오른쪽에 놓을 것. 모달 화면의 닫기 버튼 같은 것. */
  action?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const c = usePalette();
  const inset = useSafeAreaInsets();

  const head = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: S.md,
        paddingBottom: S.lg,
      }}
    >
      <Text
        style={{
          fontSize: F.title,
          fontFamily: FONT.semi,
          color: c.ink,
          letterSpacing: -0.3,
        }}
      >
        {title}
      </Text>
      {action ?? null}
      {aside ? (
        <Text style={{ fontFamily: FONT.regular, fontSize: F.micro, color: c.ink3, fontVariant: ["tabular-nums"] }}>
          {aside}
        </Text>
      ) : null}
    </View>
  );

  if (!scroll) {
    return (
      <View style={{ flex: 1, backgroundColor: c.paper, paddingTop: inset.top + S.md }}>
        <View style={{ paddingHorizontal: S.page }}>{head}</View>
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.paper }}
      contentContainerStyle={{
        paddingTop: inset.top + S.md,
        paddingHorizontal: S.page,
        paddingBottom: S.xxxl,
      }}
      keyboardShouldPersistTaps="handled"
    >
      {head}
      {children}
    </ScrollView>
  );
}
