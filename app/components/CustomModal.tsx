import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Animated, { SlideInDown, SlideOutUp } from "react-native-reanimated";

interface CustomModalProps {
  visible: boolean;
  message: string;
  onClose: () => void;
  container?: React.ReactNode;
}

const CustomModal: React.FC<CustomModalProps> = ({
  visible,
  message,
  onClose,
  container,
}) => {
  return (
    <>
      {visible && (
        <Animated.View
          entering={SlideInDown}
          exiting={SlideOutUp}
          className="w-[100%] h-[100%] absolute"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.message}>{message}</Text>
              <View className="flex-row justify-between">
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>

                {container ? container : <></>}
              </View>
            </View>
          </View>
        </Animated.View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  modalContainer: {
    backgroundColor: "#333",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  message: {
    color: "white",
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },
  closeButton: {
    backgroundColor: "#ff4444",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    color: "white",
    fontSize: 16,
  },
});

export default CustomModal;
