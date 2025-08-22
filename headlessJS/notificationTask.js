import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppRegistry } from "react-native";

const LOG_KEY = "@notification_action_logs";

const NotificationActionTask = async (taskData) => {
  console.log("Headless JS Task received data:", taskData);

  const { action, notificationId, timestamp, title, message } = taskData;

  const logEntry = {
    id: `${notificationId}-${action}-${timestamp}`,
    action,
    notificationId,
    title,
    message,
    timestamp: new Date(timestamp).toLocaleString(),
  };

  const adaptiveEnabled = await AsyncStorage.getItem("adaptive");
  if (adaptiveEnabled === "true") {
    try {
      const storedLogs = await AsyncStorage.getItem(LOG_KEY);
      let currentLogs = storedLogs ? JSON.parse(storedLogs) : [];
      currentLogs.unshift(logEntry); // Add to the beginning
      await AsyncStorage.setItem(LOG_KEY, JSON.stringify(currentLogs));
      console.log("Headless JS Task: Log saved successfully to AsyncStorage.");
    } catch (e) {
      console.error("Headless JS Task: Failed to save log to AsyncStorage:", e);
    }
  }

  // You can also emit an event if the app is in the foreground,
  // though the main App.js will also read from AsyncStorage on load.
  // DeviceEventEmitter.emit('NotificationActionEvent', taskData);

  return Promise.resolve();
};

AppRegistry.registerHeadlessTask(
  "NotificationActionTask",
  () => NotificationActionTask
);
