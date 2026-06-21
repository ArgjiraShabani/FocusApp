import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const setupNotifications = async () => {
  const permission = await Notifications.requestPermissionsAsync();

  if (permission.status !== "granted") {
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("tasks", {
      name: "Task reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  return true;
};

export const scheduleTaskDeadlineNotification = async (
  title: string,
  dueDate: Date
) => {
  const hasPermission = await setupNotifications();

  if (!hasPermission) {
    return null;
  }

  const notificationDate = new Date(dueDate);
  notificationDate.setHours(9, 0, 0, 0);
  //const notificationDate = new Date(Date.now() + 60 * 1000);

  if (notificationDate <= new Date()) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Task due today",
      body: title,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: notificationDate,
      channelId: "tasks",
    },
  });
};

export const saveTaskNotificationId = async (
  taskId: string,
  notificationId: string
) => {
  await AsyncStorage.setItem(`task-notification-${taskId}`, notificationId);
};

export const cancelTaskNotification = async (taskId: string) => {
  const notificationId = await AsyncStorage.getItem(`task-notification-${taskId}`);

  if (notificationId) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    await AsyncStorage.removeItem(`task-notification-${taskId}`);
  }
};
export const scheduleFocusCompleteNotification = async (
  durationMinutes: number
) => {
  const hasPermission = await setupNotifications();

  if (!hasPermission) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Focus session complete",
      body: `Great job. You completed ${durationMinutes} minutes of focus.`,
      sound: true,
    },
    trigger: {
      seconds: durationMinutes * 60,
      channelId: "tasks",
    },
  });
};