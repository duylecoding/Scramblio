import {
  CheckCheck,
  Lightbulb,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from "lucide-react";
import styles from "./ActionBar.module.css";

interface ActionBarProps {
  canAddRow: boolean;
  canShuffle: boolean;
  canClearUnlocked: boolean;
  readyToSubmit: boolean;
  gameWon: boolean;
  hintsOpen: boolean;
  onAddRow: () => void;
  onShuffle: () => void;
  onClearUnlocked: () => void;
  onToggleHints: () => void;
  onSubmit: () => void;
  onRestart: () => void;
  onOpenResults: () => void;
}

export function ActionBar({
  canAddRow,
  canShuffle,
  canClearUnlocked,
  readyToSubmit,
  gameWon,
  hintsOpen,
  onAddRow,
  onShuffle,
  onClearUnlocked,
  onToggleHints,
  onSubmit,
  onRestart,
  onOpenResults,
}: ActionBarProps) {
  if (gameWon) {
    return (
      <div className={styles.bar}>
        <button
          type="button"
          className={`${styles.btn} ${styles.primary}`}
          onClick={onOpenResults}
        >
          <CheckCheck size={17} />
          <span>View &amp; Share Results</span>
        </button>
        <button type="button" className={styles.btn} onClick={onRestart}>
          <RotateCcw size={16} />
          <span>Play Again</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.bar}>
      <div className={styles.group}>
        <button
          type="button"
          className={styles.btn}
          onClick={onAddRow}
          disabled={!canAddRow}
          title="Add a new word line (Enter)"
        >
          <Plus size={16} />
          <span>New Line</span>
        </button>

        <button
          type="button"
          className={styles.btn}
          onClick={onShuffle}
          disabled={!canShuffle}
          title="Shuffle remaining bank letters (Space)"
        >
          <Shuffle size={16} />
          <span>Shuffle</span>
        </button>

        <button
          type="button"
          className={`${styles.btn} ${hintsOpen ? styles.btnActive : ""}`}
          onClick={onToggleHints}
          aria-expanded={hintsOpen}
        >
          <Lightbulb size={16} />
          <span>Hints</span>
        </button>

        <button
          type="button"
          className={styles.iconBtn}
          onClick={onClearUnlocked}
          disabled={!canClearUnlocked}
          aria-label="Return unlocked letters to bank"
          title="Return unlocked letters to bank"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <button
        type="button"
        className={`${styles.btn} ${styles.submit} ${readyToSubmit ? styles.submitReady : ""}`}
        onClick={onSubmit}
      >
        <CheckCheck size={17} />
        <span>Submit Board</span>
      </button>
    </div>
  );
}
