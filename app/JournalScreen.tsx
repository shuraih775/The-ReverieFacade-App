import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { collection, addDoc } from "firebase/firestore";
import { Keyboard, TouchableWithoutFeedback } from "react-native";
import LottieView from "lottie-react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  SlideOutUp,
  SlideInUp,
  FadeOut,
  FadeIn,
} from "react-native-reanimated";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "@react-native-async-storage/async-storage";

import InfoModal from "./components/InfoComponent";
import CustomDropdown from "./components/DropDownModal";
import CustomModal from "./components/CustomModal";

import { db, auth } from "@/FirebaseConfig";
import { saveLog } from "../watermelonDB/utils/JournalLog";

const mood1 = require("../assets/images/mood1-icon.jpg");
const mood2 = require("../assets/images/mood2-icon.jpg");
const mood3 = require("../assets/images/mood3-icon.jpg");
const mood4 = require("../assets/images/mood4-icon.jpg");
const mood5 = require("../assets/images/mood5-icon.jpg");

/**
 * Screen for journaling moods, themes, and activities tied to daydreams.
 * Supports both online (Firestore) and offline (WatermelonDB) modes.
 */
const MoodJournalScreen: React.FC = () => {
  const [description, setDescription] = useState("");
  const [selectedMood, setSelectedMood] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("");
  const [selectedCurrentWork, setSelectedCurrentWork] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [done, setDone] = useState(false);
  const [isRealisable, setIsRealisable] = useState("No");
  const [realisationPath, setRealisationPath] = useState("");
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  /**
   * Mood options mapped to their icons.
   */
  const moodImages = [
    { name: "angry", image: mood1 },
    { name: "happy", image: mood2 },
    { name: "normal", image: mood3 },
    { name: "sad", image: mood4 },
    { name: "very sad", image: mood5 },
  ];

  /**
   * Predefined choices for time-of-day when daydream occurred.
   */
  const timeOptions = [
    { label: "Morning", value: "morning" },
    { label: "Afternoon", value: "afternoon" },
    { label: "Evening", value: "evening" },
    { label: "Night", value: "night" },
  ];

  /**
   * Current activity during daydreaming.
   */
  const workOptions = [
    { label: "Eating meals or snacks", value: "eating_meals" },
    {
      label: "Browsing Instagram, TikTok, etc.",
      value: "scrolling_social_media",
    },
    { label: "Listening to music", value: "listening_music" },
    { label: "Walking aimlessly", value: "walking_casual" },
    { label: "Focused studying or office work", value: "focused_work" },
    { label: "Watching multiple episodes or movies", value: "binge_watching" },
    {
      label: "Chatting with friends, family, or strangers",
      value: "having_conversation",
    },
    {
      label: "Taking a bath, shower, or using the toilet",
      value: "bathing_washroom",
    },
    { label: "Sitting idle or staring blankly", value: "doing_nothing" },
    {
      label: "Laying on bed before sleep or after waking up",
      value: "laying_on_bed",
    },
    { label: "Exercising, sports, or gym", value: "physical_activity" },
    { label: "Doing chores (e.g., cleaning, cooking)", value: "doing_chores" },
    { label: "Other", value: "other" },
  ];

  /**
   * Core dream themes frequently observed.
   */
  const themeOptions = [
    {
      label: "Romantic or emotionally fulfilling relationships",
      value: "romantic_relationships",
    },
    {
      label: "Overcoming life or personal challenges",
      value: "overcoming_challenges",
    },
    {
      label: "Being admired, famous, or in the spotlight",
      value: "center_of_attention",
    },
    { label: "Achieving career, academic success", value: "success" },
    { label: "Imaginative fantasy worlds", value: "fantasy_worlds" },
    {
      label: "Seeking justice or correcting unfair situations",
      value: "righting_wrongs",
    },
    {
      label: "Having control, authority, or dominance",
      value: "power_and_control",
    },
    {
      label: "Supernatural powers, beings, or events",
      value: "supernatural_elements",
    },
    { label: "Sexual fantasies or attraction", value: "sexual_themes" },
    {
      label: "Taking revenge or proving oneself right",
      value: "revenge_or_vindication",
    },
    { label: "Reliving grief, loss, or sadness", value: "grief_and_loss" },
    { label: "Other", value: "other" },
  ];

  const realizationOptions = [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
  ];

  useEffect(() => {
    /**
     * Detect offline mode (local storage only).
     */
    const loadMode = async () => {
      try {
        const mode = await AsyncStorage.getItem("mode");
        if (mode === "offline") {
          setIsOfflineMode(true);
        } else {
          setIsOfflineMode(false);
        }
      } catch (err) {
        console.error("Failed to load mode:", err);
      }
    };

    loadMode();
  }, []);

  const resetFields = () => {
    setDescription("");
    setDuration("");
    setRealisationPath("");
  };

  const showModal = (message: string) => {
    setModalMessage(message);
    setModalVisible(true);
  };

  /**
   * Handles logging of dream entry.
   * - Validates inputs
   * - Saves locally if offline
   * - Otherwise writes to Firestore
   */
  const handleLogDream = async () => {
    setLoading(true);

    if (
      !selectedMood ||
      !selectedTheme ||
      !selectedTime ||
      !selectedCurrentWork ||
      !duration ||
      !isRealisable
    ) {
      showModal("Please fill in all required fields before logging the dream.");
      setLoading(false);
      return;
    }

    if (isOfflineMode) {
      const dreamData = {
        userId: "",
        mood: selectedMood,
        theme: selectedTheme,
        time: selectedTime,
        duration: duration,
        workDuringDream: selectedCurrentWork,
        dreamDescription: description,
        isRealisable,
        realisationPath,
        createdAt: new Date(),
      };

      try {
        await saveLog(dreamData);
        resetFields();
        setTimeout(() => {
          setDone(true);
          setTimeout(() => {
            setDone(false);
            setLoading(false);
          }, 3000);
        }, 3000);
      } catch (error: unknown) {
        setLoading(false);

        if (error instanceof Error) {
          if (error.message === "auth/network-request-failed") {
            showModal("Login failed: Check your internet connection.");
          } else {
            showModal("Failed to log dream.");
          }
          console.error("Error logging dream:", error.message);
        } else {
          showModal("An unexpected error occurred.");
          console.error("Unexpected error:", error);
        }
      }
    } else {
      await auth.currentUser?.reload();
      const user = auth.currentUser;

      if (!user) {
        showModal("You must be logged in to log a dream.");
        setLoading(false);
        return;
      }
      const dreamData = {
        userId: user.uid,
        mood: selectedMood,
        theme: selectedTheme,
        time: selectedTime,
        duration: duration,
        workDuringDream: selectedCurrentWork,
        dreamDescription: description,
        isRealisable,
        realisationPath,
        createdAt: new Date(),
      };

      try {
        await addDoc(collection(db, "journals"), dreamData);
        resetFields();
        setTimeout(() => {
          setDone(true);
          setTimeout(() => {
            setDone(false);
            setLoading(false);
          }, 3000);
        }, 3000);
      } catch (error) {
        setLoading(false);
        showModal("Failed to log dream.");
        console.error("Error logging dream:", error);
      }
    }
  };

  return (
    <>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
        >
          <Pressable
            style={{ alignSelf: "flex-end" }}
            className="mb-5"
            onPress={() => setInfoModalVisible(true)}
          >
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#aaa"
            />
          </Pressable>

          <Text style={styles.subtitle}>
            How was your mood before you started to daydream?
          </Text>
          <View style={styles.moodIcons}>
            {moodImages.map((mood, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedMood(mood.name)}
                style={[
                  styles.moodIconContainer,
                  selectedMood === mood.name && styles.selectedMood,
                ]}
              >
                <Image source={mood.image} style={styles.moodIcon} />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.subtitle}>What was the theme of your dream?</Text>
          <View style={styles.dropdownContainer}>
            <CustomDropdown
              data={themeOptions}
              selectedValue={selectedTheme}
              onValueChange={setSelectedTheme}
              placeholder="Select a theme..."
            />
          </View>
          <Text style={styles.subtitle}>At what time of the day?</Text>
          <View style={styles.dropdownContainer}>
            <CustomDropdown
              data={timeOptions}
              selectedValue={selectedTime}
              onValueChange={setSelectedTime}
              placeholder="Select a time..."
            />
          </View>
          <Text style={styles.subtitle}>
            What was the duration of your dream?
          </Text>
          <TextInput
            style={styles.textInput}
            placeholder="in minutes"
            placeholderTextColor="gray"
            value={duration}
            onChangeText={setDuration}
            keyboardType="numeric"
          />
          <Text style={styles.subtitle}>
            What were you doing when you started daydreaming?
          </Text>
          <View style={styles.dropdownContainer}>
            <CustomDropdown
              data={workOptions}
              selectedValue={selectedCurrentWork}
              onValueChange={setSelectedCurrentWork}
              placeholder="Select a task..."
            />
          </View>

          <Text style={styles.subtitle}>Write about your dream</Text>
          <TextInput
            style={styles.textInput}
            placeholder="write about the characters and the story"
            placeholderTextColor="gray"
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.subtitle}>Was your dream realisable?</Text>

          <View style={styles.dropdownContainer}>
            <CustomDropdown
              data={realizationOptions}
              selectedValue={isRealisable}
              onValueChange={setIsRealisable}
              placeholder="Select a task..."
            />
          </View>

          {isRealisable === "Yes" && (
            <Animated.View
              entering={FadeIn}
              exiting={FadeOut}
              className="w-[100%]"
            >
              <Text style={styles.subtitle} className="text-center">
                Write how could you realise it
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="what can you do?"
                placeholderTextColor="gray"
                multiline
                value={realisationPath}
                onChangeText={setRealisationPath}
              />
            </Animated.View>
          )}

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogDream}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Log Dream</Text>
            )}
          </TouchableOpacity>
        </KeyboardAwareScrollView>
      </TouchableWithoutFeedback>
      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
      <InfoModal
        visible={infoModalVisible}
        title="What is Journaling?"
        description={
          <>
            <Text>
              In the context of maladaptive daydreaming, journaling helps you
              understand your triggers, emotions, and patterns. {"\n"}
            </Text>

            <Text>
              This app lets you log your thoughts and experiences, and based on
              your entries, it provides insights on the Analytics Screen to help
              you track progress and regain control.
            </Text>
          </>
        }
        onClose={() => setInfoModalVisible(false)}
      />

      {loading && (
        <View
          className="absolute w-[100%] h-[100%]"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}
        >
          {done ? (
            <Animated.View
              className="h-[25%] w-[50%]  m-auto justify-center items-center rounded-lg "
              entering={SlideInUp}
            >
              <LottieView
                source={require("../assets/lottie-animations/ticking.json")}
                autoPlay
                loop
                style={{ width: "75%", height: "75%", margin: "auto" }}
              />
            </Animated.View>
          ) : (
            <Animated.View
              className="h-[25%] w-[50%]  m-auto justify-center items-center rounded-lg "
              exiting={SlideOutUp}
            >
              <LottieView
                source={require("../assets/lottie-animations/journal.json")}
                autoPlay
                loop
                style={{ width: "75%", height: "75%", margin: "auto" }}
              />
            </Animated.View>
          )}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
    padding: 10,
    // paddingTop:10,
    paddingBottom: 80,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10,
  },
  moodIcons: {
    flexDirection: "row",
    marginBottom: 20,
  },
  moodIconContainer: {
    marginHorizontal: 5,
    padding: 10,
    borderRadius: 25,
  },
  moodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  selectedMood: {
    backgroundColor: "gray",
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    marginBottom: 10,
    paddingHorizontal: 1,
  },
  dropdownContainer: {
    width: "98%",
    borderColor: "#1F1F1F",
    borderRadius: 5,
    marginBottom: 20,
    borderWidth: 1,
    // paddingHorizontal:10,
    // padding:2,
    backgroundColor: "#1F1F1F",
    // marginHorizontal:30,
  },
  textInput: {
    width: "98%",
    // height: 65,
    borderColor: "#1F1F1F",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: "#1F1F1F",
    color: "white",
    padding: 12,
  },
  button: {
    width: "100%",
    height: 50,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "white",
  },
  buttonText: {
    color: "#ccc",
    fontSize: 16,
  },
});

export default MoodJournalScreen;
