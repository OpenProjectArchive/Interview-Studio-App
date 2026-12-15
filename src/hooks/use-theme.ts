import { useColorScheme } from "react-native";
import { Colors, type Palette, type ThemeName } from "@/constants/theme";
import { useStore } from "@/core/store";

/** 보는 사람이 고른 테마가 먼저고, 그게 "시스템"일 때만 기기 설정을 따른다. */
export function useThemeName(): ThemeName {
  const system = useColorScheme();
  const { store } = useStore();
  if (store.theme === "light") return "light";
  if (store.theme === "dark") return "dark";
  return system === "dark" ? "dark" : "light";
}

export function usePalette(): Palette {
  return Colors[useThemeName()];
}
