import "react-native-gesture-handler";
import "react-native-reanimated";
import React, { FC } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Switch,
} from "react-native";
import { useEffect, useState } from "react";
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
  type BottomTabNavigationOptions,
} from "@react-navigation/bottom-tabs";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from "@react-navigation/drawer";
import Animated, {
  FadeInRight,
  FadeOutRight,
  LayoutAnimationConfig,
  LinearTransition,
} from "react-native-reanimated";
import { MotiView } from "moti";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Updates from "expo-updates";
import CustomModal from "./components/CustomModal";

import Home from "./HomeScreen";
import Analytic from "./AnalyticScreen";
import Reminder from "./ReminderScreen";
import Journal from "./JournalScreen";

import Header from "./components/Header";

import JournalLogo from "../assets/svg-icons/journallogo";
import AnalyticsLogo from "../assets/svg-icons/analyticslogo";
import HomeLogo from "../assets/svg-icons/homelogo";
import ReminderLogo from "../assets/svg-icons/Reminderlogo";
import MenuLogo from "../assets/svg-icons/menulogo";

import "@/global.css";

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const data = [
  { label: "Home", icon: HomeLogo },
  { label: "Reminders", icon: ReminderLogo },
  { label: "Journal", icon: JournalLogo },
  { label: "Analytics", icon: AnalyticsLogo },
];

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Reminders" component={Reminder} />
      <Tab.Screen name="Journal" component={Journal} />
      <Tab.Screen name="Analytics" component={Analytic} />
    </Tab.Navigator>
  );
}

type CustomTabOptions = Omit<BottomTabNavigationOptions, "tabBarLabel"> & {
  tabBarLabel?: string;
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <Animated.View
      style={{
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "#646161ff",
        gap: 8,
        backgroundColor: "#000",
        position: "absolute",
        bottom: 16,
        left: "12.5%",
        width: "75%",
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 16,
        justifyContent: "space-between",
        elevation: 10,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key] as {
          options: CustomTabOptions;
        };
        const label = options.tabBarLabel ?? route.name;
        const isFocused = state.index === index;

        const IconComponent = data[index].icon;
        return (
          <LayoutAnimationConfig key={index} skipEntering>
            <MotiView
              animate={{
                borderRadius: 8,
                overflow: "hidden",
              }}
              layout={LinearTransition.springify().damping(80).stiffness(200)}
            >
              <Pressable
                onPress={() => {
                  if (!isFocused) {
                    navigation.navigate(route.name);
                  }
                }}
                style={{
                  backgroundColor: isFocused ? "#1f1f1f" : "#000",

                  padding: 4,
                  gap: 4,
                  flexDirection: "row",
                }}
                className="justify-center items-center rounded-lg"
              >
                <IconComponent />
                {isFocused && (
                  <Animated.Text
                    entering={FadeInRight.springify()
                      .damping(80)
                      .stiffness(200)}
                    exiting={FadeOutRight.springify()
                      .damping(80)
                      .stiffness(200)}
                    style={{ color: "#fff" }}
                  >
                    {label}
                  </Animated.Text>
                )}
              </Pressable>
            </MotiView>
          </LayoutAnimationConfig>
        );
      })}
    </Animated.View>
  );
};

type CustomDrawerProps = {
  toggleSwitch: () => void;
  isOfflineMode: boolean;
} & DrawerContentComponentProps;

const CustomDrawerContent: FC<CustomDrawerProps> = ({
  toggleSwitch,
  isOfflineMode,
  ...props
}) => {
  return (
    <>
      <View className="justify-center bg-[#1f1f1f]  h-14 pl-[88%]">
        <TouchableOpacity onPress={() => props.navigation.toggleDrawer()}>
          <MenuLogo />
        </TouchableOpacity>
      </View>
      <DrawerContentScrollView {...props} style={styles.drawer}>
        <DrawerItem
          label="Home"
          onPress={() => {
            if (props.navigation.getState().index !== 0) {
              // Check if Home is already active
              props.navigation.toggleDrawer();
            }
          }}
          style={styles.drawerItem}
          labelStyle={styles.drawerItemLabel}
        />
        {/* <DrawerItem
        label="Tests"
        onPress={() => props.navigation.navigate('Tests')}
        style={styles.drawerItem}
        labelStyle={styles.drawerItemLabel}
      /> */}

        <DrawerItem
          label="Dream Logs"
          onPress={() => props.navigation.navigate("DreamLog")}
          style={styles.drawerItem}
          labelStyle={styles.drawerItemLabel}
        />
        <DrawerItem
          label="Privacy policy"
          onPress={() => props.navigation.navigate("Privacy")}
          style={styles.drawerItem}
          labelStyle={styles.drawerItemLabel}
        />
        <DrawerItem
          label="Terms & Conditions"
          onPress={() => props.navigation.navigate("Terms")}
          style={styles.drawerItem}
          labelStyle={styles.drawerItemLabel}
        />
        <DrawerItem
          label="About Us"
          onPress={() => props.navigation.navigate("About")}
          style={styles.drawerItem}
          labelStyle={styles.drawerItemLabel}
        />

        <View className="flex-row justify-between items-center mt-8 ml-2">
          <Text style={[styles.drawerItemLabel, { fontWeight: "900" }]}>
            {isOfflineMode ? "Offline Mode" : "Online Mode"}
          </Text>
          <Switch
            trackColor={{ false: "#767577", true: "#cccccc" }}
            thumbColor={isOfflineMode ? "#f5dd4b" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleSwitch}
            value={isOfflineMode}
          />
        </View>
      </DrawerContentScrollView>
    </>
  );
};

export default function DrawerNavigator() {
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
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

  const toggleSwitch = async () => {
    try {
      const newMode = isOfflineMode ? "online" : "offline";
      await AsyncStorage.setItem("mode", newMode);
      await AsyncStorage.removeItem("journalsData");
      setIsOfflineMode(!isOfflineMode);
      setMsg(`${newMode} mode activiated`);
      setShowModal(true);
      await Updates.reloadAsync();
    } catch (err) {
      console.error("Failed to toggle mode:", err);
    }
  };

  return (
    <>
      <Drawer.Navigator
        drawerContent={(props) => (
          <CustomDrawerContent
            isOfflineMode={isOfflineMode}
            toggleSwitch={toggleSwitch}
            {...props}
          />
        )}
        screenOptions={{
          header: ({ route }) =>
            [
              "Privacy",
              "About",
              "Tests",
              "Helpline",
              "PasswordScreen",
              "Terms",
              "TestSummaryScreen",
            ].includes(route.name) ? (
              <></>
            ) : (
              <Header
                title={
                  route.name === "ReverieFacade"
                    ? "ReverieFacade"
                    : route.name === "DreamLog"
                      ? "Dream Logs"
                      : route.name
                }
              />
            ),
          drawerType: "front",
          swipeEnabled: true,
        }}
      >
        <Drawer.Screen name="ReverieFacade" component={MainTabs} />
      </Drawer.Navigator>

      <CustomModal
        visible={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        message={msg}
      />
    </>
  );
}

const styles = StyleSheet.create({
  drawerItem: {
    marginVertical: 4,
    backgroundColor: "#1f1f1f",
    borderRadius: 15,
    borderColor: "white",
    borderWidth: 1,
  },
  drawerItemLabel: {
    fontSize: 18,
    color: "white",
  },
  drawer: {
    backgroundColor: "#000",
  },
});
