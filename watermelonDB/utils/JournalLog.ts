import { database } from "../db";
import { Q } from "@nozbe/watermelondb";
import JournalLog from "../models/JournalLog";
import type { WatermelonJournalEntry } from "../../types/Journal";
const PAGE_SIZE = 10;

/**
 * Fetches paginated journal logs from the offline WatermelonDB.
 *
 * @param lastTimestamp - The `createdAt` date of the last fetched log (used for pagination).
 * @returns An object containing:
 * - `logs`: The fetched logs mapped to `WatermelonJournalEntry`
 * - `hasMore`: Whether more logs are available
 * - `newLastTimestamp`: The `createdAt` of the last fetched log (for next query)
 */
export const getLogs = async (
  lastTimestamp: Date | null = null
): Promise<{
  logs: WatermelonJournalEntry[];
  hasMore: boolean;
  newLastTimestamp: Date | null;
}> => {
  try {
    const collection = database.get<JournalLog>("journal_logs");

    const query = lastTimestamp
      ? collection.query(
          Q.where("created_at", Q.lt(lastTimestamp.getTime())),
          Q.sortBy("created_at", Q.desc),
          Q.take(PAGE_SIZE)
        )
      : collection.query(Q.sortBy("created_at", Q.desc), Q.take(PAGE_SIZE));

    const results = await query.fetch();

    const logs: WatermelonJournalEntry[] = results.map((log) => ({
      id: log.id,
      mood: log.mood,
      theme: log.theme,
      time: log.time,
      duration: log.duration,
      workDuringDream: log.workDuringDream,
      dreamDescription: log.dreamDescription,
      isRealisable: log.isRealisable,
      realisationPath: log.realisationPath,
      createdAt: log.createdAt,
    }));

    const newLastTimestamp =
      logs.length > 0 ? logs[logs.length - 1].createdAt : null;
    const hasMore = logs.length === PAGE_SIZE;
    return { logs, hasMore, newLastTimestamp };
  } catch (error) {
    console.error("Error fetching paginated offline logs:", error);
    return { logs: [], hasMore: false, newLastTimestamp: null };
  }
};

/**
 * Saves a new dream log entry into WatermelonDB.
 *
 * @param dreamData - The journal entry data to persist locally.
 */
export const saveLog = async (dreamData: WatermelonJournalEntry) => {
  try {
    const logsCollection = database.get("journal_logs");

    await database.write(async () => {
      await logsCollection.create((record) => {
        const log = record as JournalLog;
        log.mood = dreamData.mood;
        log.theme = dreamData.theme;
        log.time = dreamData.time;
        log.duration = dreamData.duration;
        log.workDuringDream = dreamData.workDuringDream;
        log.dreamDescription = dreamData.dreamDescription;
        log.isRealisable = dreamData.isRealisable;
        log.realisationPath = dreamData.realisationPath;
        log.createdAt = dreamData.createdAt;
      });
    });
  } catch (error) {
    console.error("Error logging dream:", error);
  }
};

/**
 * Fetches all journal logs from WatermelonDB, sorted by creation date.
 *
 * @returns A list of all stored journal entries.
 */
export const getAllLogs = async (): Promise<WatermelonJournalEntry[]> => {
  try {
    const collection = database.get<JournalLog>("journal_logs");
    const results = await collection
      .query(Q.sortBy("created_at", Q.desc))
      .fetch();

    return results.map((log) => ({
      id: log.id,
      mood: log.mood,
      theme: log.theme,
      time: log.time,
      duration: log.duration,
      workDuringDream: log.workDuringDream,
      dreamDescription: log.dreamDescription,
      isRealisable: log.isRealisable,
      realisationPath: log.realisationPath,
      createdAt: log.createdAt,
    }));
  } catch (error) {
    console.error("Error fetching all offline logs:", error);
    return [];
  }
};

/**
 * Finds the most frequently occurring string in an array.
 *
 * @param arr - Array of string values (e.g., moods, themes).
 * @returns The most frequent string, or `"N/A"` if array is empty.
 */
const getMostFrequent = (arr: string[]): string => {
  const frequency: Record<string, number> = {};
  arr.forEach((item) => {
    if (!item) return;
    frequency[item] = (frequency[item] || 0) + 1;
  });
  const sorted = Object.entries(frequency).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] || "N/A";
};

/**
 * Fetches all journal logs created today (based on local device time).
 *
 * @returns A list of today's journal entries.
 */
export const getTodayLogs = async (): Promise<WatermelonJournalEntry[]> => {
  try {
    const allLogs = await getAllLogs();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allLogs.filter((log) => {
      const createdDate = log.createdAt;
      return createdDate >= today;
    });
  } catch (error) {
    console.error("Error getting today's logs:", error);
    return [];
  }
};

/**
 * Generates aggregated analytics for today's dream logs.
 *
 * @returns An object containing:
 * - `count`: Number of dreams logged today
 * - `totalDuration`: Total minutes of all dreams
 * - `frequentMood`: Most common mood
 * - `frequentTheme`: Most common theme
 * - `frequentWork`: Most common work-during-dream value
 * - `realisableDreams`: Count of dreams marked as realisable
 */
export const getTodayAnalytics = async (): Promise<{
  count: number;
  totalDuration: number;
  frequentMood: string;
  frequentTheme: string;
  frequentWork: string;
  realisableDreams: number;
}> => {
  const todayLogs = await getTodayLogs();

  const moods: string[] = [];
  const themes: string[] = [];
  const works: string[] = [];
  let realisableDreams = 0;
  let totalDuration = 0;

  todayLogs.forEach((log) => {
    if (log.mood) moods.push(log.mood);
    if (log.theme) themes.push(log.theme);
    if (log.workDuringDream) works.push(log.workDuringDream);
    totalDuration += parseInt(log.duration || "0", 10);
    if (log.isRealisable && log.isRealisable === "Yes") realisableDreams++;
  });

  return {
    count: todayLogs.length,
    totalDuration,
    frequentMood: getMostFrequent(moods),
    frequentTheme: getMostFrequent(themes),
    frequentWork: getMostFrequent(works),
    realisableDreams,
  };
};
