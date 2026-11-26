import type { GameMode, Puzzle } from "../puzzles/types";

export interface LetterTile {
  id: string;
  letter: string;
}

export type RowStatus = "editing" | "correct" | "anagram" | "miss";

export interface WordRow {
  id: string;
  tiles: LetterTile[];
  status: RowStatus;
  locked: boolean;
  solvedByHint?: boolean;
}

export type AttemptRowOutcome = "correct" | "anagram" | "miss";

export interface HintState {
  lengthsRevealed: boolean;
  revealedFirstWords: string[];
  hintsUsed: number;
}

export interface GameState {
  puzzle: Puzzle;
  mode: GameMode;
  dailyNumber?: number;
  dateKey?: string;
  rows: WordRow[];
  activeRowId: string | null;
  bank: LetterTile[];
  attempts: AttemptRowOutcome[][];
  hints: HintState;
  status: "playing" | "won";
  lastMessage: string | null;
  shakeCount: number;
  bankMissCount: number;
  lastMissedLetter: string | null;
  nextRowSeq: number;
}
