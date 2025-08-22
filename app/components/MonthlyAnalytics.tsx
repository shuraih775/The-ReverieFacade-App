import { useState } from "react";
import { PieChart } from "react-native-chart-kit";
import { View, Text, ScrollView } from "react-native";
import RNPickerSelect from "react-native-picker-select";
import { Dimensions } from "react-native";

import type { MonthlyData } from "../AnalyticScreen";
import type { JournalEntry } from "@/types/Journal";

const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height;

type Props = {
  data: MonthlyData;
};

/**
 * Subset of `JournalEntry` keys that can be used for analytics categories.
 * Only fields relevant for grouping are included.
 */
type JournalEntryKey = keyof Pick<
  JournalEntry,
  "mood" | "theme" | "time" | "workDuringDream" | "isRealisable"
>;

const MonthlyAnalytics: React.FC<Props> = ({ data }) => {
  // Bar chart maximum height
  const maxHeight = screenHeight / 5.5;

  // Default selected month = current month
  const [selectedMonth, setSelectedMonth] = useState(
    (new Date().getMonth() + 1).toString()
  );
  const [selectedCategory, setSelectedCategory] =
    useState<JournalEntryKey>("theme");

  const monthList = [
    { label: "Jan", value: "1" },
    { label: "Feb", value: "2" },
    { label: "Mar", value: "3" },
    { label: "Apr", value: "4" },
    { label: "May", value: "5" },
    { label: "Jun", value: "6" },
    { label: "Jul", value: "7" },
    { label: "Aug", value: "8" },
    { label: "Sep", value: "9" },
    { label: "Oct", value: "10" },
    { label: "Nov", value: "11" },
    { label: "Dec", value: "12" },
  ];

  /**
   * Aggregate total duration for each month (Jan–Dec).
   * Output: [duration in Jan, duration in Feb, ...]
   */
  const monthlyData = Array(12).fill(0);
  for (let month = 1; month <= 12; month++) {
    const monthString = month.toString();
    if (data[monthString]) {
      data[monthString].forEach((entry: JournalEntry) => {
        monthlyData[parseFloat(monthString) - 1] += Number(entry.duration);
      });
    }
  }

  // Normalize bar heights relative to maximum month duration
  const monthlyValues = Object.values(monthlyData);
  const maxData = Math.max(...monthlyValues);
  const heights = Array(12).fill(0);
  monthlyValues.forEach((value, index) => {
    heights[index] = value !== 0 ? (value / maxData) * maxHeight : 0;
  });

  /**
   * Map of analytics categories (internal key → display label)
   */
  const categories: Record<string, string> = {
    theme: "Theme",
    workDuringDream: "Work During Dream",
    mood: "Mood",
    time: "Time",
    isRealisable: "Realisability",
  };

  /**
   * Total duration count per category within the selected month.
   * Example output: { "Happy": 120, "Sad": 60, "Other": 30 }
   */
  const categoryCounts: Record<string, number> = {};
  if (data[selectedMonth]) {
    data[selectedMonth].forEach((item: JournalEntry) => {
      const category = item[selectedCategory] || "Other";
      categoryCounts[category] =
        (categoryCounts[category] || 0) + Number(item.duration);
    });
  }

  /**
   * Sorted categories by total duration (desc)
   */
  const Categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  // Top 3 categories get individual slices in pie chart
  const top3Categories = Categories.slice(0, 3);

  // Remaining categories are grouped as "Others"
  const otherCategories = Categories.slice(3);
  const othersDuration = otherCategories.reduce(
    (sum, [, duration]) => sum + duration,
    0
  );

  const colors = ["#FFFF00", "#008080", "#FA8072", "#DC143C"];
  const pieChartData = [
    ...top3Categories.map(([category, duration], index) => ({
      name: category,
      population: duration,
      color: colors[index % colors.length],
      legendFontColor: "#ccc",
      legendFontSize: 14,
    })),
    {
      name: "Others",
      population: othersDuration,
      color: colors[3],
      legendFontColor: "#ccc",
      legendFontSize: 14,
    },
  ];

  return (
    <ScrollView
      className="m-0 bg-[#1F1F1F] pt-5 pb-48"
      contentContainerStyle={{
        alignItems: "center",
        justifyContent: "center",
        flexGrow: 1,
        paddingBottom: 100,
      }}
    >
      {/* Monthly Bar Chart */}
      <View
        className="bg-black p-5 rounded-2xl"
        style={{ width: screenWidth - 30 }}
      >
        <Text className="text-xl text-gray-100 font-bold mb-5">
          Daydreams (in mins)
        </Text>
        <View
          className="bg-[#1f1f1f] border-b border-b-black w-full justify-center text-center rounded-t-lg pt-7 pl-2 relative mb-0 pb-0"
          style={{ height: maxHeight + 30 }}
        >
          {[5, 4, 3, 2, 1].map((level) => (
            <Text
              key={level}
              className="absolute  text-[gray] overflow-hidden"
              numberOfLines={1}
              ellipsizeMode="clip"
              style={{
                bottom: Math.round(maxHeight / 5) * level - 3,
                fontSize: 10,
                color: "white",
                left: "1.5%",
              }}
            >
              <Text className=" w-[10%]">
                {Math.round((maxData / 5) * level)}
              </Text>{" "}
              <Text numberOfLines={1} ellipsizeMode="clip" className="w-[90%]">
                {" -".repeat(Math.round(screenWidth - 30))}
              </Text>
            </Text>
          ))}
          <View className="flex-row justify-between w-full px-10 py-0 absolute bottom-0">
            {heights.map((height, index) => (
              <View
                key={index}
                className="py-0 my-0 rounded-t-lg w-[.48rem]"
                style={{ height, backgroundColor: "yellow" }}
              ></View>
            ))}
          </View>
        </View>

        {/* Month Labels */}
        <View className="bg-[#1f1f1f] flex-row justify-between w-full rounded-b-lg p-3 px-11 mt-0">
          {monthList.map((month, index) => (
            <Text
              key={index}
              className="text-[.48rem]"
              style={{ textAlign: "center", marginTop: 1, color: "white" }}
            >
              {month.label}
            </Text>
          ))}
        </View>
      </View>

      <Text className="text-2xl text-gray-100 mt-24">
        More Detailed Analytics:
      </Text>
      {/* Month Selector */}
      <View className="bg-black mt-3 rounded-lg mb-3 w-[90%]">
        <Text className="text-gray-200 font-bold text-center text-lg mt-5 ">
          Select Month:
        </Text>
        <RNPickerSelect
          value={selectedMonth}
          onValueChange={(itemValue) => setSelectedMonth(itemValue)}
          items={monthList}
          style={{
            inputIOS: {
              color: "#ccc",
              padding: 10,
              margin: 10,
              backgroundColor: "#1f1f1f",
              borderRadius: 5,
              textAlign: "center",
            },
            inputAndroid: {
              color: "#ccc",
              padding: 10,
              margin: 10,
              backgroundColor: "#1f1f1f",
              borderRadius: 5,
              textAlign: "center",
            },
          }}
        />
      </View>
      {/* Pie Chart Selector */}
      <View className="bg-black p-4 rounded-lg mb-3  w-[90%]">
        <Text className="text-lg text-center text-gray-200 font-bold mb-2">
          Most Frequent
        </Text>
        <RNPickerSelect
          onValueChange={(value) => setSelectedCategory(value)}
          items={[
            { label: "Theme", value: "theme" },
            { label: "Work During Dream", value: "workDuringDream" },
            { label: "Mood", value: "mood" },
            { label: "Time", value: "time" },
            { label: "Realisability", value: "isRealisable" },
          ]}
          value={selectedCategory}
          style={{
            inputIOS: {
              color: "#ccc",
              padding: 10,
              backgroundColor: "#1f1f1f",
              borderRadius: 5,
              textAlign: "center",
            },
            inputAndroid: {
              color: "#ccc",
              padding: 10,
              backgroundColor: "#1f1f1f",
              borderRadius: 5,
              textAlign: "center",
            },
          }}
        />
      </View>

      {/* Pie Chart for Top 3 Categories */}
      <View
        className="bg-zinc-900 shadow-lg shadow-amber-200 mb-10 items-center rounded-lg p-5 w-[90%]"
        style={{ minHeight: 300 }}
      >
        <Text className="text-3xl text-gray-200 mb-4 font-bold">
          Top {categories[selectedCategory]}
        </Text>

        {pieChartData.length > 1 ? (
          <>
            <PieChart
              data={pieChartData}
              width={screenWidth - 30}
              height={screenWidth / 1.5}
              chartConfig={{
                backgroundColor: "#fff",
                color: (opacity = 1) => `rgba(26, 255, 146, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft={(
                (screenWidth + 30 - screenWidth / 1.5) /
                2
              ).toString()}
              hasLegend={false}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
            <View className="pb-2">
              {pieChartData.map((item, index) => {
                const total = pieChartData.reduce(
                  (sum, entry) => sum + entry.population,
                  0
                );
                const percentage = ((item.population / total) * 100).toFixed(1); // 1 decimal place
                return (
                  <View key={index} className="flex-row items-center mb-2">
                    <View
                      style={{
                        width: 14,
                        height: 14,
                        backgroundColor: item.color,
                        marginRight: 8,
                        borderRadius: 3,
                      }}
                    />
                    <Text className="text-gray-300">
                      {item.name}
                      {"  "}[{percentage}%]
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <Text className="text-gray-400">No data Available</Text>
        )}
      </View>
    </ScrollView>
  );
};

export default MonthlyAnalytics;
