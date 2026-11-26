import { PUZZLE_CATALOG } from "./catalog";
import type { Puzzle } from "./types";

const EPOCH_UTC_MS = Date.UTC(2025, 0, 1);
const MS_PER_DAY = 86_400_000;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyNumber(date: Date = new Date()): number {
  const localMidnightUtc = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.floor((localMidnightUtc - EPOCH_UTC_MS) / MS_PER_DAY);
  return Math.max(1, diffDays + 1);
}

export interface DailyPuzzleInfo {
  puzzle: Puzzle;
  dateKey: string;
  dailyNumber: number;
  seed: number;
}

export function getDailyPuzzle(date: Date = new Date()): DailyPuzzleInfo {
  const dateKey = getLocalDateKey(date);
  const dailyNumber = getDailyNumber(date);
  const base = PUZZLE_CATALOG[(dailyNumber - 1) % PUZZLE_CATALOG.length];
  return {
    puzzle: {
      ...base,
      id: `daily-${dateKey}`,
    },
    dateKey,
    dailyNumber,
    seed: dailyNumber * 2654435761,
  };
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const prev = new Date(y, m - 1, d - 1);
  return getLocalDateKey(prev);
}
