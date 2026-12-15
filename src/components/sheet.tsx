import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F, FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";

/**
 * 아래에서 올라오는 패널. 긴 글을 본문 위에 얹어 보여 주고 바로 닫는다.
 * 힌트를 본문 안에서 펼치면 질문이 화면 밖으로 밀려나고, 다시 올라와야 한다.
 */
export function Sheet({
  open,
  title,
  closeLabel,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const c = usePalette();
  const inset = useSafeAreaInsets();

  return (
    <Modal
      visible={open}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)" }}
      />
      <View
        style={{
          maxHeight: "82%",
          backgroundColor: c.paper,
          borderTopLeftRadius: R.xl,
          borderTopRightRadius: R.xl,
          borderTopWidth: StyleSheet.hairlineWidth * 2,
          borderColor: c.rule,
        }}
      >
        <View style={{ alignItems: "center", paddingTop: S.sm }}>
          <View style={{ width: 36, height: 4, borderRadius: R.pill, backgroundColor: c.rule2 }} />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: S.page,
            paddingTop: S.md,
            paddingBottom: S.sm,
          }}
        >
          <Text style={{ fontSize: F.lead, fontFamily: FONT.semi, color: c.ink }}>{title}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>
              {closeLabel}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: S.page,
            paddingBottom: Math.max(S.xl, inset.bottom + S.md),
          }}
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}
