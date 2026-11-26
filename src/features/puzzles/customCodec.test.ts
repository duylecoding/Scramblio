import { describe, expect, it } from "vitest";
import {
  buildCustomPuzzleUrl,
  decodeCustomPuzzle,
  encodeCustomPuzzle,
  readCustomPuzzleFromSearch,
  validateCustomPuzzle,
} from "./customCodec";
import { PUZZLE_CATALOG } from "./catalog";
import { getDailyPuzzle, getPreviousDateKey } from "./daily";

describe("customCodec", () => {
  it("validates and normalizes valid custom puzzles", () => {
    const res = validateCustomPuzzle("  Summer Picnic ", [
      " Blanket ",
      "BASKET",
      "lemonade",
      "",
    ]);
    expect(res.valid).toBe(true);
    expect(res.normalized).toEqual({
      theme: "Summer Picnic",
      words: ["blanket", "basket", "lemonade"],
    });
  });

  it("rejects duplicate words, non-letters, and too few words", () => {
    expect(validateCustomPuzzle("Test", ["apple"]).valid).toBe(false);
    expect(validateCustomPuzzle("Test", ["apple", "apple"]).valid).toBe(false);
    expect(validateCustomPuzzle("Test", ["cat1", "dog"]).valid).toBe(false);
  });

  it("round-trips encoded puzzles and optional clues through URL query strings", () => {
    const payload = {
      theme: "Cats & Dogs",
      words: ["bark", "meow", "paws"],
      clue: "Furry friends speak softly on four padded feet.",
    };
    const code = encodeCustomPuzzle(payload);
    const decoded = decodeCustomPuzzle(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.theme).toBe("Cats & Dogs");
    expect(decoded?.words).toEqual(["bark", "meow", "paws"]);
    expect(decoded?.clue).toBe(
      "Furry friends speak softly on four padded feet."
    );

    const url = buildCustomPuzzleUrl(payload, "https://scramblio.example/");
    const parsed = readCustomPuzzleFromSearch(new URL(url).search);
    expect(parsed?.words).toEqual(["bark", "meow", "paws"]);
    expect(parsed?.clue).toBe(payload.clue);
  });

  it("returns null on corrupted encoded strings", () => {
    expect(decodeCustomPuzzle("!!!not-valid-base64!!!")).toBeNull();
    expect(readCustomPuzzleFromSearch("?p=invalid")).toBeNull();
  });
});

describe("daily puzzle", () => {
  it("returns deterministic puzzle info for a given calendar date", () => {
    const d1 = getDailyPuzzle(new Date(2026, 4, 15));
    const d2 = getDailyPuzzle(new Date(2026, 4, 15));
    expect(d1).toEqual(d2);
    expect(d1.dateKey).toBe("2026-05-15");
    expect(getPreviousDateKey("2026-03-01")).toBe("2026-02-28");
  });

  it("ensures every curated puzzle has valid words and a spoiler-free opening clue", () => {
    expect(PUZZLE_CATALOG.length).toBeGreaterThanOrEqual(50);
    const ids = new Set<string>();
    for (const puzzle of PUZZLE_CATALOG) {
      expect(ids.has(puzzle.id)).toBe(false);
      ids.add(puzzle.id);
      const check = validateCustomPuzzle(puzzle.theme, puzzle.words);
      expect(check.valid, `Invalid puzzle ${puzzle.id}: ${check.error}`).toBe(
        true
      );
      expect(
        puzzle.clue && puzzle.clue.trim().length >= 20,
        `Missing clue for ${puzzle.id}`
      ).toBe(true);
      const clueLower = puzzle.clue!.toLowerCase();
      for (const word of puzzle.words) {
        const leakRegex = new RegExp(`\\b${word}\\b`, "i");
        expect(
          leakRegex.test(clueLower),
          `Clue for ${puzzle.id} leaks target word "${word}": ${puzzle.clue}`
        ).toBe(false);
      }
    }
  });
});
