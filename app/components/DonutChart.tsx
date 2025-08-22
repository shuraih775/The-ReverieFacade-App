import React, { useEffect, useRef } from "react";
import { View, Animated, TextInput, StyleSheet, Easing } from "react-native";
import Svg, { G, Circle } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedInput = Animated.createAnimatedComponent(TextInput);

type Props = {
  percentage?: number;
  radius?: number;
  strokeWidth?: number;
  duration?: number;
  color?: string;
  delay?: number;
  max?: number;
};

const DonutChart: React.FC<Props> = ({
  percentage = 75,
  radius = 60,
  strokeWidth = 10,
  duration = 1000,
  color = "#ccc",
  delay = 0,
  max = 100,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const circleRef = useRef<Circle | null>(null);
  const inputRef = useRef<TextInput | null>(null);
  const halfCircle = radius + strokeWidth;
  const circleCircumference = 2 * Math.PI * radius;

  const animation = (toValue: number) => {
    return Animated.timing(animatedValue, {
      toValue,
      duration,
      delay,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    animation(percentage);
    const listenerId = animatedValue.addListener((v) => {
      if (circleRef.current) {
        const strokeDashoffset =
          circleCircumference - (circleCircumference * v.value) / max;
        circleRef.current.setNativeProps({
          strokeDashoffset,
        });
      }

      if (inputRef?.current) {
        inputRef?.current.setNativeProps({
          text: `${Math.round(v.value)}%`,
        });
      }
    });

    return () => {
      animatedValue.removeListener(listenerId);
    };
  }, [percentage]);

  return (
    <View>
      <Svg
        width={radius * 2}
        height={radius * 2}
        viewBox={`0 0 ${halfCircle * 2} ${halfCircle * 2}`}
      >
        <G rotation="-90" origin={`${halfCircle}, ${halfCircle}`}>
          <Circle
            cy="50%"
            cx="50%"
            stroke={color}
            strokeWidth={strokeWidth}
            r={radius}
            fill="transparent"
            strokeOpacity={0.2}
          />
          <AnimatedCircle
            ref={circleRef}
            cy="50%"
            cx="50%"
            stroke={color}
            strokeWidth={strokeWidth}
            r={radius}
            fill="transparent"
            strokeDasharray={circleCircumference}
            strokeDashoffset={circleCircumference}
            strokeLinecap="round"
          />
        </G>
      </Svg>

      <AnimatedInput
        ref={inputRef}
        underlineColorAndroid="transparent"
        editable={false}
        defaultValue="0"
        style={[
          StyleSheet.absoluteFillObject,
          {
            fontSize: radius / 3,
            color: color,
            fontWeight: "bold",
            textAlign: "center",
          },
        ]}
      />
    </View>
  );
};

export default DonutChart;
