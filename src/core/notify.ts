import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Lang } from "./types";
import { t } from "./i18n";

/**
 * 알림은 이 앱이 네이티브여야 하는 유일한 이유다.
 * 간격 반복은 사람이 돌아오지 않으면 아무 일도 하지 않는다.
 */

const CHANNEL = "daily-review";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Daily review",
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    vibrationPattern: [0, 180],
  });
}

export async function cancelReminder(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * 매일 같은 시각에 한 번. 개수는 예약 시점에 아는 수라 "복습할 질문이 있습니다"로만 적는다.
 * 숫자를 적어 두면 며칠 뒤에는 틀린 숫자가 울린다.
 */
export async function scheduleReminder(hour: number, lang: Lang): Promise<boolean> {
  const allowed = await ensurePermission();
  if (!allowed) return false;
  await ensureChannel();
  await cancelReminder();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: t("appName", lang),
      body: t("remindTitle", lang),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: Math.min(23, Math.max(0, Math.round(hour))),
      minute: 0,
      channelId: CHANNEL,
    },
  });
  return true;
}

/** 홈 화면 아이콘의 숫자. 오늘 복습할 개수를 그대로 올린다. */
export async function setBadge(count: number): Promise<void> {
  try {
    await Notifications.setBadgeCountAsync(Math.max(0, count));
  } catch {
    // 배지를 못 쓰는 기기도 있다. 훈련에는 영향이 없다.
  }
}
