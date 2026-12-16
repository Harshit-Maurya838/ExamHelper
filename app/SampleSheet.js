"use client";

import Link from "next/link";
import { useState } from "react";
import s from "./notes.module.css";

const LETTERS = "ABCDE";

// A staple as a photocopier reproduces it: flat toner, crown plus two legs.
export const Staple = ({ className }) => (
  <svg className={className} viewBox="0 0 34 12" aria-hidden="true">
    <path d="M3 9 L4 3.5 L30 2.5 L31 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The hero's live question: answer it and it gets marked in highlighter and red pen.
export default function SampleSheet({ samples, total }) {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const q = samples[n];
  const right = q.answer[0];
  const marked = picked !== null;
  const [session, topic] = q.section.split(": ");

  return (
    <div className={`${s.sheet} ${s.heroSheet}`}>
      <Staple className={s.staple} />
      <p className={s.sheetHead}>
        Featured: AWS CLF-C02 · {session} · {topic}
        <span className={s.qNo}>Q{q.id}</span>
      </p>
      <p className={s.sheetQ} id="sample-q">{q.question}</p>
      <ul className={s.opts} aria-labelledby="sample-q">
        {q.options.map((opt, k) => {
          const l = LETTERS[k];
          const isPicked = picked === l;
          const state = !marked ? "" : l === right ? "" : isPicked ? s.isWrong : s.isOther;
          return (
            <li key={l}>
              <button className={`${s.opt} ${state} ${isPicked ? s.isPicked : ""}`} onClick={() => !marked && setPicked(l)} aria-pressed={isPicked} aria-disabled={marked}>
                <span className={s.optLetter}>
                  {l}
                  {marked && l === right && picked !== right && (
                    <svg className={s.penCircle} viewBox="0 0 40 40" aria-hidden="true">
                      <path pathLength="1" d="M21 4 C 8 3, 2 14, 5 24 C 8 35, 26 38, 34 28 C 40 19, 35 6, 22 5 C 17 5, 12 7, 10 10" />
                    </svg>
                  )}
                </span>
                <span className={s.optText}>
                  <span className={s.hlBar} aria-hidden="true" />
                  {opt}
                </span>
                {marked && l === right && picked === right && (
                  <svg className={s.penTick} viewBox="0 0 40 32" aria-label="Correct">
                    <path pathLength="1" d="M4 17 C 8 19, 12 23, 15 28 C 20 18, 28 8, 37 3" />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={s.verdict} aria-live="polite">
        {!marked && <span className={s.sheetHint}>Tap an answer to get it marked.</span>}
        {marked && (
          <p className={s.penNote}>
            {picked === right ? "Correct! " : `Not quite. It's ${right}. `}
            {q.explanation}
          </p>
        )}
      </div>
      <p className={s.sheetFoot}>
        <button className={s.penButton} onClick={() => { setN((n + 1) % samples.length); setPicked(null); }}>
          {marked ? "Another question" : "Skip this one"}
        </button>
        <Link href="/practice" className={s.more}>{total - 1} more in the practice app</Link>
      </p>
    </div>
  );
}
