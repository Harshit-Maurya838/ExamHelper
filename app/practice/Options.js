import s from "../notes.module.css";

export const LETTERS = "ABCDEFGH";

// One question's options. Before marking, picks show as a highlighter sweep; once `checked`,
// the right answer gets a red tick (if picked) or circle (if missed) and wrong picks are struck through.
export default function Options({ q, picked, checked, onToggle, labelledBy }) {
  return (
    <ul className={s.opts} aria-labelledby={labelledBy}>
      {q.options.map((opt, k) => {
        const l = LETTERS[k];
        const isPicked = picked.includes(l);
        const inAnswer = q.answer.includes(l);
        const state = !checked ? "" : inAnswer ? "" : isPicked ? s.isWrong : s.isOther;
        return (
          <li key={l}>
            <button className={`${s.opt} ${state} ${isPicked ? s.isPicked : ""}`} onClick={() => onToggle?.(l)} aria-pressed={isPicked} aria-disabled={checked || !onToggle}>
              <span className={s.optLetter}>
                {l}
                {checked && inAnswer && !isPicked && (
                  <svg className={s.penCircle} viewBox="0 0 40 40" aria-label="Correct answer">
                    <path pathLength="1" d="M21 4 C 8 3, 2 14, 5 24 C 8 35, 26 38, 34 28 C 40 19, 35 6, 22 5 C 17 5, 12 7, 10 10" />
                  </svg>
                )}
              </span>
              <span className={s.optText}>
                <span className={s.hlBar} aria-hidden="true" />
                {opt}
              </span>
              {checked && inAnswer && isPicked && (
                <svg className={s.penTick} viewBox="0 0 40 32" aria-label="Correct">
                  <path pathLength="1" d="M4 17 C 8 19, 12 23, 15 28 C 20 18, 28 8, 37 3" />
                </svg>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export const isRight = (q, picked) => picked.length === q.answer.length && picked.every((l) => q.answer.includes(l));
