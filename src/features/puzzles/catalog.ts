import { LIFESTYLE_PUZZLES } from "./catalogLifestyle";
import { PUZZLE_CLUES } from "./clues";
import type { Puzzle } from "./types";

const CORE_PUZZLES: Puzzle[] = [
  {
    id: "classic-christmas",
    theme: "Christmas",
    words: ["tree", "mistletoe", "cane", "santa"],
    difficulty: "medium",
    pack: "Classics",
    clue: "The original Scramblio holiday puzzle",
  },
  {
    id: "breakfast-table",
    theme: "Breakfast",
    words: ["toast", "bacon", "eggs", "syrup"],
    difficulty: "easy",
    pack: "Food & Drink",
  },
  {
    id: "citrus-orchard",
    theme: "Fruits",
    words: ["apple", "mango", "peach", "plum"],
    difficulty: "easy",
    pack: "Food & Drink",
  },
  {
    id: "coffee-shop",
    theme: "Coffee Shop",
    words: ["latte", "mocha", "roast", "beans"],
    difficulty: "easy",
    pack: "Food & Drink",
  },
  {
    id: "pizza-night",
    theme: "Pizza Night",
    words: ["crust", "cheese", "slice", "basil"],
    difficulty: "easy",
    pack: "Food & Drink",
  },
  {
    id: "camping-trip",
    theme: "Camping",
    words: ["tent", "trail", "fire", "pine"],
    difficulty: "easy",
    pack: "Outdoors",
  },
  {
    id: "beach-day",
    theme: "At the Beach",
    words: ["sand", "wave", "shell", "towel"],
    difficulty: "easy",
    pack: "Outdoors",
  },
  {
    id: "weather-report",
    theme: "Weather",
    words: ["storm", "cloud", "frost", "wind"],
    difficulty: "easy",
    pack: "Outdoors",
  },
  {
    id: "solar-system",
    theme: "Space",
    words: ["comet", "orbit", "lunar", "mars"],
    difficulty: "easy",
    pack: "Science",
  },
  {
    id: "music-band",
    theme: "Instruments",
    words: ["piano", "flute", "drums", "harp"],
    difficulty: "easy",
    pack: "Arts & Culture",
  },
  {
    id: "autumn-vibes",
    theme: "Autumn",
    words: ["cider", "maple", "acorn", "harvest"],
    difficulty: "medium",
    pack: "Seasons",
  },
  {
    id: "spooky-night",
    theme: "Halloween",
    words: ["ghost", "witch", "pumpkin", "fang"],
    difficulty: "medium",
    pack: "Seasons",
  },
  {
    id: "movie-theater",
    theme: "At the Movies",
    words: ["ticket", "screen", "popcorn", "cast"],
    difficulty: "medium",
    pack: "Arts & Culture",
  },
  {
    id: "ocean-creatures",
    theme: "Ocean Life",
    words: ["whale", "coral", "shark", "octopus"],
    difficulty: "medium",
    pack: "Outdoors",
  },
  {
    id: "kitchen-tools",
    theme: "In the Kitchen",
    words: ["whisk", "ladle", "grater", "bowl"],
    difficulty: "medium",
    pack: "Food & Drink",
  },
  {
    id: "board-games",
    theme: "Game Night",
    words: ["chess", "dice", "token", "puzzle"],
    difficulty: "medium",
    pack: "Classics",
  },
  {
    id: "dev-desk",
    theme: "Programming",
    words: ["array", "stack", "debug", "syntax"],
    difficulty: "medium",
    pack: "Tech",
  },
  {
    id: "travel-pack",
    theme: "Road Trip",
    words: ["atlas", "route", "motel", "luggage"],
    difficulty: "medium",
    pack: "Outdoors",
  },
  {
    id: "bakery-case",
    theme: "French Bakery",
    words: ["brioche", "eclair", "tart", "baguette"],
    difficulty: "hard",
    pack: "Food & Drink",
  },
  {
    id: "deep-space",
    theme: "Astronomy",
    words: ["nebula", "quasar", "eclipse", "gravity"],
    difficulty: "hard",
    pack: "Science",
  },
  {
    id: "orchestra-pit",
    theme: "Symphony",
    words: ["cello", "timpani", "prelude", "baton"],
    difficulty: "hard",
    pack: "Arts & Culture",
  },
  {
    id: "wizard-tower",
    theme: "Fantasy RPG",
    words: ["potion", "goblin", "amulet", "sorcery"],
    difficulty: "hard",
    pack: "Classics",
  },
  {
    id: "web-stack",
    theme: "Web Engineering",
    words: ["browser", "socket", "router", "module"],
    difficulty: "hard",
    pack: "Tech",
  },
  {
    id: "chemistry-lab",
    theme: "Chemistry",
    words: ["isotope", "beaker", "solvent", "atom"],
    difficulty: "hard",
    pack: "Science",
  },
];

const RAW_CATALOG: Puzzle[] = [
  CORE_PUZZLES[0],
  ...LIFESTYLE_PUZZLES,
  ...CORE_PUZZLES.slice(1),
];

export const PUZZLE_CATALOG: Puzzle[] = RAW_CATALOG.map((puzzle) => ({
  ...puzzle,
  clue: PUZZLE_CLUES[puzzle.id] ?? puzzle.clue,
}));

export function getPuzzleById(id: string): Puzzle | undefined {
  return PUZZLE_CATALOG.find((p) => p.id === id);
}
