import React, { useEffect, useState } from "react";
import {
  ImageBackground,
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { auth } from "../FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { cssInterop } from "nativewind";
import Animated, {
  withSpring,
  useSharedValue,
  withRepeat,
} from "react-native-reanimated";
import { onAuthStateChanged } from "firebase/auth";

import { getTodayAnalytics } from "../watermelonDB/utils/JournalLog";

import DonutChart from "./components/DonutChart";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "./AppNavigator";

cssInterop(View, { className: "style" });
cssInterop(Text, { className: "style" });
cssInterop(Animated.Text, { className: "style" });
cssInterop(TouchableOpacity, { className: "style" });

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * Maps internal work codes (stored in DB) to human-readable labels.
 * Used for display in the UI.
 */
const workMap: Record<string, string> = {
  eating_meals: "Eating meals or snacks",
  scrolling_social_media: "Browsing Instagram, TikTok, etc.",
  listening_music: "Listening to music",
  walking_casual: "Walking aimlessly",
  focused_work: "Focused studying or office work",
  binge_watching: "Watching multiple episodes or movies",
  having_conversation: "Chatting with friends, family, or strangers",
  bathing_washroom: "Taking a bath, shower, or using the toilet",
  doing_nothing: "Sitting idle or staring blankly",
  laying_on_bed: "Laying on bed before sleep or after waking up",
  physical_activity: "Exercising, sports, or gym",
  doing_chores: "Doing chores (e.g., cleaning, cooking)",
  other: "Other",
};

/**
 * Maps internal theme codes (stored in DB) to human-readable labels.
 * Used for display in the UI.
 */
const themeMap: Record<string, string> = {
  romantic_relationships: "Romantic or emotionally fulfilling relationships",
  overcoming_challenges: "Overcoming life or personal challenges",
  center_of_attention: "Being admired, famous, or in the spotlight",
  success: "Achieving career, academic success",
  fantasy_worlds: "Imaginative fantasy worlds",
  righting_wrongs: "Seeking justice or correcting unfair situations",
  power_and_control: "Having control, authority, or dominance",
  supernatural_elements: "Supernatural powers, beings, or events",
  sexual_themes: "Sexual fantasies or attraction",
  revenge_or_vindication: "Taking revenge or proving oneself right",
  grief_and_loss: "Reliving grief, loss, or sadness",
  other: "Other",
};

/**
 * Home Screen
 * @description Serves as the dashboard, providing an quick overview of current day's activity.
 */
const Home: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  const [daydreamCount, setDaydreamCount] = useState(0);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [commonTrigger, setCommonTrigger] = useState("N/A");
  const [commonMood, setCommonMood] = useState("N/A");
  const [commonTheme, setCommonTheme] = useState("N/A");
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [daydreamingRatio, setDaydreamingRatio] = useState(0);

  const progress = useSharedValue(0.5);
  const scale = useSharedValue(2);

  useEffect(() => {
    scale.value = withRepeat(withSpring(1), 3, true);
    progress.value = withRepeat(withSpring(1), 3, true);
  }, []);

  /**
   * Reloads auth state and updates `isLoggedIn`.
   * Explicitly checks Firebase user existence.
   */
  const fetchUser = async () => {
    try {
      await auth.currentUser?.reload();
      const user = auth.currentUser;
      if (user) {
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch {
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    // Reacts to login/logout events
    const unsubscribe = onAuthStateChanged(auth, async () => {
      try {
        const mode = await AsyncStorage.getItem("mode");
        const offlineMode = mode === "offline";

        if (!offlineMode) {
          fetchUser();
        } else {
          // In offline mode we assume user is "logged in"
          setIsLoggedIn(true);
        }

        await fetchDaydreamData(offlineMode);
        setIsOfflineMode(offlineMode);
      } catch (e) {
        console.error("Initialization failed:", e);
      }
    });

    return unsubscribe;
  }, []);

  /**
   * Fetches today's analytics, either from local storage (offline)
   * or Firestore (online). Extracts:
   * - total dream count
   * - total minutes spent
   * - most frequent mood, trigger, and theme
   * - ratio of realisable dreams
   */
  const fetchDaydreamData = async (OfflineMode: boolean) => {
    if (OfflineMode) {
      setIsLoggedIn(true);
      try {
        const res = await getTodayAnalytics();
        setTotalMinutes(res.totalDuration);
        setDaydreamCount(res.count);
        setCommonTrigger(res.frequentWork);
        setCommonMood(res.frequentMood);
        setCommonTheme(res.frequentTheme);
        setDaydreamingRatio(res.realisableDreams / res.count);
      } catch (error) {
        console.error(error);
      }

      return;
    }

    setRefreshing(true);
    const user = auth.currentUser;
    if (!user) return setRefreshing(false);

    const db = getFirestore();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, "journals"),
      where("userId", "==", user.uid)
    );
    try {
      const querySnapshot = await getDocs(q);
      let count: number = 0;
      let totalDuration: number = 0;
      type frequencyCounterType = { [key: string]: number };

      const triggerCounts: frequencyCounterType = {},
        moodCounts: frequencyCounterType = {},
        themeCounts: frequencyCounterType = {};
      let realisableDreams: number = 0;
      type entryType = {
        workDuringDream: string;
        mood: string;
        theme: string;
        isRealisable: string;
        duration: string;
        createdAt: Timestamp;
      };

      querySnapshot.forEach((doc) => {
        const entry: entryType = doc.data() as entryType;
        if (!entry.createdAt?.seconds) return;
        const entryDate = new Date(entry.createdAt.seconds * 1000);
        if (entryDate.toDateString() === today.toDateString()) {
          count++;
          totalDuration += parseInt(entry.duration, 10) || 0;
          if (entry.workDuringDream)
            triggerCounts[entry.workDuringDream] =
              (triggerCounts[entry.workDuringDream] || 0) + 1;
          if (entry.mood)
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
          if (entry.theme)
            themeCounts[entry.theme] = (themeCounts[entry.theme] || 0) + 1;
          if (entry.isRealisable && entry.isRealisable === "Yes")
            realisableDreams++;
        }
      });

      /**
       * Returns most frequent key in a frequency map,
       * or `"N/A"` if empty.
       */
      const mostFrequent = (counts: frequencyCounterType) =>
        Object.keys(counts).reduce(
          (a, b) => (counts[a] > counts[b] ? a : b),
          "N/A"
        );

      setDaydreamCount(count);
      setTotalMinutes(totalDuration);
      setCommonTrigger(mostFrequent(triggerCounts));
      setCommonMood(mostFrequent(moodCounts));
      setCommonTheme(mostFrequent(themeCounts));
      setDaydreamingRatio(realisableDreams / count);
    } catch (error) {
      console.error("Error fetching daydream data:", error);
    }
    setRefreshing(false);
  };

  return (
    <ImageBackground
      source={require("../assets/images/bg.png")}
      resizeMode="cover"
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              fetchDaydreamData(isOfflineMode);
            }}
          />
        }
      >
        <View className="px-5 pt-16 bg-black/10">
          <Text className="text-white text-2xl text-center mb-2">
            {" "}
            Summary for the Day!
          </Text>

          <View className="justify-center items-center mb-2">
            <DonutChart
              percentage={daydreamingRatio ? daydreamingRatio * 100 : 0}
              color="#ccc"
              strokeWidth={15}
              radius={70}
            />
            <Text className="text-center text-[#ccc]">% Realisable Dreams</Text>
          </View>

          {!isLoggedIn && (
            <TouchableOpacity
              onPress={() => navigation.navigate("Profile")}
              className="bg-gray-700/50 p-4 rounded-lg mb-6"
            >
              <Text className="text-white text-center font-semibold">
                Login or Sign Up
              </Text>
            </TouchableOpacity>
          )}

          <View className="flex-col space-y-4">
            {/* Top Stats */}
            <View className="flex-row justify-between gap-4">
              <Animated.View className="flex-1 h-28 bg-zinc-900/50 border border-zinc-800 rounded-full items-center justify-center p-3 shadow-md m-1">
                <Text className="text-white font-bold text-xl">
                  🧠 {daydreamCount}
                </Text>
                <Text className="text-zinc-300 text-sm">Entries</Text>
              </Animated.View>
              <Animated.View className="flex-1 h-28 bg-indigo-900/40 border border-zinc-800 rounded-full items-center justify-center p-3 shadow-md m-1">
                <Text className="text-white font-bold text-xl">
                  ⏱️ {totalMinutes}
                </Text>
                <Text className="text-zinc-300 text-sm">Minutes</Text>
              </Animated.View>
            </View>

            {/* Middle Stats */}
            <View className=" justify-center items-center">
              <Animated.View className="flex-1 h-28 w-[50%] bg-gray-900/40 border border-zinc-800 rounded-full items-center justify-center p-3 shadow-md m-1 mx-4">
                <Text className="text-white font-bold text-xl">
                  🎭 {commonMood}
                </Text>
                <Text className="text-zinc-300 text-sm">Mood</Text>
              </Animated.View>
            </View>

            {/* Theme (Wide) */}
            <View className="flex-row justify-between gap-4">
              <Animated.View className=" flex-1 h-36 bg-indigo-900/40 border border-zinc-800 rounded-2xl items-center justify-center p-3 shadow-md m-1 ">
                <Text className="text-white font-bold text-lg overflow-scroll">
                  🎯 {workMap[commonTrigger]}
                </Text>
                <Text className="text-zinc-300 text-sm">Trigger</Text>
              </Animated.View>

              <Animated.View className=" flex-1 h-36 bg-gray-900/40 border border-zinc-800 rounded-2xl items-center justify-center p-3 shadow-md m-1">
                <Text className="text-white font-bold text-lg overflow-scroll">
                  🎨 {themeMap[commonTheme]}
                </Text>
                <Text className="text-zinc-300 text-sm">Theme</Text>
              </Animated.View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default Home;
