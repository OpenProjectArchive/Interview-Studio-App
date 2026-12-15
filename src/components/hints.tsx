import { StyleSheet, Text, View } from "react-native";
import { F, FONT, R, S } from "@/constants/theme";
import { usePalette } from "@/hooks/use-theme";
import { pick, t } from "@/core/i18n";
import type { Lang, Question } from "@/core/types";

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  const c = usePalette();
  return (
    <View style={{ padding: S.lg, backgroundColor: c.paper, gap: 5 }}>
      <Text style={{ fontSize: F.micro, fontFamily: FONT.medium, color: c.ink2 }}>{label}</Text>
      {children}
    </View>
  );
}

/** 웹의 네 블록 구조를 그대로 옮긴 것. 순서가 바뀌면 다른 화면처럼 읽힌다. */
export function Hints({ q, lang }: { q: Question; lang: Lang }) {
  const c = usePalette();
  const line = { fontFamily: FONT.regular, fontSize: F.body, lineHeight: 24, color: c.ink } as const;
  return (
    <View
      style={{
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderColor: c.rule,
        borderRadius: R.lg,
        overflow: "hidden",
        backgroundColor: c.rule,
        gap: StyleSheet.hairlineWidth * 2,
      }}
    >
      <Block label={t("asksTitle", lang)}>
        <Text style={line}>{pick(q.asks, lang)}</Text>
      </Block>
      <Block label={t("frameTitle", lang)}>
        <Text style={line}>{pick(q.frame, lang)}</Text>
      </Block>
      {q.trap ? (
        <Block label={t("trapTitle", lang)}>
          <Text style={line}>{pick(q.trap, lang)}</Text>
        </Block>
      ) : null}
      {q.probes && q.probes.length > 0 ? (
        <Block label={t("probesTitle", lang)}>
          <View style={{ gap: 6 }}>
            {q.probes.map((p, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                <Text style={{ color: c.ink3, fontFamily: FONT.regular, fontSize: F.body, lineHeight: 24 }}>·</Text>
                <Text style={[line, { flex: 1 }]}>{pick(p, lang)}</Text>
              </View>
            ))}
          </View>
        </Block>
      ) : null}
    </View>
  );
}
