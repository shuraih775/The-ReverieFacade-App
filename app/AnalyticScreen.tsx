import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Pressable,
} from "react-native";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged, Unsubscribe } from "firebase/auth";
import Animated, { FadeOut, ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

import MonthlyAnalytics from "./components/MonthlyAnalytics";
import WeeklyAnalytics from "./components/WeeklyAnalytics";
import DailyAnalytics from "./components/DailyAnalytics";
import InfoModal from "./components/InfoComponent";

import type { JournalEntry } from "@/types/Journal";

import { auth } from "@/FirebaseConfig";
import { getAllLogs } from "../watermelonDB/utils/JournalLog";

const { width, height } = Dimensions.get("window");

export type MonthlyData = {
  [month: string]: JournalEntry[];
};

export type DailyData = {
  [day: string]: JournalEntry[];
};

export type WeeklyData = {
  [week: string]: { totalDuration: number; entries: JournalEntry[] };
};

/**
 * Analytics Screen
 * @description Provides statistics on journaling habits, moods, and triggers across daily, weekly, and monthly timeframes.
 */
const AnalyticsScreen: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<
    "Daily" | "Weekly" | "Monthly"
  >("Monthly");
  const [monthlyData, setMonthlyData] = useState<MonthlyData>({});
  const [weeklyData, setWeeklyData] = useState<WeeklyData>({});
  const [dailyData, setDailyData] = useState<DailyData>({});
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(!!auth.currentUser);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean | undefined>(
    false
  );

  const fetchData = async (isOfflineMode = false): Promise<void> => {
    if (isOfflineMode) {
      try {
        const fetchedData = await getAllLogs();
        processAnalytics(fetchedData);
        await AsyncStorage.setItem("journalsData", JSON.stringify(fetchedData));
      } catch (error) {
        console.error(error);
      }
    } else {
      try {
        const user = auth.currentUser;
        if (!user) {
          console.log("No authenticated user.");
          return;
        }

        setIsLoggedIn(true);
        const db = getFirestore();
        const q = query(
          collection(db, "journals"),
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);

        const fetchedData: JournalEntry[] = [];
        querySnapshot.forEach((doc) => {
          fetchedData.push({ id: doc.id, ...doc.data() } as JournalEntry);
        });

        await AsyncStorage.setItem("journalsData", JSON.stringify(fetchedData));
        processAnalytics(fetchedData);
      } catch (error) {
        console.error("Error fetching journal entries: ", error);
      }
    }
  };

  const loadDataFromStorage = async (): Promise<void> => {
    try {
      const storedData = await AsyncStorage.getItem("journalsData");
      if (storedData) {
        const parsedData: JournalEntry[] = JSON.parse(storedData);
        processAnalytics(parsedData);
      }
    } catch (error) {
      console.error("Error loading data from storage: ", error);
    }
  };

  const processAnalytics = (entries: JournalEntry[]): void => {
    computeMonthlyAnalytics(entries);
    computeDailyAnalytics(entries);
    computeWeeklyAnalytics(entries);
  };

  /**
   * Normalizes a Firebase `Timestamp` or JS `Date` into a `Date` object.
   * Returns `null` if input is missing or invalid.
   *
   * @param createdAt - Either a Firestore Timestamp or a native Date
   * @returns A valid Date object or null
   */

  const getEntryDate = (createdAt: Timestamp | Date): Date | null => {
    if (!createdAt) return null;

    if (createdAt instanceof Timestamp) {
      return new Date(createdAt.seconds * 1000); // Firestore stores seconds
    } else if (createdAt instanceof Date) {
      return createdAt;
    }

    return null;
  };

  /**
   * Groups journal entries by **month** and updates state.
   * Example: { 1: [entries in Jan], 2: [entries in Feb], ... }
   *
   * @param entries - List of journal entries with `createdAt` field
   */
  const computeMonthlyAnalytics = (entries: JournalEntry[]): void => {
    const groupedData = entries.reduce<MonthlyData>((acc, entry) => {
      const entryDate = getEntryDate(entry.createdAt);
      if (!entryDate) return acc;

      const month = entryDate.getMonth() + 1; // JS months are 0-based
      if (!acc[month]) acc[month] = [];
      acc[month].push(entry);
      return acc;
    }, {});

    setMonthlyData(groupedData);
  };

  /**
   * Groups journal entries by **day of the current week** and updates state.
   * Example: { "Monday": [entries], "Tuesday": [entries], ... }
   *
   * Only includes entries from the start of this week up to today.
   *
   * @param entries - List of journal entries with `createdAt` field
   */
  const computeDailyAnalytics = (entries: JournalEntry[]): void => {
    const days: DailyData = {};
    const today = new Date();

    // Monday as start of week
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1);

    entries.forEach((entry) => {
      const entryDate = getEntryDate(entry.createdAt);
      if (!entryDate) return;
      if (entryDate >= startOfWeek && entryDate <= today) {
        const dayKey = entryDate.toLocaleDateString("en-US", {
          weekday: "long",
        });
        if (!days[dayKey]) days[dayKey] = [];
        days[dayKey].push(entry);
      }
    });

    setDailyData(days);
  };

  /**
   * Groups journal entries by **week of the current month** and updates state.
   * - Weeks are numbered 1–4 based on the entry date.
   * - Also sums up `duration` for each week.
   *
   * Example:
   * {
   *   "Week 1": { totalDuration: 120, entries: [...] },
   *   "Week 2": { totalDuration: 90, entries: [...] }
   * }
   *
   * @param entries - List of journal entries with `createdAt` and `duration`
   */
  const computeWeeklyAnalytics = (entries: JournalEntry[]): void => {
    const weeks: WeeklyData = {};
    const currentMonth = new Date().getMonth() + 1;

    entries.forEach((entry) => {
      const entryDate = getEntryDate(entry.createdAt);
      if (!entryDate) return;
      const entryMonth = entryDate.getMonth() + 1;

      if (entryMonth === currentMonth) {
        // Find the start of the week for this entry
        const startOfWeek = new Date(entryDate);
        startOfWeek.setDate(entryDate.getDate() - entryDate.getDay() + 1);

        // Approximate week number of the month (1–4)
        const weekNumber = Math.ceil(startOfWeek.getDate() / 7);
        const weekKey = `Week ${weekNumber}`;

        if (!weeks[weekKey]) weeks[weekKey] = { totalDuration: 0, entries: [] };

        const duration = parseInt(entry.duration || "0", 10);
        weeks[weekKey].totalDuration += duration;
        weeks[weekKey].entries.push(entry);
      }
    });

    setWeeklyData(weeks);
  };

  const onRefresh = async (): Promise<void> => {
    setRefreshing(true);
    await fetchData(isOfflineMode);
    setRefreshing(false);
  };

  const loadMode = async () => {
    try {
      const mode = await AsyncStorage.getItem("mode");
      if (mode === "offline") {
        setIsOfflineMode(true);
      } else {
        setIsOfflineMode(false);
      }
      return mode === "offline";
    } catch (err) {
      console.error("Failed to load mode:", err);
    }
  };

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;

    const initialize = async () => {
      const offlineMode = await loadMode();
      setIsOfflineMode(offlineMode);
      setIsLoggedIn(true);

      if (offlineMode) {
        fetchData(true);
      } else {
        unsubscribe = onAuthStateChanged(auth, (user) => {
          setIsLoggedIn(!!user);
          if (user) {
            loadDataFromStorage();
            fetchData();
          }
        });
      }
    };

    initialize();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return (
    <View className="min-h-screen bg-[#1F1F1F]">
      <Pressable
        style={{ alignSelf: "flex-end" }}
        className="mt-3 mr-3"
        onPress={() => setInfoModalVisible(true)}
      >
        <Ionicons name="information-circle-outline" size={18} color="#aaa" />
      </Pressable>
      {!isLoggedIn ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-white text-lg font-bold">
            Please log in to view analytics.
          </Text>
        </View>
      ) : (
        <>
          <View
            className="bg-neutral-700 flex-row justify-evenly items-center rounded-[40px] mt-2  p-2 px-8 mx-auto"
            style={{ width: width - 40, height: height / 14 }}
          >
            {["Daily", "Weekly", "Monthly"].map((screen) => (
              <TouchableOpacity
                key={screen}
                onPress={() =>
                  setCurrentScreen(screen as "Daily" | "Weekly" | "Monthly")
                }
                className={`h-[80%] w-[34%] rounded-2xl flex items-center justify-center ${
                  currentScreen === screen ? "bg-[#1F1F1F]" : ""
                }`}
              >
                <Text className={currentScreen === screen ? "text-white" : ""}>
                  {screen}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView
            className="m-0 p-0 bg-[#1F1F1F] pt-5"
            contentContainerStyle={{
              alignItems: "center",
              justifyContent: "center",
              flexGrow: 1,
            }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {currentScreen === "Daily" && (
              <Animated.View entering={ZoomIn} exiting={FadeOut}>
                <DailyAnalytics data={dailyData} />
              </Animated.View>
            )}
            {currentScreen === "Weekly" && (
              <Animated.View entering={ZoomIn} exiting={FadeOut}>
                <WeeklyAnalytics data={weeklyData} />
              </Animated.View>
            )}
            {currentScreen === "Monthly" && (
              <Animated.View entering={ZoomIn} exiting={FadeOut}>
                <MonthlyAnalytics data={monthlyData} />
              </Animated.View>
            )}
          </ScrollView>
        </>
      )}
      <InfoModal
        visible={infoModalVisible}
        title="What is Analytics?"
        description={
          <>
            <Text>
              The Analytics feature helps you gain a deeper understanding of
              your daydreaming patterns. {"\n\n"}
            </Text>
            <Text>
              We provide Daily, Weekly, and Monthly analytics where you can see
              the composition of your dreams, track their frequency and
              duration, and observe recurring themes or triggers. {"\n\n"}
            </Text>
            <Text>
              These insights are generated based on your journal entries and aim
              to help you build awareness, recognize patterns, and gradually
              regain control over your daydreaming habits.
            </Text>
          </>
        }
        onClose={() => setInfoModalVisible(false)}
      />
    </View>
  );
};

export default AnalyticsScreen;
