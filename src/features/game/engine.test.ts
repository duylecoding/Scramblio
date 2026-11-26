import { describe, expect, it } from "vitest";
import type { Puzzle } from "../puzzles/types";
import {
  addRow,
  backspaceActiveRow,
  clearOrRemoveRow,
  createInitialGameState,
  placeLetterByChar,
  submitBoard,
} from "./engine";
import {
  revealFirstLetterHint,
  revealLengthsHint,
  solveOneWordHint,
} from "./hints";
import type { GameState } from "./types";

const SAMPLE_PUZZLE: Puzzle = {
  id: "test-sample",
  theme: "Test Theme",
  words: ["tree", "cane", "star"],
  difficulty: "easy",
  pack: "Test",
};

function typeWord(state: GameState, word: string): GameState {
  let next = state;
  for (const ch of word) {
    next = placeLetterByChar(next, ch).state;
  }
  return next;
}

function countAllLetters(state: GameState): number {
  const rowTiles = state.rows.reduce((sum, r) => sum + r.tiles.length, 0);
  return state.bank.length + rowTiles;
}

describe("game engine", () => {
  it("conserves every letter across bank, placement, removal, and backspace", () => {
    let state = createInitialGameState(SAMPLE_PUZZLE, "pack", { seed: 42 });
    const total = SAMPLE_PUZZLE.words.join("").length;
    expect(countAllLetters(state)).toBe(total);

    state = typeWord(state, "tree");
    state = addRow(state);
    state = typeWord(state, "ca");
    expect(countAllLetters(state)).toBe(total);

    // Clear second row -> letters return to bank and extra row is removed
    const secondRowId = state.rows[1].id;
    state = clearOrRemoveRow(state, secondRowId);
    expect(state.rows).toHaveLength(1);
    expect(countAllLetters(state)).toBe(total);

    // Backspace pops last letter from active row
    state = backspaceActiveRow(state);
    expect(state.rows[0].tiles.map((t) => t.letter).join("")).toBe("tre");
    expect(countAllLetters(state)).toBe(total);
  });

  it("rejects missing letters and tracks bankMissCount for shake feedback", () => {
    const state = createInitialGameState(SAMPLE_PUZZLE, "pack", { seed: 42 });
    const res = placeLetterByChar(state, "z");
    expect(res.found).toBe(false);
    expect(res.state.bankMissCount).toBe(1);
    expect(res.state.lastMissedLetter).toBe("Z");
    expect(res.state.rows[0].tiles).toHaveLength(0);
    expect(res.state.bank).toHaveLength(state.bank.length);

    // Valid letter clears lastMissedLetter
    const valid = placeLetterByChar(res.state, "t");
    expect(valid.found).toBe(true);
    expect(valid.state.lastMissedLetter).toBeNull();
  });

  it("blocks submit if bank still has unplaced letters", () => {
    let state = createInitialGameState(SAMPLE_PUZZLE, "pack", { seed: 10 });
    state = typeWord(state, "tree");
    const submitted = submitBoard(state);
    expect(submitted.attempts).toHaveLength(0);
    expect(submitted.status).toBe("playing");
    expect(submitted.lastMessage).toMatch(/remaining/i);
  });

  it("evaluates exact matches, anagrams, and misses on full-board submit", () => {
    let state = createInitialGameState(SAMPLE_PUZZLE, "pack", { seed: 7 });
    // Row 1: exact match ("star"), Row 2: anagram of "cane" ("acne"), Row 3: exact ("tree")
    state = typeWord(state, "star");
    state = addRow(state);
    state = typeWord(state, "acne");
    state = addRow(state);
    state = typeWord(state, "tree");

    expect(state.bank).toHaveLength(0);
    state = submitBoard(state);

    expect(state.status).toBe("playing");
    expect(state.attempts).toEqual([["correct", "correct", "anagram"]]);
    expect(state.rows[0].status).toBe("correct");
    expect(state.rows[0].locked).toBe(true);
    expect(state.rows[1].status).toBe("anagram");
    expect(state.rows[1].locked).toBe(false);
    expect(state.rows[2].status).toBe("correct");
    expect(state.rows[2].locked).toBe(true);

    // Fix the anagram row and submit to win
    state = clearOrRemoveRow(state, state.rows[1].id);
    state = typeWord(state, "cane");
    state = submitBoard(state);

    expect(state.status).toBe("won");
    expect(state.attempts).toHaveLength(2);
    expect(state.attempts[1]).toEqual(["correct", "correct", "correct"]);
  });

  it("supports progressive hints and solves words by pulling letters cleanly", () => {
    let state = createInitialGameState(SAMPLE_PUZZLE, "pack", { seed: 99 });
    const total = SAMPLE_PUZZLE.words.join("").length;

    // Place some letters onto an unlocked row so solveOneWordHint must pull from both bank & row
    state = typeWord(state, "trc");
    state = revealLengthsHint(state);
    state = revealFirstLetterHint(state);
    expect(state.hints.lengthsRevealed).toBe(true);
    expect(state.hints.revealedFirstWords).toHaveLength(1);

    state = solveOneWordHint(state);
    expect(state.rows.some((r) => r.locked && r.solvedByHint)).toBe(true);
    expect(countAllLetters(state)).toBe(total);
    expect(state.hints.hintsUsed).toBe(3);

    // Solve the remaining 2 words via hint -> should transition to won
    state = solveOneWordHint(state);
    state = solveOneWordHint(state);
    expect(state.status).toBe("won");
    expect(state.bank).toHaveLength(0);
    expect(countAllLetters(state)).toBe(total);
  });
});
