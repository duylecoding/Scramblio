import type { GameMode, Puzzle } from "../puzzles/types";
import { createSeededRng, shuffleDifferent } from "./shuffle";
import type { GameState, LetterTile, WordRow } from "./types";

export { getUnsolvedTargetWords, submitBoard } from "./evaluate";

function clearFeedback(rows: WordRow[]): WordRow[] {
  return rows.map((row) =>
    row.locked ? row : { ...row, status: "editing" as const }
  );
}

export function createInitialGameState(
  puzzle: Puzzle,
  mode: GameMode,
  options?: { seed?: number; dailyNumber?: number; dateKey?: string }
): GameState {
  const rawTiles: LetterTile[] = puzzle.words
    .join("")
    .toLowerCase()
    .split("")
    .map((letter, idx) => ({ id: `t-${idx}`, letter }));

  const rng =
    options?.seed !== undefined ? createSeededRng(options.seed) : Math.random;
  const bank = shuffleDifferent(rawTiles, (t) => t.letter, rng);

  const firstRow: WordRow = {
    id: "row-1",
    tiles: [],
    status: "editing",
    locked: false,
  };

  return {
    puzzle,
    mode,
    dailyNumber: options?.dailyNumber,
    dateKey: options?.dateKey,
    rows: [firstRow],
    activeRowId: firstRow.id,
    bank,
    attempts: [],
    hints: {
      lengthsRevealed: false,
      revealedFirstWords: [],
      hintsUsed: 0,
    },
    status: "playing",
    lastMessage: null,
    shakeCount: 0,
    bankMissCount: 0,
    lastMissedLetter: null,
    nextRowSeq: 2,
  };
}

function resolveEditableRow(state: GameState): {
  rows: WordRow[];
  targetId: string | null;
  nextRowSeq: number;
} {
  const active = state.rows.find(
    (r) => r.id === state.activeRowId && !r.locked
  );
  if (active) {
    return { rows: state.rows, targetId: active.id, nextRowSeq: state.nextRowSeq };
  }
  const firstUnlocked = state.rows.find((r) => !r.locked);
  if (firstUnlocked) {
    return {
      rows: state.rows,
      targetId: firstUnlocked.id,
      nextRowSeq: state.nextRowSeq,
    };
  }
  if (state.rows.length < state.puzzle.words.length) {
    const newRow: WordRow = {
      id: `row-${state.nextRowSeq}`,
      tiles: [],
      status: "editing",
      locked: false,
    };
    return {
      rows: [...state.rows, newRow],
      targetId: newRow.id,
      nextRowSeq: state.nextRowSeq + 1,
    };
  }
  return { rows: state.rows, targetId: null, nextRowSeq: state.nextRowSeq };
}

export function placeTileFromBank(state: GameState, tileId: string): GameState {
  if (state.status !== "playing") return state;
  const tile = state.bank.find((t) => t.id === tileId);
  if (!tile) return state;

  const { rows: baseRows, targetId, nextRowSeq } = resolveEditableRow(state);
  if (!targetId) return state;

  const updatedRows = clearFeedback(baseRows).map((row) =>
    row.id === targetId ? { ...row, tiles: [...row.tiles, tile] } : row
  );

  return {
    ...state,
    rows: updatedRows,
    activeRowId: targetId,
    bank: state.bank.filter((t) => t.id !== tileId),
    lastMessage: null,
    lastMissedLetter: null,
    nextRowSeq,
  };
}

export function placeLetterByChar(
  state: GameState,
  char: string
): { state: GameState; found: boolean } {
  if (state.status !== "playing") return { state, found: false };
  const lower = char.toLowerCase();
  const match = state.bank.find((t) => t.letter === lower);
  if (!match) {
    return {
      state: {
        ...state,
        bankMissCount: state.bankMissCount + 1,
        lastMissedLetter: lower.toUpperCase(),
        lastMessage: `No "${lower.toUpperCase()}" left in the letter bank.`,
      },
      found: false,
    };
  }
  return { state: placeTileFromBank(state, match.id), found: true };
}

export function returnTileToBank(
  state: GameState,
  rowId: string,
  tileId: string
): GameState {
  if (state.status !== "playing") return state;
  const row = state.rows.find((r) => r.id === rowId);
  if (!row || row.locked) return state;

  const tile = row.tiles.find((t) => t.id === tileId);
  if (!tile) return state;

  const updatedRows = clearFeedback(state.rows).map((r) =>
    r.id === rowId ? { ...r, tiles: r.tiles.filter((t) => t.id !== tileId) } : r
  );

  return {
    ...state,
    rows: updatedRows,
    activeRowId: rowId,
    bank: [...state.bank, tile],
    lastMessage: null,
    lastMissedLetter: null,
  };
}

