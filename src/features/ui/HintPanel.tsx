import { Eye, Ruler, Wand2 } from "lucide-react";
import { getUnsolvedTargetWords } from "../game/engine";
import type { GameState } from "../game/types";
import styles from "./HintPanel.module.css";

interface HintPanelProps {
  game: GameState;
  onRevealLengths: () => void;
  onRevealFirstLetter: () => void;
  onSolveOneWord: () => void;
}

export function HintPanel({
  game,
  onRevealLengths,
  onRevealFirstLetter,
  onSolveOneWord,
}: HintPanelProps) {
  const unsolved = getUnsolvedTargetWords(game);
  const canRevealFirst = unsolved.some(
    (w) => !game.hints.revealedFirstWords.includes(w)
  );
  const revealedUnsolvedFirsts = unsolved.filter((w) =>
    game.hints.revealedFirstWords.includes(w)
  );
  const sortedUnsolvedLengths = [...unsolved]
    .map((w) => w.length)
    .sort((a, b) => a - b);

  return (
    <section className={styles.panel} aria-label="Hints">
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.hintBtn}
          disabled={game.hints.lengthsRevealed || unsolved.length === 0}
          onClick={onRevealLengths}
        >
          <Ruler size={15} />
          <span>Show Lengths</span>
        </button>

        <button
          type="button"
          className={styles.hintBtn}
          disabled={!canRevealFirst}
          onClick={onRevealFirstLetter}
        >
          <Eye size={15} />
          <span>Reveal First Letter</span>
        </button>

        <button
          type="button"
          className={styles.hintBtn}
          disabled={unsolved.length === 0}
          onClick={onSolveOneWord}
        >
          <Wand2 size={15} />
          <span>Solve One Word</span>
        </button>
      </div>

      {(game.hints.lengthsRevealed || revealedUnsolvedFirsts.length > 0) && (
        <div className={styles.clues}>
          {game.hints.lengthsRevealed && sortedUnsolvedLengths.length > 0 && (
            <div className={styles.clueRow}>
              <span className={styles.clueLabel}>Remaining lengths:</span>
              <div className={styles.chips}>
                {sortedUnsolvedLengths.map((len, idx) => (
                  <span key={`${len}-${idx}`} className={styles.chip}>
                    {len} letters
                  </span>
                ))}
              </div>
            </div>
          )}

          {revealedUnsolvedFirsts.length > 0 && (
            <div className={styles.clueRow}>
              <span className={styles.clueLabel}>Starts with:</span>
              <div className={styles.chips}>
                {revealedUnsolvedFirsts.map((word) => (
                  <span key={word} className={styles.letterChip}>
                    <strong>{word[0].toUpperCase()}</strong>
                    <span>{"•".repeat(word.length - 1)}</span>
                    <small>({word.length})</small>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
