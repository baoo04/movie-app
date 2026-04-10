import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { mapFirebaseError } from '../utils/firebaseError';

/**
 * Do not static-import `expo-notifications` at module load: in Expo Go (SDK 53+)
 * that loads native code and logs ERROR before any runtime guard runs.
 */
let notificationHandlerRegistered = false;

async function loadExpoNotifications(): Promise<typeof import('expo-notifications')> {
  return import('expo-notifications');
}

async function ensureNotificationHandler(
  Notifications: typeof import('expo-notifications')
): Promise<void> {
  if (notificationHandlerRegistered) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  notificationHandlerRegistered = true;
}

function getEasProjectId(): string | undefined {
  return (
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID ??
    (Constants.expoConfig?.extra?.eas?.projectId as string | undefined)
  );
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    // Remote push tokens are not available in Expo Go from SDK 53+ (use a dev build / EAS).
    if (Constants.appOwnership === 'expo') {
      return null;
    }

    const Notifications = await loadExpoNotifications();
    await ensureNotificationHandler(Notifications);

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    if (!Device.isDevice) {
      return null;
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }

    const projectId = getEasProjectId();
    const tokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    return tokenData.data;
  } catch (e) {
    console.warn('Push registration failed', mapFirebaseError(e));
    return null;
  }
}

/** Schedule a local reminder one hour before showtime (no server required). */
export async function scheduleShowtimeReminder(
  title: string,
  body: string,
  showDate: Date
): Promise<string | null> {
  try {
    if (Constants.appOwnership === 'expo') {
      return null;
    }

    const trigger = new Date(showDate.getTime() - 60 * 60 * 1000);
    if (trigger.getTime() <= Date.now()) {
      return null;
    }

    const Notifications = await loadExpoNotifications();
    await ensureNotificationHandler(Notifications);

    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: trigger },
    });
    return id;
  } catch (e) {
    console.warn('Schedule reminder failed', mapFirebaseError(e));
    return null;
  }
}
