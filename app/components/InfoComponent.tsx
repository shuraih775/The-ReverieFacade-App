import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Animated, { SlideInDown, SlideOutUp } from "react-native-reanimated";

interface InfoModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  description: React.ReactNode;
}

const InfoModal: React.FC<InfoModalProps> = ({
  visible,
  onClose,
  title,
  description,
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
          <View className="flex-1 justify-center items-center">
            <View className="bg-white w-11/12 max-h-[80%] rounded-2xl p-6">
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text className="text-black text-xl font-semibold mb-4">
                  {title}
                </Text>
                {description}
              </ScrollView>
              <TouchableOpacity
                onPress={onClose}
                className="bg-black px-5 py-3 rounded-lg self-end mt-5"
              >
                <Text className="text-white text-base">Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      )}
    </>
  );
};

export default InfoModal;
