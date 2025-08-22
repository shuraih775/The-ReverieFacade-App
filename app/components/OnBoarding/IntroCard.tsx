import React, { useEffect, useRef, useState } from "react";
import { View, Text, Image, Animated, Easing, Dimensions } from "react-native";
import LottieView from "lottie-react-native";

const widthAdj = Dimensions.get("window").width;

export default function IntroScreen() {
  const [showLogo, setShowLogo] = useState(false);
  const waveAnim = useRef(new Animated.Value(1)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Play the wave animation for 2 seconds, then hide
    const timeout = setTimeout(() => {
      Animated.timing(waveAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        setShowLogo(true);
        // Animate logo scale in
        Animated.timing(logoAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
      });
    }, 2000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View
      style={{ width: widthAdj }}
      className="flex-1 bg-[#1f1f1f] px-6 justify-center items-center"
    >
      <View className="h-28 w-full mb-10 justify-center items-center">
        {/* Waving hand Lottie animation */}
        {!showLogo && (
          <Animated.View style={{ transform: [{ scale: waveAnim }] }}>
            <LottieView
              source={require("../../../assets/lottie-animations/Hi hand!.json")}
              autoPlay
              loop={false}
              style={{ width: 100, height: 100 }}
            />
          </Animated.View>
        )}

        {/* Logo appears after Lottie disappears */}
        {showLogo && (
          <Animated.View style={{ transform: [{ scale: logoAnim }] }}>
            <Image
              source={require("../../../assets/images/logo.png")}
              style={{ width: 100, height: 100, borderRadius: 12 }}
            />
          </Animated.View>
        )}
      </View>

      <View style={{ width: Dimensions.get("window").width * 0.9 }}>
        <Text className="text-white text-4xl font-bold text-center mb-4">
          Welcome to ReverieFacade
        </Text>
        <Text className="text-gray-300 text-lg text-center leading-relaxed">
          Take control of your dreams. One journal at a time.
        </Text>
      </View>
    </View>
  );
}
