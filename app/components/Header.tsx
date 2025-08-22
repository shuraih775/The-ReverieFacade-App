import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { DrawerNavigationProp } from "@react-navigation/drawer";

import ProfileLogo from "../../assets/svg-icons/profile";
import HomeLogo from "../../assets/svg-icons/homelogo";
import MenuLogo from "../../assets/svg-icons/menulogo";

type RootStackParamList = {
  Profile: undefined;
};

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  const navigation = useNavigation<DrawerNavigationProp<RootStackParamList>>();
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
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
    loadMode();
  }, []);

  return (
    <View className="bg-[#1f1f1f]" style={styles.headerContainer}>
      <TouchableOpacity onPress={() => navigation.toggleDrawer()}>
        <MenuLogo />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View>
        {title === "Profile" ? (
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <HomeLogo />
          </TouchableOpacity>
        ) : (
          /**
           * Profile button
           * @description Disabled in offline mode since profile data requires online sync.
           */
          <TouchableOpacity
            onPress={() => {
              if (!isOfflineMode) {
                navigation.navigate("Profile");
              }
            }}
            disabled={isOfflineMode}
            style={{ opacity: isOfflineMode ? 0.4 : 1 }}
          >
            <ProfileLogo color={isOfflineMode ? "#555" : "#ccc"} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    // marginTop: 30,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // backgroundColor: 'black',
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  headerTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
});

export default Header;
