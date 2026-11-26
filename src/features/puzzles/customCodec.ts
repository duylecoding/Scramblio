import type { CustomPuzzlePayload, Puzzle } from "./types";

export const MIN_CUSTOM_WORDS = 2;
export const MAX_CUSTOM_WORDS = 6;
export const MIN_WORD_LENGTH = 2;
export const MAX_WORD_LENGTH = 14;
export const MAX_TOTAL_LETTERS = 48;
export const MAX_CLUE_LENGTH = 160;

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized?: CustomPuzzlePayload;
}

export function validateCustomPuzzle(
  theme: string,
  rawWords: string[],
  rawClue: string = ""
): ValidationResult {
  const cleanTheme = theme.trim();
  if (!cleanTheme || cleanTheme.length > 40) {
    return {
      valid: false,
      error: "Theme must be between 1 and 40 characters.",
    };
  }

  const cleanClue = rawClue.trim();
  if (cleanClue.length > MAX_CLUE_LENGTH) {
    return {
      valid: false,
      error: `Clue must be ${MAX_CLUE_LENGTH} characters or fewer.`,
    };
  }

  const cleanedWords = rawWords
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length > 0);

  if (
    cleanedWords.length < MIN_CUSTOM_WORDS ||
    cleanedWords.length > MAX_CUSTOM_WORDS
  ) {
    return {
      valid: false,
      error: `Enter between ${MIN_CUSTOM_WORDS} and ${MAX_CUSTOM_WORDS} words.`,
    };
  }

  const seen = new Set<string>();
  let totalLetters = 0;

  for (const word of cleanedWords) {
    if (!/^[a-z]+$/.test(word)) {
      return {
        valid: false,
        error: `"${word}" must contain only letters A–Z.`,
      };
    }
    if (word.length < MIN_WORD_LENGTH || word.length > MAX_WORD_LENGTH) {
      return {
        valid: false,
        error: `Each word must be ${MIN_WORD_LENGTH}–${MAX_WORD_LENGTH} letters long.`,
      };
    }
    if (seen.has(word)) {
      return {
        valid: false,
        error: `Duplicate word "${word}" is not allowed.`,
      };
    }
    seen.add(word);
    totalLetters += word.length;
  }

  if (totalLetters > MAX_TOTAL_LETTERS) {
    return {
      valid: false,
      error: `Total letters (${totalLetters}) exceeds the ${MAX_TOTAL_LETTERS}-letter limit.`,
    };
  }

  return {
    valid: true,
    normalized: {
      theme: cleanTheme,
      words: cleanedWords,
      ...(cleanClue ? { clue: cleanClue } : {}),
    },
  };
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCustomPuzzle(payload: CustomPuzzlePayload): string {
  const compact: { t: string; w: string[]; c?: string } = {
    t: payload.theme,
    w: payload.words,
  };
  if (payload.clue?.trim()) {
    compact.c = payload.clue.trim();
  }
  return toBase64Url(JSON.stringify(compact));
}

export function decodeCustomPuzzle(encoded: string): Puzzle | null {
  try {
    const raw = JSON.parse(fromBase64Url(encoded)) as {
      t?: unknown;
      w?: unknown;
      c?: unknown;
    };
    if (typeof raw.t !== "string" || !Array.isArray(raw.w)) {
      return null;
    }
    const words = raw.w.filter((item): item is string => typeof item === "string");
    const rawClue = typeof raw.c === "string" ? raw.c : "";
    const result = validateCustomPuzzle(raw.t, words, rawClue);
    if (!result.valid || !result.normalized) {
      return null;
    }
    const totalLen = result.normalized.words.join("").length;
    const difficulty =
      totalLen <= 18 ? "easy" : totalLen <= 25 ? "medium" : "hard";

    return {
      id: `custom-${encoded.slice(0, 12)}`,
      theme: result.normalized.theme,
      words: result.normalized.words,
      difficulty,
      pack: "Custom",
      clue: result.normalized.clue,
    };
  } catch {
    return null;
  }
}

export function buildCustomPuzzleUrl(
  payload: CustomPuzzlePayload,
  baseUrl: string = window.location.origin + window.location.pathname
): string {
  const code = encodeCustomPuzzle(payload);
  return `${baseUrl}?p=${code}`;
}

export function readCustomPuzzleFromSearch(search: string): Puzzle | null {
  const params = new URLSearchParams(search);
  const code = params.get("p");
  if (!code) return null;
  return decodeCustomPuzzle(code);
}
