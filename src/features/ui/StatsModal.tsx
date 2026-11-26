import { useState } from "react";
import { Check, Copy, Layers, RotateCcw, Trophy } from "lucide-react";
import type { GameState } from "../game/types";
import { formatShareText } from "../stats/shareText";
import type { PlayerStats } from "../stats/types";
import { Modal } from "./Modal";
import styles from "./StatsModal.module.css";

interface StatsModalProps {
  open: boolean;
  game: GameState;
  stats: PlayerStats;
  onClose: () => void;
  onOpenPacks: () => void;
  onRestart: () => void;
}

export function StatsModal({
  open,
  game,
  stats,
  onClose,
  onOpenPacks,
  onRestart,
}: StatsModalProps) {
  const [copied, setCopied] = useState(false);

  const avgAttempts =
    stats.gamesSolved > 0
      ? (stats.totalAttempts / stats.gamesSolved).toFixed(1)
      : "—";

  const shareText = game.status === "won" ? formatShareText(game) : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal
      open={open}
      title={game.status === "won" ? "Puzzle Solved!" : "Statistics"}
      onClose={onClose}
    >
      {game.status === "won" && (
        <div className={styles.victoryCard}>
          <div className={styles.victoryTop}>
            <Trophy size={22} className={styles.trophy} />
            <div>
              <h3 className={styles.victoryHeading}>{game.puzzle.theme}</h3>
              <p className={styles.victorySub}>
                Solved in{" "}
                <strong>
                  {Math.max(1, game.attempts.length)}{" "}
                  {game.attempts.length === 1 ? "try" : "tries"}
                </strong>
                {game.hints.hintsUsed > 0
                  ? ` using ${game.hints.hintsUsed} hint${game.hints.hintsUsed === 1 ? "" : "s"}`
                  : " with zero hints"}
              </p>
            </div>
          </div>

          <pre className={styles.sharePreview} data-testid="share-preview">
            {shareText}
          </pre>

          <div className={styles.victoryActions}>
            <button
              type="button"
              className={styles.shareBtn}
              onClick={handleCopy}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? "Copied!" : "Share Result"}</span>
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                onClose();
                onOpenPacks();
              }}
            >
              <Layers size={15} />
              <span>More Puzzles</span>
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                onClose();
                onRestart();
              }}
            >
              <RotateCcw size={15} />
              <span>Replay</span>
            </button>
          </div>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statBox}>
          <span className={styles.statNum}>{stats.gamesSolved}</span>
          <span className={styles.statLabel}>Solved</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNum}>{stats.dailyStreak}</span>
          <span className={styles.statLabel}>Daily Streak</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNum}>{stats.maxDailyStreak}</span>
          <span className={styles.statLabel}>Best Streak</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNum}>{avgAttempts}</span>
          <span className={styles.statLabel}>Avg Tries</span>
        </div>
      </div>
    </Modal>
  );
}
