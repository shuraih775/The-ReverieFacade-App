import { Timestamp } from "firebase/firestore";

export interface JournalEntry {
  userId?: string;
  id?: string;
  createdAt: Timestamp | Date;
  dreamDescription: string;
  duration: string;
  mood: string;
  theme: string;
  time: string;
  workDuringDream: string;
  isRealisable: string;
  realisationPath: string;
}

export interface FirestoreJournalEntry extends Omit<JournalEntry, "createdAt"> {
  createdAt: Timestamp;
}

export interface WatermelonJournalEntry
  extends Omit<JournalEntry, "createdAt"> {
  createdAt: Date;
}
