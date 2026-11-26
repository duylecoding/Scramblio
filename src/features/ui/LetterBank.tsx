import { CheckCircle2 } from "lucide-react";
import type { LetterTile } from "../game/types";
import styles from "./LetterBank.module.css";

interface LetterBankProps {
  bank: LetterTile[];
  gameWon: boolean;
  bankMissCount: number;
  lastMissedLetter: string | null;
  onPlaceTile: (tileId: string) => void;
}

export function LetterBank({
  bank,
  gameWon,
  bankMissCount,
  lastMissedLetter,
  onPlaceTile,
}: LetterBankProps) {
  const showMissFlash = bankMissCount > 0 && lastMissedLetter !== null;

  return (
    <section
      key={`bank-${showMissFlash ? bankMissCount : 0}`}
      className={`${styles.panel} ${showMissFlash ? styles.panelMiss : ""}`}
      aria-label="Scrambled letter bank"
      data-miss-count={bankMissCount}
    >
      <div className={styles.header}>
        <span className={styles.label}>Letter Bank</span>
        <span
          className={`${styles.count} ${showMissFlash ? styles.countMiss : ""}`}
        >
          {showMissFlash
            ? `No "${lastMissedLetter}" available`
            : bank.length === 0
              ? gameWon
                ? "All words solved!"
                : "All letters placed — ready to submit!"
              : `${bank.length} letter${bank.length === 1 ? "" : "s"} left`}
        </span>
      </div>

      {bank.length === 0 ? (
        <div className={styles.emptyState}>
          <CheckCircle2 size={20} className={styles.readyIcon} />
          <span>
            {gameWon
              ? "Nicely unscrambled!"
              : "Press Enter or click Submit Board to check your words."}
          </span>
        </div>
      ) : (
        <div className={styles.tiles} data-testid="letter-bank">
          {bank.map((tile) => (
            <button
              key={tile.id}
              type="button"
              className={styles.tile}
              onClick={() => onPlaceTile(tile.id)}
              aria-label={`Place letter ${tile.letter.toUpperCase()}`}
            >
              {tile.letter}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
