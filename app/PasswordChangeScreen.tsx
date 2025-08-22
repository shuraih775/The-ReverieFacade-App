import { View, TouchableOpacity, Text, TextInput } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";

import {
  getAuth,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";

import CustomModal from "./components/CustomModal";

import Arrow from "../assets/svg-icons/leftArrow";
import EyeopenIcon from "../assets/svg-icons/eyeopen";
import EyeclosedIcon from "../assets/svg-icons/eyeclosed";

function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handlePasswordReset = async () => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user?.email) {
      setModalMessage("No user logged in.");
      setModalVisible(true);
      return;
    }

    if (password !== confirmPassword) {
      setModalMessage("Passwords do not match.");
      setModalVisible(true);
      return;
    }

    const credential = EmailAuthProvider.credential(
      user.email,
      currentPassword
    );

    try {
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, password);
      setModalMessage("Password updated successfully.");
      navigation.goBack();
    } catch (error) {
      console.error(error);

      setModalMessage("Failed to update password.");
    } finally {
      setModalVisible(true);
    }
  };

  return (
    <View className="flex-1 bg-black px-6 pt-12">
      <TouchableOpacity onPress={() => navigation.goBack()} className="mb-6">
        <Arrow color="white" />
      </TouchableOpacity>

      <Text className="text-white text-2xl font-bold mb-6">
        Change your password
      </Text>

      {/* Current Password */}
      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-3 rounded-lg">
        <TextInput
          placeholder="Enter your current password"
          placeholderTextColor="#999"
          value={currentPassword} // ✅ Fixed
          onChangeText={setCurrentPassword}
          secureTextEntry={!showCurrentPassword}
          autoCapitalize="none"
          className="w-[90%] text-white"
        />
        <TouchableOpacity
          className="w-[10%]"
          onPress={() => setShowCurrentPassword(!showCurrentPassword)}
        >
          {showCurrentPassword ? <EyeclosedIcon /> : <EyeopenIcon />}
        </TouchableOpacity>
      </View>

      {/* New Password */}
      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-3 rounded-lg">
        <TextInput
          placeholder="Enter your new password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          className="w-[90%] text-white"
        />
        <TouchableOpacity
          className="w-[10%]"
          onPress={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeclosedIcon /> : <EyeopenIcon />}
        </TouchableOpacity>
      </View>

      {/* Confirm Password */}
      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-6 rounded-lg">
        <TextInput
          placeholder="Re-enter the above password"
          placeholderTextColor="#999"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showConfirmPassword}
          autoCapitalize="none"
          className="w-[90%] text-white"
        />
        <TouchableOpacity
          className="w-[10%]"
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          {showConfirmPassword ? <EyeclosedIcon /> : <EyeopenIcon />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={handlePasswordReset}
        className="bg-blue-600 py-3 rounded-lg items-center"
      >
        <Text className="text-white font-semibold">Update Password</Text>
      </TouchableOpacity>

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

export default ForgotPasswordScreen;
