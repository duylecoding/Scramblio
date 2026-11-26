import type { AttemptRowOutcome, GameState, WordRow } from "./types";

function sortLetters(word: string): string {
  return word.toLowerCase().split("").sort().join("");
}

export function rowText(row: WordRow): string {
  return row.tiles.map((t) => t.letter.toLowerCase()).join("");
}

export function getUnsolvedTargetWords(state: GameState): string[] {
  const remaining = [...state.puzzle.words.map((w) => w.toLowerCase())];
  for (const row of state.rows) {
    if (!row.locked) continue;
    const text = rowText(row);
    const idx = remaining.indexOf(text);
    if (idx !== -1) remaining.splice(idx, 1);
  }
  return remaining;
}

export function submitBoard(state: GameState): GameState {
  if (state.status !== "playing") return state;
  if (state.bank.length > 0) {
    return {
      ...state,
      shakeCount: state.shakeCount + 1,
      lastMessage: `Place all ${state.bank.length} remaining letter${state.bank.length === 1 ? "" : "s"} before submitting.`,
    };
  }

  const unmatchedTargets = getUnsolvedTargetWords(state);
  const exactIds = new Set<string>();
  const anagramIds = new Set<string>();

  for (const row of state.rows) {
    if (row.locked || row.tiles.length === 0) continue;
    const idx = unmatchedTargets.indexOf(rowText(row));
    if (idx !== -1) {
      exactIds.add(row.id);
      unmatchedTargets.splice(idx, 1);
    }
  }

  const anagramPool = unmatchedTargets.map((w) => sortLetters(w));
  for (const row of state.rows) {
    if (row.locked || row.tiles.length === 0 || exactIds.has(row.id)) continue;
    const idx = anagramPool.indexOf(sortLetters(rowText(row)));
    if (idx !== -1) {
      anagramIds.add(row.id);
      anagramPool.splice(idx, 1);
    }
  }

  const nextRows: WordRow[] = [];
  for (const row of state.rows) {
    if (row.locked) nextRows.push(row);
    else if (row.tiles.length === 0) continue;
    else if (exactIds.has(row.id))
      nextRows.push({ ...row, status: "correct", locked: true });
    else if (anagramIds.has(row.id))
      nextRows.push({ ...row, status: "anagram", locked: false });
    else nextRows.push({ ...row, status: "miss", locked: false });
  }

  const totalTargets = state.puzzle.words.length;
  const lockedCount = nextRows.filter((r) => r.locked).length;
  const anagramCount = anagramIds.size;

  const outcomeRow: AttemptRowOutcome[] = [];
  for (let i = 0; i < lockedCount; i++) outcomeRow.push("correct");
  for (let i = 0; i < anagramCount; i++) outcomeRow.push("anagram");
  while (outcomeRow.length < totalTargets) outcomeRow.push("miss");

  const nextAttempts = [...state.attempts, outcomeRow];
  if (lockedCount === totalTargets) {
    return {
      ...state,
      rows: nextRows,
      activeRowId: null,
      attempts: nextAttempts,
      status: "won",
      lastMessage: "Puzzle solved!",
    };
  }

  const firstUnlocked = nextRows.find((r) => !r.locked);
  let message = `${lockedCount}/${totalTargets} words locked.`;
  if (anagramCount > 0) {
    message += ` ${anagramCount} row${anagramCount > 1 ? "s have" : " has"} the right letters in the wrong order!`;
  } else {
    message += " Rearrange the unlocked rows and try again.";
  }

  return {
    ...state,
    rows: nextRows,
    activeRowId: firstUnlocked?.id ?? null,
    attempts: nextAttempts,
    shakeCount: state.shakeCount + 1,
    lastMessage: message,
  };
}
