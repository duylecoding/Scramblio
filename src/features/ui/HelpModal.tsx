import { Modal } from "./Modal";
import styles from "./HelpModal.module.css";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  return (
    <Modal open={open} title="How to Play Scramblio" onClose={onClose}>
      <div className={styles.content}>
        <p className={styles.intro}>
          Every letter from the hidden theme words has been mixed into one
          scrambled bank. Separate the letters back into the matching words!
        </p>

        <ol className={styles.steps}>
          <li>
            Click tiles in the <strong>Letter Bank</strong> (or type directly on
            your keyboard) to build words row by row.
          </li>
          <li>
            Use <strong>New Line</strong> (or press <kbd>Enter</kbd>) to start
            another word row.
          </li>
          <li>
            Once <strong>every letter</strong> is placed, hit{" "}
            <strong>Submit Board</strong> to check your answer.
          </li>
        </ol>

        <div className={styles.legend}>
          <h3 className={styles.sectionTitle}>Feedback Colors</h3>
          <div className={styles.legendRow}>
            <span className={`${styles.swatch} ${styles.correct}`}>TREE</span>
            <span>Exact theme word — locks in place!</span>
          </div>
          <div className={styles.legendRow}>
            <span className={`${styles.swatch} ${styles.anagram}`}>ACNE</span>
            <span>Right letters for a target word, wrong order (anagram).</span>
          </div>
          <div className={styles.legendRow}>
            <span className={`${styles.swatch} ${styles.miss}`}>TREN</span>
            <span>Not a match — swap letters with other unlocked rows.</span>
          </div>
        </div>

        <div className={styles.shortcuts}>
          <h3 className={styles.sectionTitle}>Keyboard Shortcuts</h3>
          <div className={styles.shortcutGrid}>
            <span>
              <kbd>A</kbd>–<kbd>Z</kbd>
            </span>
            <span>Place matching letter from bank</span>
            <span>
              <kbd>Backspace</kbd>
            </span>
            <span>Return last letter (or remove empty row)</span>
            <span>
              <kbd>Enter</kbd>
            </span>
            <span>New Line (or Submit when bank is empty)</span>
            <span>
              <kbd>↑</kbd> / <kbd>↓</kbd> / <kbd>Tab</kbd>
            </span>
            <span>Switch active row</span>
            <span>
              <kbd>Space</kbd>
            </span>
            <span>Shuffle remaining bank letters</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
