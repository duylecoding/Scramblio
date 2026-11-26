import { useMemo, useState } from "react";
import { CheckCircle2, Play } from "lucide-react";
import { PUZZLE_CATALOG } from "../puzzles/catalog";
import type { Difficulty, Puzzle } from "../puzzles/types";
import type { CompletedRecord } from "../stats/types";
import { Modal } from "./Modal";
import styles from "./PuzzleDrawer.module.css";

interface PuzzleDrawerProps {
  open: boolean;
  currentPuzzleId: string;
  completedPuzzles: Record<string, CompletedRecord>;
  onSelectPuzzle: (puzzle: Puzzle) => void;
  onClose: () => void;
}

type FilterValue = "all" | Difficulty;

export function PuzzleDrawer({
  open,
  currentPuzzleId,
  completedPuzzles,
  onSelectPuzzle,
  onClose,
}: PuzzleDrawerProps) {
  const [difficulty, setDifficulty] = useState<FilterValue>("all");

  const filtered = useMemo(() => {
    if (difficulty === "all") return PUZZLE_CATALOG;
    return PUZZLE_CATALOG.filter((p) => p.difficulty === difficulty);
  }, [difficulty]);

  const solvedCount = PUZZLE_CATALOG.filter(
    (p) => Boolean(completedPuzzles[p.id])
  ).length;

  return (
    <Modal open={open} title="Themed Puzzle Packs" onClose={onClose}>
      <div className={styles.topRow}>
        <div className={styles.filters} role="tablist" aria-label="Difficulty">
          {(["all", "easy", "medium", "hard"] as FilterValue[]).map((val) => (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={difficulty === val}
              className={`${styles.filterBtn} ${difficulty === val ? styles.filterActive : ""}`}
              onClick={() => setDifficulty(val)}
            >
              {val[0].toUpperCase() + val.slice(1)}
            </button>
          ))}
        </div>
        <span className={styles.progress}>
          {solvedCount} / {PUZZLE_CATALOG.length} solved
        </span>
      </div>

      <div className={styles.list}>
        {filtered.map((puzzle) => {
          const completed = completedPuzzles[puzzle.id];
          const isCurrent = puzzle.id === currentPuzzleId;
          const letterCount = puzzle.words.join("").length;

          return (
            <button
              key={puzzle.id}
              type="button"
              className={`${styles.card} ${isCurrent ? styles.current : ""}`}
              onClick={() => {
                onSelectPuzzle(puzzle);
                onClose();
              }}
            >
              <div className={styles.cardMain}>
                <div className={styles.cardTitleRow}>
                  <span className={styles.theme}>{puzzle.theme}</span>
                  <span
                    className={`${styles.diff} ${styles[puzzle.difficulty]}`}
                  >
                    {puzzle.difficulty}
                  </span>
                </div>
                <span className={styles.meta}>
                  {puzzle.pack} • {puzzle.words.length} words • {letterCount}{" "}
                  letters
                </span>
              </div>

              <div className={styles.cardRight}>
                {completed ? (
                  <span
                    className={styles.solvedTag}
                    title={`Solved in ${completed.attempts} tries`}
                  >
                    <CheckCircle2 size={16} />
                    <span>{completed.attempts}</span>
                  </span>
                ) : (
                  <Play size={16} className={styles.playIcon} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