export function backspaceActiveRow(state: GameState): GameState {
  if (state.status !== "playing" || !state.activeRowId) return state;
  const activeIdx = state.rows.findIndex((r) => r.id === state.activeRowId);
  if (activeIdx === -1) return state;
  const active = state.rows[activeIdx];
  if (active.locked) return state;

  if (active.tiles.length > 0) {
    return returnTileToBank(
      state,
      active.id,
      active.tiles[active.tiles.length - 1].id
    );
  }

  const unlockedRows = state.rows.filter((r) => !r.locked);
  if (unlockedRows.length > 1) {
    const remaining = state.rows.filter((r) => r.id !== active.id);
    const prevUnlocked =
      [...remaining.slice(0, activeIdx)].reverse().find((r) => !r.locked) ??
      remaining.find((r) => !r.locked);
    return {
      ...state,
      rows: clearFeedback(remaining),
      activeRowId: prevUnlocked?.id ?? null,
      lastMessage: null,
    };
  }
  return state;
}

export function addRow(state: GameState): GameState {
  if (state.status !== "playing") return state;
  const maxRows = state.puzzle.words.length;
  if (state.rows.length >= maxRows) {
    return { ...state, lastMessage: `Maximum of ${maxRows} words for this puzzle.` };
  }
  const newRow: WordRow = {
    id: `row-${state.nextRowSeq}`,
    tiles: [],
    status: "editing",
    locked: false,
  };
  return {
    ...state,
    rows: [...clearFeedback(state.rows), newRow],
    activeRowId: newRow.id,
    nextRowSeq: state.nextRowSeq + 1,
    lastMessage: null,
    lastMissedLetter: null,
  };
}

export function clearOrRemoveRow(state: GameState, rowId: string): GameState {
  if (state.status !== "playing") return state;
  const row = state.rows.find((r) => r.id === rowId);
  if (!row || row.locked) return state;

  const returnedBank = [...state.bank, ...row.tiles];
  const unlockedCount = state.rows.filter((r) => !r.locked).length;

  if (unlockedCount > 1) {
    const remaining = clearFeedback(state.rows.filter((r) => r.id !== rowId));
    const nextActive =
      state.activeRowId === rowId
        ? remaining.find((r) => !r.locked)?.id ?? null
        : state.activeRowId;
    return {
      ...state,
      rows: remaining,
      activeRowId: nextActive,
      bank: returnedBank,
      lastMessage: null,
    };
  }

  return {
    ...state,
    rows: clearFeedback(state.rows).map((r) =>
      r.id === rowId ? { ...r, tiles: [] } : r
    ),
    activeRowId: rowId,
    bank: returnedBank,
    lastMessage: null,
  };
}

export function selectRow(state: GameState, rowId: string): GameState {
  if (state.status !== "playing") return state;
  const target = state.rows.find((r) => r.id === rowId && !r.locked);
  if (!target) return state;
  return { ...state, activeRowId: rowId, lastMessage: null, lastMissedLetter: null };
}

export function switchActiveRow(state: GameState, delta: 1 | -1): GameState {
  if (state.status !== "playing") return state;
  const unlocked = state.rows.filter((r) => !r.locked);
  if (unlocked.length <= 1) return state;
  const curIdx = unlocked.findIndex((r) => r.id === state.activeRowId);
  const nextIdx =
    curIdx === -1 ? 0 : (curIdx + delta + unlocked.length) % unlocked.length;
  return { ...state, activeRowId: unlocked[nextIdx].id };
}

export function shuffleBank(state: GameState): GameState {
  if (state.bank.length <= 1) return state;
  return { ...state, bank: shuffleDifferent(state.bank, (t) => t.letter) };
}

export function clearAllUnlocked(state: GameState): GameState {
  if (state.status !== "playing") return state;
  const lockedRows = state.rows.filter((r) => r.locked);
  const returnedTiles = state.rows
    .filter((r) => !r.locked)
    .flatMap((r) => r.tiles);
  if (returnedTiles.length === 0) return state;

  const freshRow: WordRow = {
    id: `row-${state.nextRowSeq}`,
    tiles: [],
    status: "editing",
    locked: false,
  };
  return {
    ...state,
    rows: [...lockedRows, freshRow],
    activeRowId: freshRow.id,
    bank: [...state.bank, ...returnedTiles],
    nextRowSeq: state.nextRowSeq + 1,
    lastMessage: "Returned unlocked letters to the bank.",
  };
}
