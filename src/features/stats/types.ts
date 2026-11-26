export interface CompletedRecord {
  puzzleId: string;
  attempts: number;
  hintsUsed: number;
  completedAt: string;
}

export interface PlayerStats {
  gamesSolved: number;
  dailyStreak: number;
  maxDailyStreak: number;
  lastDailyDateKey: string | null;
  totalAttempts: number;
  totalHintsUsed: number;
  completedPuzzles: Record<string, CompletedRecord>;
}
