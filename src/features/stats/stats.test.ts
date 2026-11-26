import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../game/engine";
import { formatShareText } from "./shareText";
import { createEmptyStats, recordPuzzleWin } from "./storage";

describe("stats & streak tracking", () => {
  it("increments daily streak on consecutive days and resets on gaps", () => {
    let stats = createEmptyStats();
    stats = recordPuzzleWin(stats, {
      puzzleId: "daily-2026-05-10",
      mode: "daily",
      dateKey: "2026-05-10",
      attempts: 2,
      hintsUsed: 0,
    });
    expect(stats.dailyStreak).toBe(1);
    expect(stats.gamesSolved).toBe(1);

    // Next consecutive day
    stats = recordPuzzleWin(stats, {
      puzzleId: "daily-2026-05-11",
      mode: "daily",
      dateKey: "2026-05-11",
      attempts: 1,
      hintsUsed: 1,
    });
    expect(stats.dailyStreak).toBe(2);
    expect(stats.maxDailyStreak).toBe(2);

    // Gap of 2 days resets current streak but keeps maxDailyStreak
    stats = recordPuzzleWin(stats, {
      puzzleId: "daily-2026-05-14",
      mode: "daily",
      dateKey: "2026-05-14",
      attempts: 3,
      hintsUsed: 0,
    });
    expect(stats.dailyStreak).toBe(1);
    expect(stats.maxDailyStreak).toBe(2);
  });

  it("formats Wordle-style share text cleanly", () => {
    const base = createInitialGameState(
      {
        id: "daily-2026-05-10",
        theme: "Christmas",
        words: ["tree", "cane"],
        difficulty: "easy",
        pack: "Classics",
      },
      "daily",
      { dailyNumber: 120, dateKey: "2026-05-10", seed: 1 }
    );
    const text = formatShareText({
      ...base,
      status: "won",
      attempts: [
        ["correct", "anagram"],
        ["correct", "correct"],
      ],
    });
    expect(text).toContain("Scramblio Daily #120");
    expect(text).toContain("Theme: Christmas (2 tries • No hints)");
    expect(text).toContain("🟩🟨\n🟩🟩");
  });
});
