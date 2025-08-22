import type { LottieViewProps } from "lottie-react-native";

export interface FeatureSlide {
  id: string;
  title: string;
  description: string;
  animation: LottieViewProps["source"];
}

const OnboardingData: FeatureSlide[] = [
  {
    id: "1",
    title: "Offline Journaling",
    description: "Enable Offline Mode in the menu to keep data on your phone.",
    animation: require("../lottie-animations/writing.json"),
  },
  {
    id: "2",
    title: "Adaptive Reminders",
    description: "Smart nudges to help you refocus.",
    animation: require("../lottie-animations/Alarm Clock.json"),
  },
  {
    id: "3",
    title: "Detailed Analytics",
    description: "See patterns across days, weeks, and months.",
    animation: require("../lottie-animations/Chart Diagram.json"),
  },
  {
    id: "4",
    title: "Private & Secure",
    description: "We keep your data safe and protected.",
    animation: require("../lottie-animations/Locked Icon.json"),
  },
];

export default OnboardingData;
