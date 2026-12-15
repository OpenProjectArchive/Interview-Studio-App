import * as Speech from "expo-speech";
import { useCallback, useEffect, useState } from "react";
import type { Lang } from "./types";

/**
 * 질문을 소리로 듣는 쪽이 글로 읽는 것보다 실제 면접에 가깝다.
 * 기기 음성이라 네트워크도, 키도, 요금도 없다. 웹 버전보다 이 점만은 앱이 낫다.
 */
const VOICE: Record<Lang, string> = { ko: "ko-KR", en: "en-US" };

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      void Speech.stop();
    };
  }, []);

  const stop = useCallback(() => {
    void Speech.stop();
    setSpeaking(false);
  }, []);

  const say = useCallback(
    (text: string, lang: Lang) => {
      void Speech.stop();
      setSpeaking(true);
      Speech.speak(text, {
        language: VOICE[lang],
        // 면접관은 또박또박 읽어 주지 않는다. 기본보다 살짝 느리게 둔다.
        rate: 0.95,
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    },
    [],
  );

  return { speaking, say, stop };
}
