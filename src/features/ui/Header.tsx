import {
  BarChart3,
  Calendar,
  HelpCircle,
  Layers,
  Sparkles,
} from "lucide-react";
import type { GameMode } from "../puzzles/types";
import styles from "./Header.module.css";

interface HeaderProps {
  mode: GameMode;
  dailyStreak: number;
  onSelectDaily: () => void;
  onOpenPacks: () => void;
  onOpenCustom: () => void;
  onOpenStats: () => void;
  onOpenHelp: () => void;
}

export function Header({
  mode,
  dailyStreak,
  onSelectDaily,
  onOpenPacks,
  onOpenCustom,
  onOpenStats,
  onOpenHelp,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logoTile} aria-hidden="true">
          S
        </span>
        <div>
          <h1 className={styles.title}>Scramblio</h1>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Game modes">
        <button
          type="button"
          className={`${styles.navBtn} ${mode === "daily" ? styles.active : ""}`}
          onClick={onSelectDaily}
        >
          <Calendar size={15} />
          <span>Daily</span>
        </button>
        <button
          type="button"
          className={`${styles.navBtn} ${mode === "pack" ? styles.active : ""}`}
          onClick={onOpenPacks}
        >
          <Layers size={15} />
          <span>Packs</span>
        </button>
        <button
          type="button"
          className={`${styles.navBtn} ${mode === "custom" ? styles.active : ""}`}
          onClick={onOpenCustom}
        >
          <Sparkles size={15} />
          <span>Create</span>
        </button>
      </nav>

      <div className={styles.actions}>
        {dailyStreak > 0 && (
          <span className={styles.streakBadge} title="Current daily streak">
            🔥 {dailyStreak}
          </span>
        )}
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onOpenStats}
          aria-label="Statistics"
          title="Statistics"
        >
          <BarChart3 size={18} />
        </button>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onOpenHelp}
          aria-label="How to play"
          title="How to play"
        >
          <HelpCircle size={18} />
        </button>
      </div>
    </header>
  );
}
