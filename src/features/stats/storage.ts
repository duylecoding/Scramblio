import { getPreviousDateKey } from "../puzzles/daily";
import type { GameMode } from "../puzzles/types";
import type { PlayerStats } from "./types";

const STATS_STORAGE_KEY = "scramblio_stats_v2";

export function createEmptyStats(): PlayerStats {
  return {
    gamesSolved: 0,
    dailyStreak: 0,
    maxDailyStreak: 0,
    lastDailyDateKey: null,
    totalAttempts: 0,
    totalHintsUsed: 0,
    completedPuzzles: {},
  };
}

export function loadStats(): PlayerStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return createEmptyStats();
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...createEmptyStats(),
      ...parsed,
      completedPuzzles: parsed.completedPuzzles ?? {},
    };
  } catch {
    return createEmptyStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function recordPuzzleWin(
  current: PlayerStats,
  params: {
    puzzleId: string;
    mode: GameMode;
    dateKey?: string;
    attempts: number;
    hintsUsed: number;
  }
): PlayerStats {
  const alreadyCompleted = Boolean(current.completedPuzzles[params.puzzleId]);
  const updatedCompleted = {
    ...current.completedPuzzles,
    [params.puzzleId]: {
      puzzleId: params.puzzleId,
      attempts: Math.max(1, params.attempts),
      hintsUsed: params.hintsUsed,
      completedAt: new Date().toISOString(),
    },
  };

  if (alreadyCompleted) {
    return { ...current, completedPuzzles: updatedCompleted };
  }

  let dailyStreak = current.dailyStreak;
  let maxDailyStreak = current.maxDailyStreak;
  let lastDailyDateKey = current.lastDailyDateKey;

  if (params.mode === "daily" && params.dateKey) {
    if (lastDailyDateKey === params.dateKey) {
      // Already counted today
    } else if (
      lastDailyDateKey &&
      lastDailyDateKey === getPreviousDateKey(params.dateKey)
    ) {
      dailyStreak += 1;
    } else {
      dailyStreak = 1;
    }
    maxDailyStreak = Math.max(maxDailyStreak, dailyStreak);
    lastDailyDateKey = params.dateKey;
  }

  return {
    gamesSolved: current.gamesSolved + 1,
    dailyStreak,
    maxDailyStreak,
    lastDailyDateKey,
    totalAttempts: current.totalAttempts + Math.max(1, params.attempts),
    totalHintsUsed: current.totalHintsUsed + params.hintsUsed,
    completedPuzzles: updatedCompleted,
  };
}
