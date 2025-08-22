import { Text, ScrollView, View } from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";
import RNPickerSelect from "react-native-picker-select";
import { Dimensions } from "react-native";
import React, { useState } from "react";

import type { WeeklyData } from "../AnalyticScreen";
import type { JournalEntry } from "@/types/Journal";

const screenWidth = Dimensions.get("window").width;
type Props = {
  data: WeeklyData;
};

/**
 * Subset of `JournalEntry` keys that can be used for analytics categories.
 * Only fields relevant for grouping are included.
 */
type JournalEntryKey = keyof Pick<
  JournalEntry,
  "mood" | "theme" | "time" | "workDuringDream" | "isRealisable"
>;

const WeeklyAnalytics: React.FC<Props> = ({ data }) => {
  const [selectedCategory, setSelectedCategory] =
    useState<JournalEntryKey>("theme");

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

  const weekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"];
  const weekData = Array(4).fill(0);

  /**
   * Populate `weekData` with the total duration of entries
   * for each respective week, if available in `data`.
   */
  for (let i = 0; i < weekLabels.length; i++) {
    const week = weekLabels[i];
    if (data[week]) {
      weekData[i] = Number(data[week].totalDuration);
    }
  }

  /**
   * Category-wise accumulation of durations.
   * Example: If selectedCategory is "mood", this will count
   * how many minutes were spent in each mood across all weeks.
   */
  const categoryCounts: Record<string, number> = {};
  Object.keys(data).forEach((week) => {
    data[week].entries.forEach((entry) => {
      const key = entry[selectedCategory] || "Other";
      categoryCounts[key] = (categoryCounts[key] || 0) + Number(entry.duration);
    });
  });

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
      className="m-0  bg-[#1F1F1F] pt-5 pb-48"
      contentContainerStyle={{
        alignItems: "center",
        justifyContent: "center",
        flexGrow: 1,
        paddingBottom: 100,
      }}
    >
      {/* Bar Chart */}
      <Text className="text-3xl mb-4 font-bold text-white">
        Daydreams (in mins)
      </Text>
      <BarChart
        data={{
          labels: weekLabels,
          datasets: [{ data: weekData, color: () => "#007bff" }],
        }}
        width={screenWidth - 40}
        height={220}
        yAxisSuffix="min"
        yAxisLabel=""
        chartConfig={{
          backgroundColor: "black",
          backgroundGradientFrom: "black",
          backgroundGradientTo: "black",
          decimalPlaces: 0,
          color: () => `yellow`,
          labelColor: () => `white`,
          style: { borderRadius: 16 },
          propsForDots: { r: "6", strokeWidth: "2", stroke: "#ccc" },
        }}
        style={{ marginVertical: 10, borderRadius: 16 }}
      />
      <Text className="text-2xl text-gray-100 mt-24">
        More Detailed Analytics (This week):
      </Text>

      {/* Pie Chart Selector */}
      <View className="bg-black p-4 rounded-lg mb-5 mt-3  w-[90%]">
        <Text className="text-lg text-gray-200 text-center font-bold mb-2">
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

      {/* Pie Chart with Top 3 Categories */}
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
              width={screenWidth - 40}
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
              absolute={false}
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

export default WeeklyAnalytics;
