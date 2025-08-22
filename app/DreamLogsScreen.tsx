import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  startAfter,
  type QueryDocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

import CustomModal from "./components/CustomModal";

import LeftArrow from "../assets/svg-icons/leftArrow";

import type { JournalEntry } from "../types/Journal";

import { auth } from "@/FirebaseConfig";
import { getLogs } from "../watermelonDB/utils/JournalLog";

const PAGE_SIZE = 10;

/**
 * DreamLogs Screen
 * @description Displays a paginated list of user's dream journal entries.
 * Supports both online (Firestore) and offline (WatermelonDB) modes.
 */
const DreamLogsScreen = () => {
  const [dreams, setDreams] = useState<JournalEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  /** Last fetched document snapshot (online mode pagination) */
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<
    DocumentData,
    DocumentData
  > | null>(null);
  /** Last fetched timestamp (offline mode pagination) */
  const [lastTimestamp, setLastTimestamp] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const navigation = useNavigation();

  /**
   * Fetches dream logs either from Firestore (online mode)
   * or WatermelonDB (offline mode).
   *
   * @param options.loadMore - Whether to append next page of results
   * @param options.mode - Whether offline mode is active
   */
  const fetchDreams = async ({ loadMore = false, mode = false }) => {
    if (loading || (loadMore && !hasMore)) return;
    setLoading(true);

    // --- Offline Mode ---
    if (mode) {
      try {
        const response = await getLogs(lastTimestamp);
        setDreams((prevDreams) =>
          loadMore ? [...prevDreams, ...response.logs] : response.logs
        );

        setHasMore(response.hasMore);
        setLastTimestamp(response.newLastTimestamp);
      } catch {
        setModalMessage("Could not load dreams.");
        setModalVisible(true);
      } finally {
        setLoading(false);
      }
      return;
    }

    // --- Online Mode ---
    try {
      const user = auth.currentUser;
      if (!user) {
        setModalMessage("You need to be logged in to view your dreams.");
        setLoading(false);
        setModalVisible(true);
        return;
      }

      const db = getFirestore();
      let q = query(
        collection(db, "journals"),
        where("userId", "==", user.uid),
        orderBy("time", "desc"),
        limit(PAGE_SIZE)
      );

      if (loadMore && lastDoc) {
        q = query(
          collection(db, "journals"),
          where("userId", "==", user.uid),
          orderBy("time", "desc"),
          startAfter(lastDoc),
          limit(PAGE_SIZE)
        );
      }

      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        setHasMore(false);
      }

      const dreamEntries: JournalEntry[] = querySnapshot.docs.map((doc) => ({
        ...(doc.data() as Omit<JournalEntry, "id">),
        id: doc.id,
      }));

      setDreams((prevDreams) =>
        loadMore ? [...prevDreams, ...dreamEntries] : dreamEntries
      );
      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
    } catch (error) {
      console.error("Error fetching dreams: ", error);
      setModalMessage("Could not load dreams.");
      setModalVisible(true);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Loads stored mode (online/offline) from AsyncStorage.
   * @returns {Promise<boolean>} `true` if offline mode, otherwise `false`
   */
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
    const initialize = async () => {
      const offlineMode = await loadMode();
      await fetchDreams({ mode: offlineMode });
    };
    initialize();
  }, []);

  /**
   * Refresh handler for pull-to-refresh.
   * Resets pagination and reloads data.
   */
  const onRefresh = async () => {
    setRefreshing(true);
    setHasMore(true);
    setLastDoc(null);
    await fetchDreams({ mode: isOfflineMode });
    setRefreshing(false);
  };

  return (
    <View className="bg-black h-[100%]" style={{ flex: 1 }}>
      <TouchableOpacity
        className="pl-5 pt-10"
        onPress={() => navigation.goBack()}
      >
        <LeftArrow color="white" />
      </TouchableOpacity>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 10,
          alignItems: "center",
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text className="text-3xl text-[gray] mb-5">Dream Logs</Text>
        {dreams.map((dream) => (
          <View
            key={dream.id}
            style={{
              width: "100%",
              backgroundColor: "#1F1F1F",
              padding: 20,
              borderRadius: 10,
              marginBottom: 20,
            }}
          >
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Mood: {dream.mood}
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Theme: {dream.theme}
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Time: {dream.time}
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Duration: {dream.duration} minutes
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Task: {dream.workDuringDream}
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Description: {dream.dreamDescription}
            </Text>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
              Realisable: {dream.isRealisable}
            </Text>
            {dream.isRealisable && (
              <Text style={{ color: "white", fontSize: 16, fontWeight: "300" }}>
                Realisation Path: {dream.realisationPath}
              </Text>
            )}
          </View>
        ))}
        {hasMore && !loading && (
          <TouchableOpacity
            style={{
              padding: 15,
              backgroundColor: "#444",
              borderRadius: 10,
              alignItems: "center",
              marginBottom: 20,
            }}
            onPress={() => fetchDreams({ loadMore: true })}
          >
            <Text style={{ color: "white", fontSize: 16 }}>Load More</Text>
          </TouchableOpacity>
        )}
        {loading && <ActivityIndicator size="large" color="white" />}
      </ScrollView>
      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

export default DreamLogsScreen;
