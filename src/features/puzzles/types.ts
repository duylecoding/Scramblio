export type Difficulty = "easy" | "medium" | "hard";

export type GameMode = "daily" | "pack" | "custom";

export interface Puzzle {
  id: string;
  theme: string;
  words: string[];
  difficulty: Difficulty;
  pack: string;
  /** Optional subtitle or flavor hint */
  clue?: string;
}

export interface CustomPuzzlePayload {
  theme: string;
  words: string[];
  clue?: string;
}
