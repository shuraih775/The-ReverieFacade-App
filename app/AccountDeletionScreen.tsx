import { useNavigation } from "@react-navigation/native";
import {
  getAuth,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { useState } from "react";
import { View, TouchableOpacity, Text, TextInput } from "react-native";

import CustomModal from "./components/CustomModal";

import EyeclosedIcon from "../assets/svg-icons/eyeclosed";
import EyeopenIcon from "../assets/svg-icons/eyeopen";
import Arrow from "../assets/svg-icons/leftArrow";

import type { RootStackParamList } from "./AppNavigator";
import type { StackNavigationProp } from "@react-navigation/stack";

type NavigationProp = StackNavigationProp<RootStackParamList, "MainApp">;

function AccountDeletionScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handleDeleteAccount = async () => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user?.email) {
      setModalMessage("No user logged in or email missing.");
      setModalVisible(true);

      return;
    }

    const credential = EmailAuthProvider.credential(
      user.email,
      currentPassword
    );

    try {
      await reauthenticateWithCredential(user, credential);
      await deleteUser(user);
      setModalMessage("Your account has been deleted.");
      navigation.reset({ index: 0, routes: [{ name: "MainApp" }] });
    } catch (error) {
      console.error(error);
      setModalMessage("Failed to delete account.");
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
        Delete Your Account
      </Text>

      <View className="border p-3 rounded flex-row items-center bg-gray-800 mb-6 rounded-lg">
        <TextInput
          placeholder="Enter your current password"
          placeholderTextColor="#999"
          value={currentPassword}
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

      <TouchableOpacity
        onPress={handleDeleteAccount}
        className="bg-red-600 py-3 rounded-lg items-center"
      >
        <Text className="text-white font-semibold">Delete Account</Text>
      </TouchableOpacity>

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

export default AccountDeletionScreen;
