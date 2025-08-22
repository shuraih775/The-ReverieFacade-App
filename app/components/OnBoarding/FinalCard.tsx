import React from "react";
import { View, Text, Dimensions, ScrollView } from "react-native";

const screenWidth = Dimensions.get("window").width;

export default function IntroScreen() {
  return (
    <ScrollView
      contentContainerStyle={{
        width: screenWidth,
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 50,
        paddingHorizontal: 10,
      }}
      className=" bg-[#1f1f1f]"
    >
      <Text className="text-white text-3xl font-bold text-center mb-5">
        You&apos;re All Set
      </Text>

      <Text className="text-gray-300 text-base text-center leading-7 mb-6 tracking-wide">
        The goal of this app isn&apos;t to suppress your daydreams, but to
        gently redirect them — from fantasy to future reality.
        {"\n\n"}
        Your ability to vividly imagine is a gift, not a curse. Every great
        achiever wins twice: once in the mind, and once in reality.
        {"\n\n"}
        You don&apos;t suffer from compulsive daydreaming — you have the ability
        to dream and deeply feel what you dream. Let&apos;s use that to build
        the life you truly want.
      </Text>

      <Text className="text-gray-200 text-lg text-center font-medium mb-4">
        Welcome to your compulsion-free world. Here&apos;s what you can do right
        away:
      </Text>

      <View className="space-y-3 w-full mt-2">
        <Text className="text-gray-300 text-base">
          • <Text className="text-white font-medium">Journal your dreams</Text>
        </Text>
        <Text className="text-gray-300 text-base">
          • <Text className="text-white font-medium">Set timely reminders</Text>{" "}
          to stay on track
        </Text>
      </View>
    </ScrollView>
  );
}
