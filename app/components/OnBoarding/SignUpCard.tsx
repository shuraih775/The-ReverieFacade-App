import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { auth } from "@/FirebaseConfig";

const width = Dimensions.get("window").width;

export default function SignUpScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPassword = (password: string) => {
    return password.length >= 6;
  };

  const handleSignUp = async () => {
    if (!isValidEmail(email)) {
      setMsg("Invalid email format.");
      return;
    }

    if (!isValidPassword(password)) {
      setMsg("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match.");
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
      setMsg(
        "Sign-up successful! Please verify your email before logging in (check your mail box)."
      );
    } catch (error: unknown) {
      console.error(error);
      if (error instanceof Error) {
        if (error.message === "auth/email-already-in-use") {
          setMsg("Sign up failed: Email already in use");
        } else if (error.message === "auth/invalid-email") {
          setMsg("Sign up failed: Inavlid Email Format");
        } else if (error.message === "auth/network-request-failed") {
          setMsg("Sign up failed: Check your internet connection");
        } else {
          setMsg("Sign up failed: Please try again later!");
        }
      }
    }
    setLoading(false);
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1, width: width }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-1 bg-[#1f1f1f] justify-center w-[90%] mx-auto py-10">
        <Text className="text-white text-3xl font-bold mb-2 text-center">
          Sign Up
        </Text>
        <Text className="text-gray-400 text-md text-center mb-8 w-[90%]">
          Create account to keep your data in cloud and access it from different
          devices.
        </Text>

        <View className="space-y-4">
          <TextInput
            placeholder="Username"
            placeholderTextColor="#aaa"
            value={username}
            onChangeText={setUsername}
            className="bg-[#2c2c2c] text-white px-4 py-3 rounded-xl mb-2"
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#aaa"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            className="bg-[#2c2c2c] text-white px-4 py-3 rounded-xl mb-2"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#aaa"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            className="bg-[#2c2c2c] text-white px-4 py-3 rounded-xl mb-2"
          />

          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#aaa"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            className="bg-[#2c2c2c] text-white px-4 py-3 rounded-xl mb-2"
          />

          <TouchableOpacity
            className="bg-white py-3 rounded-xl mt-4"
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center font-semibold text-[#1f1f1f] text-lg">
                Create Account
              </Text>
            )}
          </TouchableOpacity>
          {msg.length > 0 && (
            <Text className="my-2 text-center text-white">{msg}</Text>
          )}
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}
