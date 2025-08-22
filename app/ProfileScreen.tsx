import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import {
  createMaterialTopTabNavigator,
  MaterialTopTabScreenProps,
} from "@react-navigation/material-top-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  reload,
} from "firebase/auth";

import CustomModal from "./components/CustomModal";

import MailIcon from "../assets/svg-icons/mailIcon";
import LockIcon from "../assets/svg-icons/lockIcon";
import EyeopenIcon from "../assets/svg-icons/eyeopen";
import EyeclosedIcon from "../assets/svg-icons/eyeclosed";
import LeftArrowIcon from "../assets/svg-icons/leftArrow";

import type { RootStackParamList } from "./AppNavigator";
import type { StackNavigationProp } from "@react-navigation/stack";

import { auth } from "@/FirebaseConfig";

type TopTabNavigatorParamList = {
  Login: undefined;
  "Sign Up": undefined;
};
const Tab = createMaterialTopTabNavigator<TopTabNavigatorParamList>();
type LoginScreenProps = MaterialTopTabScreenProps<
  TopTabNavigatorParamList,
  "Login"
>;
type SignUpScreenProps = MaterialTopTabScreenProps<
  TopTabNavigatorParamList,
  "Sign Up"
>;

type NavigationProp = StackNavigationProp<
  RootStackParamList,
  | "MainApp"
  | "PasswordChangeScreen"
  | "AccountDeletionScreen"
  | "PasswordResetScreen"
