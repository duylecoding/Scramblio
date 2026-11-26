import type { AttemptRowOutcome, GameState } from "../game/types";

const OUTCOME_EMOJI: Record<AttemptRowOutcome, string> = {
  correct: "🟩",
  anagram: "🟨",
  miss: "⬜",
};

export function formatShareText(state: GameState): string {
  const header =
    state.mode === "daily" && state.dailyNumber
      ? `Scramblio Daily #${state.dailyNumber}`
      : state.mode === "custom"
        ? `Scramblio Custom — ${state.puzzle.theme}`
        : `Scramblio — ${state.puzzle.theme}`;

  const tries = Math.max(1, state.attempts.length);
  const hintsSuffix =
    state.hints.hintsUsed > 0
      ? ` • ${state.hints.hintsUsed} hint${state.hints.hintsUsed === 1 ? "" : "s"}`
      : " • No hints";

  const summary = `Theme: ${state.puzzle.theme} (${tries} ${tries === 1 ? "try" : "tries"}${hintsSuffix})`;

  const grid = state.attempts
    .map((row) => row.map((cell) => OUTCOME_EMOJI[cell]).join(""))
    .join("\n");

  return [header, summary, "", grid].join("\n").trim();
}
