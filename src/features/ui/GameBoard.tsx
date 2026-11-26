import { Check, Lock, RotateCcw, Sparkles, X } from "lucide-react";
import type { WordRow } from "../game/types";
import styles from "./GameBoard.module.css";

interface GameBoardProps {
  rows: WordRow[];
  activeRowId: string | null;
  maxRows: number;
  shakeCount: number;
  bankMissCount: number;
  lastMissedLetter: string | null;
  onSelectRow: (rowId: string) => void;
  onReturnTile: (rowId: string, tileId: string) => void;
  onClearRow: (rowId: string) => void;
}

const STATUS_LABEL: Record<WordRow["status"], string | null> = {
  editing: null,
  correct: "Locked",
  anagram: "Right letters, wrong order",
  miss: "Not a match",
};

export function GameBoard({
  rows,
  activeRowId,
  maxRows,
  shakeCount,
  bankMissCount,
  lastMissedLetter,
  onSelectRow,
  onReturnTile,
  onClearRow,
}: GameBoardProps) {
  const unlockedCount = rows.filter((r) => !r.locked).length;

  return (
    <section className={styles.board} aria-label="Word grid">
      <div className={styles.boardMeta}>
        <span>
          Words: <strong>{rows.filter((r) => r.locked).length}</strong> /{" "}
          {maxRows} locked
        </span>
        <span className={styles.hintText}>
          Click a row to type • Click a tile to return it
        </span>
      </div>

      <div className={styles.rows}>
        {rows.map((row, index) => {
          const isActive = row.id === activeRowId && !row.locked;
          const isInputMiss =
            isActive && bankMissCount > 0 && lastMissedLetter !== null;
          const shouldShake =
            isInputMiss ||
            (shakeCount > 0 &&
              (row.status === "miss" || row.status === "anagram"));
          const shakeKey = isInputMiss
            ? `miss-${bankMissCount}`
            : shouldShake
              ? `sub-${shakeCount}`
              : "idle";
          const statusLabel = STATUS_LABEL[row.status];

          return (
            <div
              key={`${row.id}-${shakeKey}`}
              className={[
                styles.rowCard,
                isActive ? styles.rowActive : "",
                isInputMiss ? styles.rowInputMiss : "",
                row.status === "correct" ? styles.rowCorrect : "",
                row.status === "anagram" ? styles.rowAnagram : "",
                row.status === "miss" ? styles.rowMiss : "",
                shouldShake ? styles.shake : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                if (!row.locked) onSelectRow(row.id);
              }}
              data-testid={`word-row-${index}`}
              data-status={row.status}
            >
              <span className={styles.rowNumber} aria-hidden="true">
                {index + 1}
              </span>

              <div className={styles.tilesWrap}>
                {row.tiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={row.locked}
                    className={[
                      styles.tile,
                      row.status === "correct" ? styles.tileCorrect : "",
                      row.status === "anagram" ? styles.tileAnagram : "",
                      row.status === "miss" ? styles.tileMiss : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!row.locked) onReturnTile(row.id, tile.id);
                    }}
                    aria-label={
                      row.locked
                        ? `${tile.letter.toUpperCase()} (locked)`
                        : `Return ${tile.letter.toUpperCase()} to bank`
                    }
                  >
                    {tile.letter}
                  </button>
                ))}

                {isActive && (
                  <span
                    className={styles.cursorTile}
                    aria-hidden="true"
                    title="Active typing position"
                  />
                )}

                {!isActive && row.tiles.length === 0 && !row.locked && (
                  <span className={styles.emptyPlaceholder}>
                    Click to type a word…
                  </span>
                )}
              </div>

              <div className={styles.rowRight}>
                {statusLabel && (
                  <span
                    className={[
                      styles.badge,
                      row.status === "correct" ? styles.badgeCorrect : "",
                      row.status === "anagram" ? styles.badgeAnagram : "",
                      row.status === "miss" ? styles.badgeMiss : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {row.status === "correct" ? (
                      row.solvedByHint ? (
                        <Sparkles size={12} />
                      ) : (
                        <Check size={12} />
                      )
                    ) : null}
                    <span>{statusLabel}</span>
                  </span>
                )}

                {row.locked ? (
                  <span className={styles.lockIcon} aria-label="Word locked">
                    <Lock size={15} />
                  </span>
                ) : (
                  (row.tiles.length > 0 || unlockedCount > 1) && (
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        onClearRow(row.id);
                      }}
                      aria-label={
                        unlockedCount > 1
                          ? `Remove row ${index + 1}`
                          : `Clear row ${index + 1}`
                      }
                      title={
                        unlockedCount > 1
                          ? "Remove row and return letters"
                          : "Clear row"
                      }
                    >
                      {unlockedCount > 1 ? (
                        <X size={15} />
                      ) : (
                        <RotateCcw size={14} />
                      )}
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
