import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ViewToken,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  ZoomInEasyDown,
  ZoomOutEasyUp,
  FadeInUp,
  FadeOutDown,
  ZoomInRight,
  ZoomOutLeft,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";

import IntroScreen from "./components/OnBoarding/IntroCard";
import FeatureScreen from "./components/OnBoarding/FeaturesCard";
import SignUpScreen from "./components/OnBoarding/SignUpCard";
import FinalScreen from "./components/OnBoarding/FinalCard";

import type { RootStackParamList } from "./AppNavigator";
import type { StackNavigationProp } from "@react-navigation/stack";

type NavigationProp = StackNavigationProp<RootStackParamList, "MainApp">;

type ViewableItems = ViewToken[];

const { width } = Dimensions.get("window");
const onboardingDotsWidth = (width / 100) * 30;

const OnboardingScreens = () => {
  const navigation = useNavigation<NavigationProp>();

  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewableItems }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const scrollToNext = () => {
    if (flatListRef.current) {
      if (currentIndex < 3) {
        flatListRef.current.scrollToIndex({
          index: currentIndex + 1,
          animated: true,
        });
      } else {
        handleDone();
      }
    }
  };

  const handleDone = () => {
    AsyncStorage.setItem("onboardingComplete", "true");
    navigation.replace("MainApp");
  };

  const skipOnboarding = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({ index: 3, animated: true });
    }
  };

  const renderItem = ({ index }: { index: number }) => {
    switch (index) {
      case 0:
        return <IntroScreen />;
      case 1:
        return <FeatureScreen />;
      case 2:
        return <SignUpScreen />;
      case 3:
        return <FinalScreen />;
      default:
        return <IntroScreen />;
    }
  };

  type OnboardingProps = { totalSteps: number; currentStep: number };
  const OnboardingDots: React.FC<OnboardingProps> = ({
    totalSteps,
    currentStep,
  }) => (
    <View
      style={{
        flexDirection: "row",
        gap: 8,
        marginBottom: "30%",
        marginLeft: "auto",
        marginRight: "auto",
        width: onboardingDotsWidth,
        alignSelf: "center",
      }}
    >
      {Array.from({ length: totalSteps }).map((_, index) => {
        const isActive = index === currentStep;
        return (
          <View
            key={index}
            style={{
              width: isActive ? "14%" : "4.5%",
              height: 8,
              borderRadius: 4,
              backgroundColor: isActive ? "#22C55E" : "#bbb",
            }}
          />
        );
      })}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#1F1F1F" }}>
      <Animated.FlatList
        data={[0, 1, 2, 3]}
        keyExtractor={(item) => item.toString()}
        ref={flatListRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <OnboardingDots totalSteps={4} currentStep={currentIndex} />

      <View
        style={{
          position: "absolute",
          bottom: 40,
          width: "100%",
          flexDirection: "row",
          justifyContent:
            currentIndex === 0
              ? "flex-end"
              : currentIndex === 3
                ? "center"
                : "space-between",
          paddingHorizontal: 24,
        }}
      >
        {currentIndex > 0 && currentIndex < 3 && (
          <Animated.View exiting={ZoomOutEasyUp} entering={ZoomInEasyDown}>
            <TouchableOpacity
              className="rounded-lg px-14 py-2 border border-white"
              onPress={skipOnboarding}
            >
              <Text className="text-white text-xl font-bold">Skip</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {currentIndex < 3 ? (
          <Animated.View exiting={ZoomOutLeft} entering={ZoomInRight}>
            <TouchableOpacity
              className="rounded-lg px-14 py-2 bg-white"
              onPress={scrollToNext}
            >
              <Text className="text-[#1f1f1f] text-xl font-bold">Next</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View
            exiting={FadeOutDown.springify().damping(80).stiffness(200)}
            entering={FadeInUp.springify().damping(80).stiffness(200)}
            className="w-[90%]"
          >
            <TouchableOpacity
              className=" text-white bg-green-500 rounded-lg border border-gray-200 mx-auto p-3 px-10"
              onPress={handleDone}
            >
              <Text className="text-white text-xl font-bold text-center">
                Get Started!
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
};

export default OnboardingScreens;
