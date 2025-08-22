import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet, Image } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Easing } from "react-native-reanimated";

import DrawerNavigator from "./DrawerNavigator";
import OnboardingScreen from "./OnboardingScreen";
import Profile from "./ProfileScreen";
import PrivacyScreen from "./PrivacyScreen";
import AboutScreen from "./AboutScreen";
import TermsScreen from "./TermsScreen";
import DreamLogsScreen from "./DreamLogsScreen";
import PasswordChangeScreen from "./PasswordChangeScreen";
import AccountDeletionScreen from "./AccountDeletionScreen";
import PasswordResetScreen from "./PasswordResetScreen";

import type { TransitionSpec } from "@react-navigation/stack/lib/typescript/commonjs/src/types";

export type RootStackParamList = {
  MainApp: undefined;
  Onboarding: undefined;
  Terms: undefined;
  About: undefined;
  DreamLog: undefined;
  PasswordChangeScreen: undefined;
  AccountDeletionScreen: undefined;
  PasswordResetScreen: undefined;
  Privacy: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const status = await AsyncStorage.getItem("onboardingComplete");
        if (status === "true") {
          setOnboardingComplete(true);
        }
      } catch (e) {
        console.error("Failed to load onboarding status:", e);
        setOnboardingComplete(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboardingStatus();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          className="items-center justify-center h-[7rem] w-[7rem] rounded-xl mb-8"
          source={require("../assets/images/logo.png")}
        />
        <ActivityIndicator size="large" color="#cccccc" />
        <Text style={styles.loadingText}>Loading app...</Text>
      </View>
    );
  }
  const initialRoute = onboardingComplete ? "MainApp" : "Onboarding";
  const openConfig: TransitionSpec = {
    animation: "timing",
    config: {
      duration: 400,
      easing: Easing.ease,
    },
  };

  const closeConfig: TransitionSpec = {
    animation: "timing",
    config: {
      duration: 400,
      easing: Easing.ease,
    },
  };
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animation: "slide_from_right",
        cardStyle: { backgroundColor: "black" },
        transitionSpec: { open: openConfig, close: closeConfig },
      }}
      initialRouteName={initialRoute}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MainApp" component={DrawerNavigator} />

      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="DreamLog" component={DreamLogsScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen
        name="PasswordChangeScreen"
        component={PasswordChangeScreen}
      />
      <Stack.Screen
        name="AccountDeletionScreen"
        component={AccountDeletionScreen}
      />
      <Stack.Screen
        name="PasswordResetScreen"
        component={PasswordResetScreen}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1F1F1F",
  },
  loadingText: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 16,
  },
});

export default AppNavigator;
