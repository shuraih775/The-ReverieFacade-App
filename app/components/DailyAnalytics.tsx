import { View, Text, ScrollView } from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";
import RNPickerSelect from "react-native-picker-select";
import { useState } from "react";
import { Dimensions } from "react-native";

import type { DailyData } from "../AnalyticScreen";
import type { JournalEntry } from "@/types/Journal";

type Props = {
  data: DailyData;
};

/**
 * Subset of `JournalEntry` keys that can be used for analytics categories.
 * Only fields relevant for grouping are included.
 */
type JournalEntryKey = keyof Pick<
  JournalEntry,
  "mood" | "theme" | "time" | "workDuringDream" | "isRealisable"
>;

const screenWidth = Dimensions.get("window").width;

/**
 * Chart.js configuration for rendering daily analytics line chart.
 * Consistent dark theme with yellow highlights for clarity.
 */
const chartConfig = {
  backgroundColor: "black",
  backgroundGradientFrom: "black",
  backgroundGradientTo: "black",
  decimalPlaces: 0,
  color: () => `#ccc`,
  labelColor: () => `#ccc`,
  style: { borderRadius: 16 },
  propsForDots: { r: "6", strokeWidth: "2", stroke: "yellow" },
};

const DailyAnalytics: React.FC<Props> = ({ data }) => {
  const [selectedCategory, setSelectedCategory] =
    useState<JournalEntryKey>("theme");

  const daysOfWeek = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const weeklyDurations = Array(7).fill(0);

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
   * Aggregate total duration per day of the week.
   * Populates `weeklyDurations` in the same order as `daysOfWeek`.
   */
  for (const [day, entries] of Object.entries(data)) {
    const dayIndex = daysOfWeek.indexOf(day);
    if (dayIndex !== -1) {
      const totalDurationForDay = entries.reduce(
        (sum, entry) => sum + Number(entry.duration),
        0
      );
      weeklyDurations[dayIndex] = totalDurationForDay;
    }
  }

  /**
   * Data for the line chart showing daily durations.
   */
  const LineChartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: weeklyDurations,
        color: () => `yellow`,
        strokeWidth: 2,
      },
    ],
  };

  /**
   * Computes category-wise analytics for the week
   * (e.g., "Theme" or "Mood" breakdown).
   *
   * @param category - Which JournalEntry field to group by.
   * @returns Pie chart dataset for top 3 categories + "Others".
   */
  const countOccurrences = (category: JournalEntryKey) => {
    const counts: Record<string, number> = {};
    Object.values(data).forEach((entries) => {
      entries.forEach((entry) => {
        const key = entry[category];
        if (key) {
          counts[key] = (counts[key] || 0) + Number(entry.duration);
        }
      });
    });

    /**
     * Sorted categories by total duration (desc)
     */
    const Categories = Object.entries(counts).sort((a, b) => b[1] - a[1]);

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
    return pieChartData;
  };

  return (
    <ScrollView
      className="bg-[#1F1F1F] pb-48"
      contentContainerStyle={{
        alignItems: "center",
        justifyContent: "center",
        flexGrow: 1,
        paddingBottom: 100,
      }}
    >
      <Text className="text-3xl mb-5 mt-4  text-gray-100 font-bold">
        Daydreams (in mins)
      </Text>
      {/* Line Chart */}
      <View className="bg-black mb-8 items-center rounded-2xl p-5 w-[90%]">
        <LineChart
          data={LineChartData}
          width={screenWidth - 40}
          height={220}
          yAxisLabel=""
          yAxisSuffix="min"
          chartConfig={chartConfig}
          bezier
          fromZero
        />
      </View>
      <Text className="text-2xl text-gray-100 mt-24">
        More Detailed Analytics (Today):
      </Text>
      {/* Pie Chart Selector */}
      <View className="bg-black p-4 rounded-lg mb-5 mt-3 w-[90%]">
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
        style={{ minHeight: 200 }}
      >
        <Text className="text-3xl text-gray-200 mb-4 font-bold">
          Top {categories[selectedCategory]}
        </Text>

        {countOccurrences(selectedCategory).length > 1 ? (
          <>
            <PieChart
              data={countOccurrences(selectedCategory)}
              width={screenWidth - 30}
              height={screenWidth / 1.5}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft={(
                (screenWidth + 30 - screenWidth / 1.5) /
                2
              ).toString()}
              absolute={false}
              hasLegend={false}
            />

            <View className="pb-2">
              {countOccurrences(selectedCategory).map((item, index) => {
                const total = countOccurrences(selectedCategory).reduce(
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
export default DailyAnalytics;
