import {
  openDatabaseAsync,
  type SQLiteDatabase,
} from "expo-sqlite";

export type HealthEntry = {
  id: number;
  date: string;
  calories: number;
  sleep: number;
  workout: number;
};

const dbPromise: Promise<SQLiteDatabase> = openDatabaseAsync("health.db");

export const initHealthTable = async (): Promise<void> => {
  const db = await dbPromise;
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS health_entries (
      id INTEGER PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      calories REAL NOT NULL,
      sleep REAL NOT NULL,
      workout REAL NOT NULL
    );
  `);
};

export const insertHealthEntry = async (
  entry: Omit<HealthEntry, "id">
): Promise<number> => {
  const db = await dbPromise;
  const result = await db.runAsync(
    "INSERT INTO health_entries (date, calories, sleep, workout) VALUES (?, ?, ?, ?);",
    entry.date,
    entry.calories,
    entry.sleep,
    entry.workout
  );
  return result.lastInsertRowId ?? 0;
};

export const getHealthEntries = async (): Promise<HealthEntry[]> => {
  const db = await dbPromise;
  const rows = await db.getAllAsync<HealthEntry>(
    "SELECT * FROM health_entries ORDER BY date DESC;"
  );
  return rows;
};

export const deleteHealthEntry = async (id: number): Promise<void> => {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM health_entries WHERE id = ?;", id);
};
