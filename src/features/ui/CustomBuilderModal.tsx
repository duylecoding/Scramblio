import { useMemo, useState } from "react";
import { Check, Copy, Play, Plus, Trash2 } from "lucide-react";
import {
  buildCustomPuzzleUrl,
  decodeCustomPuzzle,
  encodeCustomPuzzle,
  MAX_CLUE_LENGTH,
  MAX_CUSTOM_WORDS,
  MAX_TOTAL_LETTERS,
  MIN_CUSTOM_WORDS,
  validateCustomPuzzle,
} from "../puzzles/customCodec";
import type { Puzzle } from "../puzzles/types";
import { Modal } from "./Modal";
import styles from "./CustomBuilderModal.module.css";

interface CustomBuilderModalProps {
  open: boolean;
  onClose: () => void;
  onPlayCustom: (puzzle: Puzzle) => void;
}

export function CustomBuilderModal({
  open,
  onClose,
  onPlayCustom,
}: CustomBuilderModalProps) {
  const [theme, setTheme] = useState("");
  const [clue, setClue] = useState("");
  const [words, setWords] = useState<string[]>(["", "", "", ""]);
  const [copied, setCopied] = useState(false);

  const validation = useMemo(
    () => validateCustomPuzzle(theme, words, clue),
    [theme, words, clue]
  );

  const totalLetters = useMemo(
    () => words.reduce((sum, w) => sum + w.trim().length, 0),
    [words]
  );

  const shareUrl = useMemo(() => {
    if (!validation.valid || !validation.normalized) return "";
    return buildCustomPuzzleUrl(validation.normalized);
  }, [validation]);

  const updateWord = (idx: number, val: string) => {
    setWords((prev) => prev.map((w, i) => (i === idx ? val : w)));
    setCopied(false);
  };

  const addWordSlot = () => {
    if (words.length < MAX_CUSTOM_WORDS) {
      setWords((prev) => [...prev, ""]);
    }
  };

  const removeWordSlot = (idx: number) => {
    if (words.length > MIN_CUSTOM_WORDS) {
      setWords((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handlePlayNow = () => {
    if (!validation.valid || !validation.normalized) return;
    const encoded = encodeCustomPuzzle(validation.normalized);
    const puzzle = decodeCustomPuzzle(encoded);
    if (!puzzle) return;
    window.history.replaceState({}, "", `?p=${encoded}`);
    onPlayCustom(puzzle);
    onClose();
  };

  return (
    <Modal open={open} title="Create Custom Puzzle" onClose={onClose}>
      <div className={styles.form}>
        <label className={styles.field}>
          <span className={styles.label}>Theme / Category</span>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. Summer Picnic"
            maxLength={40}
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value);
              setCopied(false);
            }}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>
            Opening Riddle or Hint (optional)
          </span>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. Spread the checkered cloth beneath shady trees..."
            maxLength={MAX_CLUE_LENGTH}
            value={clue}
            onChange={(e) => {
              setClue(e.target.value);
              setCopied(false);
            }}
          />
        </label>

        <div className={styles.wordsHeader}>
          <span className={styles.label}>
            Words ({MIN_CUSTOM_WORDS}–{MAX_CUSTOM_WORDS})
          </span>
          <span className={styles.letterCounter}>
            {totalLetters} / {MAX_TOTAL_LETTERS} letters
          </span>
        </div>

        <div className={styles.wordInputs}>
          {words.map((word, idx) => (
            <div key={idx} className={styles.wordRow}>
              <input
                type="text"
                className={styles.input}
                placeholder={`Word ${idx + 1}`}
                maxLength={14}
                value={word}
                onChange={(e) => updateWord(idx, e.target.value)}
                aria-label={`Word ${idx + 1}`}
              />
              {words.length > MIN_CUSTOM_WORDS && (
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => removeWordSlot(idx)}
                  aria-label={`Remove word ${idx + 1}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>

        {words.length < MAX_CUSTOM_WORDS && (
          <button
            type="button"
            className={styles.addBtn}
            onClick={addWordSlot}
          >
            <Plus size={15} />
            <span>Add Word</span>
          </button>
        )}

        {!validation.valid && (theme.trim() || totalLetters > 0) && (
          <p className={styles.error} role="alert">
            {validation.error}
          </p>
        )}

        {validation.valid && shareUrl && (
          <div className={styles.shareBox}>
            <span className={styles.shareLabel}>Shareable Puzzle Link</span>
            <input
              type="text"
              readOnly
              className={styles.urlField}
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Shareable puzzle URL"
            />
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={!validation.valid}
            onClick={handleCopyLink}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? "Link Copied!" : "Copy Share Link"}</span>
          </button>

          <button
            type="button"
            className={styles.primaryBtn}
            disabled={!validation.valid}
            onClick={handlePlayNow}
          >
            <Play size={16} />
            <span>Play Now</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
