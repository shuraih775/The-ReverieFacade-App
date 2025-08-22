import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  NativeModules,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
  Switch,
  Pressable,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import CustomModal from "./components/CustomModal";
import InfoModal from "./components/InfoComponent";
import CustomDropdown from "./components/DropDownModal";

import type { ReactNode } from "react";

const STORAGE_KEY = "reminder_settings";
const notificationId = 10001;

const hours = Array.from({ length: 24 }, (_, i) => ({
  label: String(i + 1),
  value: String(i + 1),
}));

const { NotificationPermissionModule } = NativeModules;

/**
 * Reminder Screen
 * @description Enables users to set and manage reminders. Includes "Adaptive Updating" of reminders.
 */
const ReminderScreen: React.FC = () => {
  const [hasPermission, setHasPermission] = useState(false);
  const [frequency, setFrequency] = useState("30");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState(
    "Do not Daydream. Make your reality beautiful!"
  );
  const [editing, setEditing] = useState(false);
  const [adaptiveEnabled, setAdaptiveEnbaled] = useState(true);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [customBtns, setCustomBtns] = useState<ReactNode | null>(null);
  const [silentStarthour, setSilentStartHour] = useState("22");
  const [silentEndhour, setSilentEndHour] = useState("7");

  /**
   * Native check for notification permissions.
   * Falls back to request if check fails.
   */
  const checkPermissionStatus = async () => {
    try {
      const enabled =
        await NotificationPermissionModule.checkNotificationPermission();
      setHasPermission(enabled);
      console.log("Notifications enabled (native check):", enabled);
    } catch (e) {
      await requestPermission();
      console.error("Error checking notification permission:", e);
      setModalMessage("Could not check notification permission.");
      setModalVisible(true);
    }
  };

  /**
   * Request notification permission on Android (API 33+).
   * Opens settings if denied.
   */
  const requestPermission = async () => {
    if (Platform.OS === "android") {
      if (Platform.Version >= 33) {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            console.log("POST_NOTIFICATIONS permission granted");
            setHasPermission(true);
            setModalMessage("Notification permission granted!");
          } else {
            console.log("POST_NOTIFICATIONS permission denied");
            setHasPermission(false);
            setModalMessage(
              "Notification permission was denied. Please enable it in app settings."
            );
            setCustomBtns(
              <TouchableOpacity
                className="bg-gray-700 rounded-lg ml-2 justify-center items-center "
                onPress={() => {
                  NotificationPermissionModule.requestNotificationPermission();
                }}
              >
                <Text className="text-white text-lg text-center px-2 py-1">
                  Open Settings
                </Text>
              </TouchableOpacity>
            );
          }
        } catch (err) {
          console.warn(err);
          setModalMessage("Failed to request notification permission.");
        } finally {
          setModalVisible(true);
        }
      }
    }

    checkPermissionStatus();
  };

  /**
   * Schedule or cancel recurring notifications.
   * Uses adaptive mode (background task) if enabled.
   */
  const scheduleMyNotification = async (
    minutes: string,
    notificationMessage: string,
    silentStarthour: string,
    silentEndhour: string
  ) => {
    if (!hasPermission) {
      await requestPermission();
      return;
    }
    if (adaptiveEnabled) {
      await AsyncStorage.setItem("adaptive", "true");
      NotificationPermissionModule.scheduleDailyBackgroundTask()
        .then((success: boolean) => {
          if (success) {
            console.log(
              "Initial daily background task scheduled successfully."
            );
          } else {
            console.warn("Failed to schedule initial daily background task.");
          }
        })
        .catch((error: unknown) =>
          console.error("Error scheduling daily background task:", error)
        );
    } else {
      await AsyncStorage.setItem("adaptive", "false");
      NotificationPermissionModule.cancelDailyBackgroundTask()
        .then((success: boolean) => {
          if (success) {
            console.log(" daily background task canceled successfully.");
          } else {
            console.warn("Failed to cancel  daily background task.");
          }
        })
        .catch((error: unknown) =>
          console.error("Error scheduling daily background task:", error)
        );
    }

    const intervalMillis = parseFloat(minutes) * 60 * 1000;

    if (isNaN(intervalMillis) || intervalMillis < 5 * 60 * 1000) {
      setModalMessage(
        "Please enter a valid number of minutes for the delay (5 mins and above)."
      );
      setModalVisible(true);
      return;
    }

    try {
      await NotificationPermissionModule.cancelNotification(notificationId);
      const result = await NotificationPermissionModule.scheduleNotification({
        id: notificationId,
        title: "Timely Reminder",
        message: notificationMessage,
        silentStartHour: parseFloat(silentStarthour),
        silentEndHour: parseFloat(silentEndhour),
        intervalMillis: intervalMillis,
      });
      if (result) {
        setModalMessage(
          `Your notification Timely Reminder is scheduled for ${frequency} minutes from now.`
        );
      }
      saveReminderSettings(true, parseFloat(frequency), notificationMessage);
    } catch (e) {
      console.error("Error scheduling notification:", e);
      setModalMessage("Failed to schedule notification.");
    }
    setEditing(false);
  };

  /**
   * Restore saved reminder settings from storage.
   */
  const loadReminderSettings = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const {
          reminderStatus,
          frequency,
          notificationMsg,
          silentStart,
          silentEnd,
        } = JSON.parse(storedData);
        setReminderEnabled(reminderStatus);
        setFrequency(frequency.toString());
        setNotificationMessage(notificationMsg);
        setSilentStartHour(silentStart);
        setSilentEndHour(silentEnd);
      }
    } catch (error) {
      console.error("Error loading reminder settings:", error);
    }
  };

  /**
   * Toggle reminders on/off (cancels existing tasks if off).
   */
  const toggleReminder = async () => {
    const newStatus = !reminderEnabled;
    setReminderEnabled(newStatus);

    if (!newStatus) {
      await NotificationPermissionModule.cancelNotification(notificationId);
      await NotificationPermissionModule.cancelDailyBackgroundTask();
    } else {
      setEditing(true);
    }

    await saveReminderSettings(
      newStatus,
      Number(frequency) || 0,
      notificationMessage
    );
  };

  const updateFrequency = (text: string) => {
    setFrequency(text);
  };

  /**
   * Persist reminder configuration to AsyncStorage.
   */
  const saveReminderSettings = async (
    status: boolean,
    freq: number,
    notificationMessage: string
  ) => {
    try {
      const data = {
        reminderStatus: status,
        frequency: freq,
        notificationMsg: notificationMessage,
        silentStart: silentStarthour,
        silentEnd: silentEndhour,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Error saving reminder settings:", error);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      await loadReminderSettings();
    };
    initialize();

    checkPermissionStatus();
  }, []);

  return (
    <KeyboardAwareScrollView
      className=" bg-black "
      contentContainerStyle={{ padding: 10, paddingBottom: 80, flexGrow: 1 }}
    >
      <Pressable
        style={{ alignSelf: "flex-end" }}
        className="mb-5"
        onPress={() => setInfoModalVisible(true)}
      >
        <Ionicons name="information-circle-outline" size={18} color="#aaa" />
      </Pressable>

      <View className="flex-row items-center justify-between bg-[#3B3B3B] p-4 rounded-lg mb-4">
        <Text className="text-white text-lg">Enable Reminder</Text>

        <Switch value={reminderEnabled} onValueChange={toggleReminder} />
      </View>

      {reminderEnabled && (
        <Animated.View
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(500)}
          className="bg-[#2D2D2D] p-4 rounded-lg"
        >
          {editing ? (
            <>
              <View className="flex-row items-center justify-between bg-[#3B3B3B] p-4 rounded-lg mb-4">
                <Text className="text-white text-lg">
                  Enable Adaptive Reminder
                </Text>
                <Switch
                  value={adaptiveEnabled}
                  onValueChange={() => setAdaptiveEnbaled(!adaptiveEnabled)}
                />
              </View>
              <Text className="text-white mt-2 mb-1 text-md">
                Set Frequency of reminders (in mins)
              </Text>

              <TextInput
                className="bg-[#1f1f1f] text-white p-3 rounded-lg mb-4"
                placeholder="Enter frequency in minutes"
                keyboardType="numeric"
                value={frequency}
                onChangeText={updateFrequency}
                placeholderTextColor="#888"
              />

              <Text className="text-white mt-2 mb-1 text-md">
                Set Message that you want to be reminded in your notification
              </Text>

              <TextInput
                className="bg-[#1f1f1f] text-white p-3 rounded-lg mb-4"
                placeholder="Notification Message"
                value={notificationMessage}
                onChangeText={setNotificationMessage}
                placeholderTextColor="#888"
              />

              <Text className="text-white mt-2 mb-1 text-md">
                Set the Time Range in which you don&apos;t want the reminders to
                ring (24 hour format).
              </Text>

              <View className="my-2">
                <CustomDropdown
                  data={hours}
                  selectedValue={silentStarthour}
                  onValueChange={setSilentStartHour}
                  placeholder="Set the start silent hour..."
                />
              </View>

              <View className="my-2">
                <CustomDropdown
                  data={hours}
                  selectedValue={silentEndhour}
                  onValueChange={setSilentEndHour}
                  placeholder="Set the last/end silent hour..."
                />
              </View>
              <TouchableOpacity
                className="bg-[#1F1F1F] p-5 rounded-lg mt-3  border border-[#ccc]"
                onPress={async () => {
                  await scheduleMyNotification(
                    frequency,
                    notificationMessage,
                    silentStarthour,
                    silentEndhour
                  );
                }}
              >
                <Text className="text-center text-gray-100">Set Reminder</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              className="bg-[#1F1F1F] p-5 rounded-lg mt-2"
              onPress={() => setEditing(true)}
            >
              <Text className="text-gray-100 text-center">
                Edit Notification Setting
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      )}
      <InfoModal
        visible={infoModalVisible}
        title="About Reminders"
        description={
          <>
            <Text className="text-gray-800 text-base mb-3">
              Reminders are gentle nudges sent at intervals to help you stay
              aware of your daydreaming habits.
            </Text>

            <Image
              source={require("../assets/images/notification.png")}
              className="w-full h-48 rounded-lg mb-3"
              resizeMode="contain"
            />

            <Text className="text-gray-800 text-base">
              Each notification has two buttons:{" "}
              <Text className="font-semibold">DAYDREAMING.</Text> and{" "}
              <Text className="font-semibold">NOT DAYDREAMING</Text>. {"\n"}
              Tapping either helps you log your current state. Your response
              data helps update the reminder frequency daily.
            </Text>
          </>
        }
        onClose={() => setInfoModalVisible(false)}
      />

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => {
          setModalVisible(false);
          setCustomBtns(null);
        }}
        container={customBtns}
      />
    </KeyboardAwareScrollView>
  );
};

export default ReminderScreen;
