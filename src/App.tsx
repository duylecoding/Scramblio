import { useState } from "react";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { useGameController } from "./features/game/useGameController";
import { ActionBar } from "./features/ui/ActionBar";
import { CustomBuilderModal } from "./features/ui/CustomBuilderModal";
import { GameBoard } from "./features/ui/GameBoard";
import { Header } from "./features/ui/Header";
import { HelpModal } from "./features/ui/HelpModal";
import { HintPanel } from "./features/ui/HintPanel";
import { LetterBank } from "./features/ui/LetterBank";
import { PuzzleDrawer } from "./features/ui/PuzzleDrawer";
import { StatsModal } from "./features/ui/StatsModal";
import styles from "./App.module.css";

type ActiveModal = "none" | "packs" | "custom" | "stats" | "help";

export function App() {
  const [modal, setModal] = useState<ActiveModal>("none");
  const [hintsOpen, setHintsOpen] = useState(false);
  const [clueHidden, setClueHidden] = useState(false);

  const {
    game,
    stats,
    loadDaily,
    loadPuzzle,
    restartCurrent,
    handlePlaceTile,
    handleReturnTile,
    handleAddRow,
    handleClearRow,
    handleSelectRow,
    handleShuffle,
    handleClearUnlocked,
    handleSubmit,
    handleRevealLengths,
    handleRevealFirstLetter,
    handleSolveOneWord,
  } = useGameController({
    keyboardDisabled: modal !== "none",
    onWin: () => setModal("stats"),
  });

  const unlockedHasTiles = game.rows.some(
    (r) => !r.locked && r.tiles.length > 0
  );

  const modeLabel =
    game.mode === "daily" && game.dailyNumber
      ? `Daily #${game.dailyNumber}`
      : game.mode === "custom"
        ? "Custom Puzzle"
        : game.puzzle.pack;

  return (
    <div className={styles.page}>
      <Header
        mode={game.mode}
        dailyStreak={stats.dailyStreak}
        onSelectDaily={() => {
          setHintsOpen(false);
          loadDaily();
        }}
        onOpenPacks={() => setModal("packs")}
        onOpenCustom={() => setModal("custom")}
        onOpenStats={() => setModal("stats")}
        onOpenHelp={() => setModal("help")}
      />

      <main className={styles.main}>
        <section className={styles.themeBanner} aria-label="Puzzle theme">
          <div className={styles.badges}>
            <span className={styles.modePill}>{modeLabel}</span>
            <span
              className={`${styles.diffPill} ${styles[game.puzzle.difficulty]}`}
            >
              {game.puzzle.difficulty}
            </span>
            {game.attempts.length > 0 && (
              <span className={styles.attemptPill}>
                Tries: {game.attempts.length}
              </span>
            )}
          </div>
          <h2 className={styles.themeTitle}>{game.puzzle.theme}</h2>
          <p className={styles.themeSub}>
            Unscramble all letters into{" "}
            <strong>{game.puzzle.words.length}</strong> themed words
          </p>

          {game.puzzle.clue && (
            <div className={styles.clueCard} data-testid="puzzle-clue">
              <Sparkles size={15} className={styles.clueIcon} aria-hidden="true" />
              {clueHidden ? (
                <span className={styles.clueHiddenText}>
                  Opening riddle hidden
                </span>
              ) : (
                <p className={styles.clueText}>&ldquo;{game.puzzle.clue}&rdquo;</p>
              )}
              <button
                type="button"
                className={styles.clueToggle}
                onClick={() => setClueHidden((prev) => !prev)}
                aria-label={clueHidden ? "Show opening riddle" : "Hide opening riddle"}
                title={clueHidden ? "Show riddle" : "Hide riddle"}
              >
                {clueHidden ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            </div>
          )}
        </section>

        {game.lastMessage && (
          <div
            className={`${styles.toast} ${game.status === "won" ? styles.toastWon : ""}`}
            role="status"
            aria-live="polite"
          >
            {game.lastMessage}
          </div>
        )}

        <GameBoard
          rows={game.rows}
          activeRowId={game.activeRowId}
          maxRows={game.puzzle.words.length}
          shakeCount={game.shakeCount}
          bankMissCount={game.bankMissCount}
          lastMissedLetter={game.lastMissedLetter}
          onSelectRow={handleSelectRow}
          onReturnTile={handleReturnTile}
          onClearRow={handleClearRow}
        />

        {hintsOpen && game.status === "playing" && (
          <HintPanel
            game={game}
            onRevealLengths={handleRevealLengths}
            onRevealFirstLetter={handleRevealFirstLetter}
            onSolveOneWord={handleSolveOneWord}
          />
        )}

        <LetterBank
          bank={game.bank}
          gameWon={game.status === "won"}
          bankMissCount={game.bankMissCount}
          lastMissedLetter={game.lastMissedLetter}
          onPlaceTile={handlePlaceTile}
        />

        <ActionBar
          canAddRow={game.rows.length < game.puzzle.words.length}
          canShuffle={game.bank.length > 1}
          canClearUnlocked={unlockedHasTiles}
          readyToSubmit={game.bank.length === 0}
          gameWon={game.status === "won"}
          hintsOpen={hintsOpen}
          onAddRow={handleAddRow}
          onShuffle={handleShuffle}
          onClearUnlocked={handleClearUnlocked}
          onToggleHints={() => setHintsOpen((prev) => !prev)}
          onSubmit={handleSubmit}
          onRestart={() => {
            setHintsOpen(false);
            restartCurrent();
          }}
          onOpenResults={() => setModal("stats")}
        />
      </main>

      <PuzzleDrawer
        open={modal === "packs"}
        currentPuzzleId={game.puzzle.id}
        completedPuzzles={stats.completedPuzzles}
        onSelectPuzzle={(puzzle) => {
          setHintsOpen(false);
          loadPuzzle(puzzle, "pack");
        }}
        onClose={() => setModal("none")}
      />

      <CustomBuilderModal
        open={modal === "custom"}
        onClose={() => setModal("none")}
        onPlayCustom={(puzzle) => {
          setHintsOpen(false);
          loadPuzzle(puzzle, "custom");
        }}
      />

      <StatsModal
        open={modal === "stats"}
        game={game}
        stats={stats}
        onClose={() => setModal("none")}
        onOpenPacks={() => setModal("packs")}
        onRestart={() => {
          setHintsOpen(false);
          restartCurrent();
        }}
      />

      <HelpModal open={modal === "help"} onClose={() => setModal("none")} />
    </div>
  );
}

export default App;
