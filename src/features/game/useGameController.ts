import { useCallback, useEffect, useRef, useState } from "react";
import { getDailyPuzzle } from "../puzzles/daily";
import { readCustomPuzzleFromSearch } from "../puzzles/customCodec";
import type { GameMode, Puzzle } from "../puzzles/types";
import { loadStats, recordPuzzleWin, saveStats } from "../stats/storage";
import type { PlayerStats } from "../stats/types";
import {
  addRow,
  backspaceActiveRow,
  clearAllUnlocked,
  clearOrRemoveRow,
  createInitialGameState,
  placeLetterByChar,
  placeTileFromBank,
  returnTileToBank,
  selectRow,
  shuffleBank,
  submitBoard,
  switchActiveRow,
} from "./engine";
import {
  revealFirstLetterHint,
  revealLengthsHint,
  solveOneWordHint,
} from "./hints";
import type { GameState } from "./types";

function getStartingState(): GameState {
  const custom = readCustomPuzzleFromSearch(window.location.search);
  if (custom) {
    return createInitialGameState(custom, "custom");
  }
  const daily = getDailyPuzzle();
  return createInitialGameState(daily.puzzle, "daily", {
    seed: daily.seed,
    dailyNumber: daily.dailyNumber,
    dateKey: daily.dateKey,
  });
}

export function useGameController(options: {
  keyboardDisabled: boolean;
  onWin?: () => void;
}) {
  const [game, setGame] = useState<GameState>(() => getStartingState());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const winHandledRef = useRef<boolean>(false);
  const onWinRef = useRef(options.onWin);
  onWinRef.current = options.onWin;

  useEffect(() => {
    if (game.status === "won" && !winHandledRef.current) {
      winHandledRef.current = true;
      setStats((curStats) => {
        const updated = recordPuzzleWin(curStats, {
          puzzleId: game.puzzle.id,
          mode: game.mode,
          dateKey: game.dateKey,
          attempts: game.attempts.length,
          hintsUsed: game.hints.hintsUsed,
        });
        saveStats(updated);
        return updated;
      });
      onWinRef.current?.();
    } else if (game.status === "playing") {
      winHandledRef.current = false;
    }
  }, [
    game.status,
    game.puzzle.id,
    game.mode,
    game.dateKey,
    game.attempts.length,
    game.hints.hintsUsed,
  ]);

  const loadDaily = useCallback(() => {
    const daily = getDailyPuzzle();
    if (window.location.search.includes("p=")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    winHandledRef.current = false;
    setGame(
      createInitialGameState(daily.puzzle, "daily", {
        seed: daily.seed,
        dailyNumber: daily.dailyNumber,
        dateKey: daily.dateKey,
      })
    );
  }, []);

  const loadPuzzle = useCallback((puzzle: Puzzle, mode: GameMode = "pack") => {
    if (mode !== "custom" && window.location.search.includes("p=")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    winHandledRef.current = false;
    setGame(createInitialGameState(puzzle, mode));
  }, []);

  const restartCurrent = useCallback(() => {
    winHandledRef.current = false;
    setGame((prev) =>
      createInitialGameState(prev.puzzle, prev.mode, {
        dailyNumber: prev.dailyNumber,
        dateKey: prev.dateKey,
      })
    );
  }, []);

  const handlePlaceTile = useCallback((tileId: string) => {
    setGame((prev) => placeTileFromBank(prev, tileId));
  }, []);

  const handleReturnTile = useCallback((rowId: string, tileId: string) => {
    setGame((prev) => returnTileToBank(prev, rowId, tileId));
  }, []);

  const handleAddRow = useCallback(() => {
    setGame((prev) => addRow(prev));
  }, []);

  const handleClearRow = useCallback((rowId: string) => {
    setGame((prev) => clearOrRemoveRow(prev, rowId));
  }, []);

  const handleSelectRow = useCallback((rowId: string) => {
    setGame((prev) => selectRow(prev, rowId));
  }, []);

  const handleShuffle = useCallback(() => {
    setGame((prev) => shuffleBank(prev));
  }, []);

  const handleClearUnlocked = useCallback(() => {
    setGame((prev) => clearAllUnlocked(prev));
  }, []);

  const handleSubmit = useCallback(() => {
    setGame((prev) => submitBoard(prev));
  }, []);

  const handleRevealLengths = useCallback(() => {
    setGame((prev) => revealLengthsHint(prev));
  }, []);

  const handleRevealFirstLetter = useCallback(() => {
    setGame((prev) => revealFirstLetterHint(prev));
  }, []);

  const handleSolveOneWord = useCallback(() => {
    setGame((prev) => solveOneWordHint(prev));
  }, []);

  useEffect(() => {
    if (options.keyboardDisabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        setGame((prev) => placeLetterByChar(prev, e.key).state);
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        setGame((prev) => backspaceActiveRow(prev));
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        setGame((prev) => {
          if (prev.status !== "playing") return prev;
          return prev.bank.length === 0 ? submitBoard(prev) : addRow(prev);
        });
        return;
      }

      if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey)) {
        e.preventDefault();
        setGame((prev) => switchActiveRow(prev, 1));
        return;
      }

      if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
        e.preventDefault();
        setGame((prev) => switchActiveRow(prev, -1));
        return;
      }

      if (e.key === " ") {
        e.preventDefault();
        setGame((prev) => shuffleBank(prev));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [options.keyboardDisabled]);

  return {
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
  };
}