>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      if (auth.currentUser) {
        await reload(auth.currentUser);
        setUsername(auth.currentUser.displayName || "");
        setEmail(auth.currentUser.email || "");
      }
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    await AsyncStorage.clear();
    setModalMessage("Logged out successfully!");
    setModalVisible(true);
    // await reloadAsync();
    navigation.reset({
      index: 0,
      routes: [{ name: "MainApp" }],
    });
  };

  return (
    <View className="flex-1 bg-black px-5 pt-20">
      <Text className="text-3xl font-bold text-white text-center mb-8">
        Profile
      </Text>

      <View className="space-y-6">
        {/* Username */}
        <View>
          <Text className="text-white text-md mb-1 ml-1">Username</Text>
          <TextInput
            className="bg-[#1f1f1f] text-white px-4 py-3 rounded-lg mb-2"
            value={username}
            editable={false}
            placeholderTextColor="#999"
          />
        </View>

        {/* Email */}
        <View>
          <Text className="text-white text-md mb-1 ml-1">Email</Text>
          <TextInput
            className="bg-[#1f1f1f] text-white px-4 py-3 rounded-lg mb-2"
            value={email}
            editable={false}
            placeholderTextColor="#999"
          />
        </View>

        {/* Change Password Link */}
        <TouchableOpacity
          onPress={() => navigation.navigate("PasswordChangeScreen")}
          className="flex-row items-center justify-between bg-[#1f1f1f] px-4 py-4 rounded-lg mt-8"
        >
          <Text className="text-white font-medium">Change Password</Text>
          <Text className="text-blue-500 font-semibold">›</Text>
        </TouchableOpacity>

        {/* Account Deletion Link */}
        <TouchableOpacity
          onPress={() => navigation.navigate("AccountDeletionScreen")}
          className="flex-row items-center justify-between bg-[#1f1f1f] px-4 py-4 rounded-lg mt-3"
        >
          <Text className="text-white font-medium">Delete Account</Text>
          <Text className="text-blue-500 font-semibold">›</Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-500 py-3 rounded-lg mt-10"
        >
          <Text className="text-white text-center text-lg font-medium">
            Log Out
          </Text>
        </TouchableOpacity>
      </View>

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const LoginScreen: React.FC<LoginScreenProps> = () => {
  const navigation = useNavigation<NavigationProp>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPassword = (password: string) => {
    return password.length >= 6;
  };
  const handleLogin = async () => {
    if (!isValidEmail(email)) {
      setModalMessage("Invalid email format.");
      setModalVisible(true);
      return;
    }

    if (!isValidPassword(password)) {
      setModalMessage("Password must be at least 6 characters long.");
      setModalVisible(true);
      return;
    }
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      await reload(userCredential.user);

      if (!userCredential.user.emailVerified) {
        await auth.signOut();
        setModalMessage("Please verify your email before logging in.");
        setModalVisible(true);
        setLoading(false);
        return;
      }

      setModalMessage("Logged in successfully!");
      setModalVisible(true);
      navigation.goBack();
    } catch (error: unknown) {
      console.error(error);

      if (error instanceof Error) {
        if (error.message === "auth/user-not-found") {
          setModalMessage("Login failed: User does not exist.");
        } else if (error.message === "auth/network-request-failed") {
          setModalMessage("Login failed: Check your internet connection.");
        } else {
          setModalMessage("Login failed: Email or password incorrect.");
        }
      } else {
        setModalMessage("An unknown error occurred.");
      }

      setModalVisible(true);
    }
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-black p-5">
      <Text className="text-2xl font-bold mb-4 text-white">Login</Text>

      {/* Email Input */}
      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-3">
        <MailIcon />
        <TextInput
          className="flex-1 ml-3 text-white"
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#999"
        />
      </View>

      {/* Password Input */}
      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-1">
        <LockIcon />
        <TextInput
          className="flex-1 ml-3 text-white"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          placeholderTextColor="#999"
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          {showPassword ? <EyeclosedIcon /> : <EyeopenIcon />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={{ alignSelf: "flex-end" }}
        className="mb-3"
        onPress={() => {
          navigation.navigate("PasswordResetScreen");
        }}
      >
        <Text className="text-gray-200">Forgot Password?</Text>
      </TouchableOpacity>

      {/* Login Button */}
      <TouchableOpacity
        className="bg-gray-700 p-3 rounded mb-3 flex-row justify-center items-center"
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center">Login</Text>
        )}
      </TouchableOpacity>

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const SignUpScreen: React.FC<SignUpScreenProps> = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [username, setUsername] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPassword = (password: string) => {
    return password.length >= 6;
  };

  const handleSignUp = async () => {
    if (!isValidEmail(email)) {
      setModalMessage("Invalid email format.");
      setModalVisible(true);
      return;
    }

    if (!isValidPassword(password)) {
      setModalMessage("Password must be at least 6 characters long.");
      setModalVisible(true);
      return;
    }

    if (password !== verifyPassword) {
      setModalMessage("Passwords do not match.");
      setModalVisible(true);
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, { displayName: username });
      await sendEmailVerification(userCredential.user);
      setModalMessage(
        "Sign-up successful! Please verify your email before logging in."
      );
      setModalVisible(true);
    } catch (error: unknown) {
      console.error(error);
      if (error instanceof Error) {
        if (error.message === "auth/email-already-in-use") {
          setModalMessage("Sign up failed: Email already in use");
        } else if (error.message === "auth/invalid-email") {
          setModalMessage("Sign up failed: Inavlid Email Format");
        } else if (error.message === "auth/network-request-failed") {
          setModalMessage("Sign up failed: Check your internet connection");
        } else {
          setModalMessage("Sign up failed: Please try again later!");
        }
      }
      setModalVisible(true);
    }
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-black p-5">
      <Text className="text-2xl font-bold mb-4 text-white">Sign Up</Text>
      <TextInput
        className="border p-3 rounded text-white bg-gray-800 mb-3"
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#999"
      />
      <TextInput
        className="border p-3 rounded text-white bg-gray-800 mb-3"
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        placeholderTextColor="#999"
      />
      <TextInput
        className="border p-3 rounded text-white bg-gray-800 mb-3"
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#999"
      />
      <TextInput
        className="border p-3 rounded text-white bg-gray-800 mb-3"
        placeholder="Verify Password"
        value={verifyPassword}
        onChangeText={setVerifyPassword}
        secureTextEntry
        placeholderTextColor="#999"
      />
      <TouchableOpacity
        className="bg-gray-700 p-3 rounded flex-row justify-center items-center"
        onPress={handleSignUp}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center">Sign Up</Text>
        )}
      </TouchableOpacity>
      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const Profile = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigation = useNavigation();

  const logo = require("../assets/images/logo.png");

  useFocusEffect(
    useCallback(() => {
      const checkLoginStatus = async () => {
        try {
          const user = await auth.currentUser;
          setIsLoggedIn(!!user);
        } catch (error) {
          console.error("Error checking login status:", error);
        }
      };
      checkLoginStatus();
    }, [])
  );

  return (
    <>
      {isLoggedIn ? (
        <ProfileScreen />
      ) : (
        <>
          <View className="relative h-[40%] contain text-center pt-[5%] bg-[#1F1F1F]">
            <TouchableOpacity
              className="absolute top-5 left-5"
              onPress={() => {
                navigation.goBack();
              }}
            >
              <LeftArrowIcon color="white" />
            </TouchableOpacity>
            <Image
              source={logo}
              className="p-10 mt-10 w-[50%] h-[40%] rounded-full mx-auto"
            />
            <Text className="text-2xl text-center font-bold text-white mt-4">
              REVERIE FACADE
            </Text>
            <Text className="text-m text-center text-gray-400 mt-2">
              Login or Sign up to access your account
            </Text>
          </View>

          <Tab.Navigator
            screenOptions={{
              tabBarStyle: { backgroundColor: "black" },
              tabBarActiveTintColor: "white",
              tabBarInactiveTintColor: "gray",
            }}
          >
            <Tab.Screen name="Login" component={LoginScreen} />
            <Tab.Screen name="Sign Up" component={SignUpScreen} />
          </Tab.Navigator>
        </>
      )}
    </>
  );
};

export default Profile;
