import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import LottieView, { LottieViewProps } from "lottie-react-native";

const { height } = Dimensions.get("window");

type itemType = {
  id: string;
  title: string;
  description: string;
  animation: LottieViewProps["source"];
};

type Props = {
  item: itemType;
};

export default function OnboardingSlide({ item }: Props) {
  return (
    <View
      className={`bg-[#1f1f1f] rounded-xl p-2 items-center justify-start `}
      style={styles.card}
    >
      <LottieView
        source={item.animation}
        autoPlay
        loop
        style={styles.animation}
      />
      <Text className="text-lg text-[#ffffff] font-bold text-center mb-2">
        {item.title}
      </Text>
      <Text className="text-md text-[#cccccc] text-center overflow-scroll">
        {item.description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: height / 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    overflow: "hidden",
  },
  animation: {
    width: 64,
    height: 64,
    marginBottom: 12,
  },
});
