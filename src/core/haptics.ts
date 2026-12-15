import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/**
 * 채점은 손끝에 반응이 있어야 "눌렀다"는 느낌이 난다.
 * 웹에서는 아무 일도 일어나지 않아야 하므로 플랫폼을 먼저 본다.
 */
const on = Platform.OS === "ios" || Platform.OS === "android";

export const tapLight = () => {
  if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

export const tapSelect = () => {
  if (on) void Haptics.selectionAsync();
};

export const tapDone = () => {
  if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};
