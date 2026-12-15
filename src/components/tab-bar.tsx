import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";

/**
 * 글자만 있는 탭 막대. 웹의 알약 내비게이션을 그대로 옮긴 것이고,
 * 아이콘을 넣지 않는 이유는 이 앱의 화면이 전부 글이기 때문이다.
 */
export function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const c = usePalette();

  return (
    <View
      style={{
        flexDirection: "row",
        gap: 4,
        paddingHorizontal: S.md,
        paddingTop: S.sm,
        paddingBottom: Math.max(S.sm, insets.bottom),
        backgroundColor: c.paper,
        borderTopWidth: StyleSheet.hairlineWidth * 2,
        borderTopColor: c.rule,
      }}
    >
      {state.routes.map((route, i) => {
        const options = descriptors[route.key]?.options;
        const label = options?.title ?? route.name;
        const badge = options?.tabBarBadge;
        const active = state.index === i;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => {
              if (!active) navigateToTab(route.key);
            }}
            style={({ pressed }) => ({
              flex: 1,
              height: 40,
              flexDirection: "row",
              gap: 5,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: R.md,
              backgroundColor: active ? c.surface2 : "transparent",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 13.5,
                fontFamily: active ? FONT.semi : FONT.medium,
                color: active ? c.ink : c.ink3,
              }}
            >
              {label}
            </Text>
            {badge ? (
              <Text
                style={{
                  fontSize: 11.5,
                  fontFamily: FONT.semi,
                  color: active ? c.ink2 : c.ink3,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {badge}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
