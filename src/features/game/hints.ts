import { getUnsolvedTargetWords } from "./engine";
import type { AttemptRowOutcome, GameState, LetterTile, WordRow } from "./types";

function clearUnlockedStatus(rows: WordRow[]): WordRow[] {
  return rows.map((row) =>
    row.locked ? row : { ...row, status: "editing" as const }
  );
}

export function revealLengthsHint(state: GameState): GameState {
  if (state.status !== "playing" || state.hints.lengthsRevealed) return state;
  return {
    ...state,
    hints: {
      ...state.hints,
      lengthsRevealed: true,
      hintsUsed: state.hints.hintsUsed + 1,
    },
    lastMessage: "Word lengths revealed!",
  };
}

export function revealFirstLetterHint(state: GameState): GameState {
  if (state.status !== "playing") return state;
  const unsolved = getUnsolvedTargetWords(state);
  const nextWord = unsolved.find(
    (w) => !state.hints.revealedFirstWords.includes(w)
  );
  if (!nextWord) {
    return { ...state, lastMessage: "All remaining first letters are shown." };
  }
  return {
    ...state,
    hints: {
      ...state.hints,
      revealedFirstWords: [...state.hints.revealedFirstWords, nextWord],
      hintsUsed: state.hints.hintsUsed + 1,
    },
    lastMessage: `Hint: one word starts with "${nextWord[0].toUpperCase()}" (${nextWord.length} letters).`,
  };
}

export function solveOneWordHint(state: GameState): GameState {
  if (state.status !== "playing") return state;
  const unsolved = getUnsolvedTargetWords(state);
  if (unsolved.length === 0) return state;

  const targetWord =
    unsolved.find((w) => state.hints.revealedFirstWords.includes(w)) ??
    unsolved[0];

  const remainingBank = [...state.bank];
  const unlockedRows = state.rows
    .filter((r) => !r.locked)
    .map((r) => ({ ...r, tiles: [...r.tiles] }));
  const lockedRows = state.rows.filter((r) => r.locked);

  const solvedTiles: LetterTile[] = [];
  for (const ch of targetWord) {
    const bankIdx = remainingBank.findIndex((t) => t.letter === ch);
    if (bankIdx !== -1) {
      solvedTiles.push(remainingBank.splice(bankIdx, 1)[0]);
      continue;
    }
    let pulled = false;
    for (const uRow of unlockedRows) {
      const tileIdx = uRow.tiles.findIndex((t) => t.letter === ch);
      if (tileIdx !== -1) {
        solvedTiles.push(uRow.tiles.splice(tileIdx, 1)[0]);
        pulled = true;
        break;
      }
    }
    if (!pulled) return state;
  }

  const solvedRow: WordRow = {
    id: `row-${state.nextRowSeq}`,
    tiles: solvedTiles,
    status: "correct",
    locked: true,
    solvedByHint: true,
  };

  let nextSeq = state.nextRowSeq + 1;
  const nonEmptyUnlocked = clearUnlockedStatus(
    unlockedRows.filter((r) => r.tiles.length > 0)
  );
  const allLockedNow = lockedRows.length + 1 === state.puzzle.words.length;

  let nextRows: WordRow[];
  let nextActiveId: string | null = null;

  if (allLockedNow) {
    nextRows = [...lockedRows, solvedRow];
  } else if (nonEmptyUnlocked.length > 0) {
    nextRows = [...lockedRows, solvedRow, ...nonEmptyUnlocked];
    nextActiveId = nonEmptyUnlocked[0].id;
  } else {
    const freshRow: WordRow = {
      id: `row-${nextSeq}`,
      tiles: [],
      status: "editing",
      locked: false,
    };
    nextSeq += 1;
    nextRows = [...lockedRows, solvedRow, freshRow];
    nextActiveId = freshRow.id;
  }

  const nextHints = {
    ...state.hints,
    hintsUsed: state.hints.hintsUsed + 1,
  };

  if (allLockedNow) {
    const finalAttempt: AttemptRowOutcome[] = Array(
      state.puzzle.words.length
    ).fill("correct");
    return {
      ...state,
      rows: nextRows,
      activeRowId: null,
      bank: remainingBank,
      attempts: [...state.attempts, finalAttempt],
      hints: nextHints,
      status: "won",
      nextRowSeq: nextSeq,
      lastMessage: `Revealed "${targetWord.toUpperCase()}" — puzzle complete!`,
    };
  }

  return {
    ...state,
    rows: nextRows,
    activeRowId: nextActiveId,
    bank: remainingBank,
    hints: nextHints,
    nextRowSeq: nextSeq,
    lastMessage: `Solved "${targetWord.toUpperCase()}" for you!`,
  };
}
