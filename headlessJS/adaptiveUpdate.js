import { AppRegistry, NativeModules } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { NotificationPermissionModule } = NativeModules;

const notificationId = 10001;
const ALARM_LOGS_KEY = "daydream_logs";
const STORAGE_KEY = "reminder_settings";

const DailyBackgroundUpdateTask = async (taskData) => {
  console.log("--- DailyBackgroundUpdateTask started ---");
  console.log("Task Data (from native):", taskData);

  try {
    const storedLogs = await AsyncStorage.getItem(ALARM_LOGS_KEY);
    const alarmLogs = storedLogs ? JSON.parse(storedLogs) : [];
    console.log("Collected alarm logs:", alarmLogs.length);

    const daydreamMarked = alarmLogs.filter(
      (log) => log.action === "com.reveriefacade.DAYDREAMING"
    );

    const storedData = await AsyncStorage.getItem(STORAGE_KEY);

    const {
      reminderStatus,
      frequency,
      notificationMsg,
      silentStart,
      silentEnd,
    } = storedData
      ? JSON.parse(storedData)
      : {
          reminderStatus: false,
          frequency: 5,
          notificationMsg: "Do not Daydream. Make your reality beautiful!",
          silentStart: "22.0",
          silentEnd: "7.0",
        };

    let currentInterval = frequency;
    currentInterval = currentInterval
      ? parseInt(currentInterval, 10)
      : 30 * 60 * 1000; // Default to .5 hour if not set

    // 2. math

    const BASE_INTERVAL = currentInterval;
    const MIN_INTERVAL = 5; // Minimum possible alarm interval in minutes
    const MAX_INTERVAL = 180; // Maximum possible alarm interval in minutes
    const EMA_ALPHA = 0.2; // Smoothing factor (between 0 and 1)

    const currentRatio =
      alarmLogs > 0 ? alarmLogs.length / daydreamMarked.length : 0;

    // Load previous EMA value (default to current ratio if no history)
    let previousEMA = await AsyncStorage.getItem("EMA_DAYDREAM_RATIO");
    previousEMA = previousEMA ? parseFloat(previousEMA) : currentRatio;

    // Update EMA using: EMA_today = alpha * current + (1 - alpha) * previous
    const updatedEMA = EMA_ALPHA * currentRatio + (1 - EMA_ALPHA) * previousEMA;
    await AsyncStorage.setItem("EMA_DAYDREAM_RATIO", updatedEMA.toString());

    //   Now update interval using EMA:
    // - If updatedEMA is high (i.e. more daydreaming), interval should reduce (more frequent)
    // - If updatedEMA is low, interval increases

    const decayFactor = 0.7; // Tune how strongly EMA influences interval

    // Use inverse relation: more EMA ⇒ smaller interval
    const adjustedInterval = BASE_INTERVAL * (1 - decayFactor * updatedEMA);

    // Clamp the value
    const clampedInterval = Math.max(
      MIN_INTERVAL,
      Math.min(MAX_INTERVAL, adjustedInterval)
    );

    // Convert to milliseconds
    let newIntervalMillis = clampedInterval * 60 * 1000;

    // ✅ Use alarmIntervalMillis to schedule next alarm

    newIntervalMillis = Math.round(newIntervalMillis); // Ensure it's a whole number
    newIntervalMillis =
      newIntervalMillis / 1000 / 60 > 5 ? newIntervalMillis / 1000 / 60 : 5;
    console.log(`Calculated new interval: ${newIntervalMillis} minutes.`);

    // 3. Update the intervalMillis in AsyncStorage
    const newSetting = { reminderStatus, frequency: newIntervalMillis };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSetting));
    console.log("Updated intervalMillis in AsyncStorage.");

    // 4. Cancel already scheduled alarms
    const NOTIFICATION_ID_TO_UPDATE = notificationId; // Make sure this matches your main repeating notification's ID
    await NotificationPermissionModule.cancelNotification(
      NOTIFICATION_ID_TO_UPDATE
    );
    console.log(
      `Cancelled existing notification with ID: ${NOTIFICATION_ID_TO_UPDATE}`
    );

    // 5. Reschedule the alarms with the updated intervalMillis
    await NotificationPermissionModule.scheduleNotification({
      id: NOTIFICATION_ID_TO_UPDATE,
      title: "Timely Reminder",
      message: notificationMsg,
      silentStartHour: parseFloat(silentStart),
      silentEndHour: parseFloat(silentEnd),
      intervalMillis: newIntervalMillis,
    });
    console.log("Rescheduled notification with new interval.");

    // 🔴 NEW STEP: Remove the logs after calculation
    await AsyncStorage.removeItem(ALARM_LOGS_KEY);
    console.log(
      "Cleared alarm logs from AsyncStorage for next day's calculation."
    );
  } catch (error) {
    console.error("Error in DailyBackgroundUpdateTask:", error);
  }

  console.log("--- DailyBackgroundUpdateTask finished ---");
  return Promise.resolve(); // IMPORTANT: Signal task completion
};

AppRegistry.registerHeadlessTask(
  "DailyBackgroundUpdateTask",
  () => DailyBackgroundUpdateTask
);
