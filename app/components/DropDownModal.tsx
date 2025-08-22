import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  LayoutAnimationConfig,
} from "react-native-reanimated";

interface Option {
  label: string;
  value: string;
}

interface CustomDropdownProps {
  data: Option[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  data,
  selectedValue,
  onValueChange,
  placeholder = "Select an option",
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedLabel =
    data.find((item) => item.value === selectedValue)?.label || placeholder;
  const isPlaceholder = selectedLabel === placeholder;

  const rotation = useSharedValue(0);
  const height = useSharedValue(0);
  const opacity = useSharedValue(0);

  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
      width: "10%",
    };
  });

  const animatedModalStyle = useAnimatedStyle(() => {
    return {
      height: height.value,
      opacity: opacity.value,
      overflow: "hidden",
    };
  });

  useEffect(() => {
    rotation.value = withTiming(modalVisible ? 0 : 180, {
      duration: 500,
      easing: Easing.out(Easing.ease),
    });
    if (modalVisible) {
      height.value = withTiming(250, {
        duration: 500,
        easing: Easing.out(Easing.ease),
      });
      opacity.value = withTiming(1, { duration: 300 });
    } else {
      height.value = withTiming(0, {
        duration: 500,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [modalVisible]);

  return (
    <LayoutAnimationConfig skipEntering>
      <TouchableOpacity
        style={styles.dropdownContainer}
        onPress={() => setModalVisible(!modalVisible)}
      >
        <Text
          style={{
            color: isPlaceholder ? "gray" : "#fff",
            width: "90%",
            overflow: "hidden",
          }}
        >
          {selectedLabel}
        </Text>
        <Animated.View style={animatedIconStyle}>
          <Ionicons name="chevron-up-sharp" size={18} color="#aaa" />
        </Animated.View>
      </TouchableOpacity>

      {
        <Animated.View
          style={[{ backgroundColor: "rgba(0,0,0,0.4)" }, animatedModalStyle]}
        >
          <View style={styles.modalContent}>
            {/* <Text className="text-white text-md text-center border-b border-white py-4"> {placeholder}</Text> */}
            <Animated.ScrollView
              style={{ flexGrow: 1 }}
              contentContainerStyle={{ paddingBottom: 40 }}
              // showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
            >
              {data.map((item, index) => {
                return (
                  <TouchableOpacity
                    style={styles.optionItem}
                    key={index}
                    onPress={() => {
                      onValueChange(item.value);
                      setModalVisible(false);
                    }}
                  >
                    <Text style={styles.optionText}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </Animated.ScrollView>
          </View>
        </Animated.View>
      }
    </LayoutAnimationConfig>
  );
};

const styles = StyleSheet.create({
  dropdownContainer: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#1f1f1f",
    justifyContent: "space-between",
    flexDirection: "row",
  },
  selectedText: {
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContent: {
    // maxHeight:'70%',
    marginHorizontal: 30,
    // backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 10,
    // paddingHorizontal:10,
  },
  optionItem: {
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  optionText: {
    fontSize: 14,
    color: "#ccc",
  },
});

export default CustomDropdown;
