import { View, TouchableOpacity, Text, TextInput } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";

import CustomModal from "./components/CustomModal";

import Arrow from "../assets/svg-icons/leftArrow";

function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handlePasswordReset = async () => {
    const auth = getAuth();

    await sendPasswordResetEmail(auth, email)
      .then(() => {
        setModalMessage("If this email exists, a reset link will be sent.");
      })
      .catch((error) => {
        console.error(error);
        setModalMessage("Failed");
      })
      .finally(() => {
        setModalVisible(true);
      });
  };

  return (
    <View className="flex-1 bg-black px-6 pt-12">
      <TouchableOpacity onPress={() => navigation.goBack()} className="mb-6">
        <Arrow color="white" />
      </TouchableOpacity>

      <Text className="text-white text-2xl font-bold mb-6">
        Reset your password
      </Text>

      <TextInput
        placeholder="Enter your email"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        className="bg-white rounded-lg px-4 py-3 mb-4 text-black"
      />

      <TouchableOpacity
        onPress={handlePasswordReset}
        className="bg-blue-600 py-3 rounded-lg items-center"
      >
        <Text className="text-white font-semibold">Send Reset Link</Text>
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
