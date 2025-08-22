import React, { useEffect, useRef } from "react";
import {
  Dimensions,
  FlatList,
  View,
  StyleSheet,
  Text,
  Animated,
  Easing,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";

import OnboardingSlide from "./FeatureCard";

import OnboardingData from "../../../assets/data/Onboarding";

const numColumns = 2;
const { width, height } = Dimensions.get("window");
const itemWidth = width / numColumns;

const FeatureScreen = () => {
  const shimmerTranslate = useRef(new Animated.Value(-width)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerTranslate, {
        toValue: width,
        duration: 4000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop(); // cleanup on unmount
  }, [shimmerTranslate]);

  return (
    <View style={{ width: width }}>
      <View style={styles.glowContainer}>
        <Text style={styles.headingText}>Features</Text>
        <Animated.View
          style={[
            styles.shimmerOverlay,
            {
              transform: [{ translateX: shimmerTranslate }],
            },
          ]}
        >
          <LinearGradient
            colors={["transparent", "rgba(122, 100, 100, 0.4)", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          />
        </Animated.View>
      </View>

      <FlatList
        data={OnboardingData}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <OnboardingSlide item={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: height / 16,
    marginTop: 0,
  },
  gridItem: {
    width: itemWidth - 20,
    margin: 8,
  },
  glowContainer: {
    position: "relative",
    marginTop: 60,
    marginBottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  headingText: {
    fontSize: 28,
    color: "white",
    fontWeight: "300",
    letterSpacing: 1,
  },
  shimmerOverlay: {
    position: "absolute",
    width: width / 2,
    height: 40,
  },
  gradient: {
    flex: 1,
    width: "100%",
  },
});

export default FeatureScreen;
