"use client";

import { useEffect, useRef, useState } from "react";
import { Staple } from "../SampleSheet";
import s from "../notes.module.css";
import Options, { LETTERS, isRight } from "./Options";
import p from "./practice.module.css";
import { plural, shuffle } from "./util";

const NEGATIVE = [
  ["0", "No negative marking"],
  ["0.25", "−¼ mark per wrong answer"],
  ["0.33", "−⅓ mark per wrong answer"],
  ["1", "−1 mark per wrong answer"],
];
// Time per question when a set has no real exam to copy: the CLF-C02 pace (90 min for 65).
const defaultMinutes = (n) => Math.max(5, Math.round((n * 90) / 65));
const fmtMarks = (m) => (Number.isInteger(m) ? String(m) : m.toFixed(2).replace(/0+$/, ""));

export function ExamSetup({ set, onStart, onCancel }) {
  const preset = set.exam; // a featured set can mirror its real exam (questions, minutes, scaled score)
  const max = set.questions.length;
  const [count, setCount] = useState(Math.min(preset?.questions ?? 65, max));
  const [minutes, setMinutes] = useState(preset?.minutes ?? defaultMinutes(Math.min(65, max)));
  const [minutesTouched, setMinutesTouched] = useState(false);
  const [negative, setNegative] = useState("0");
  const fullLength = preset && count === Math.min(preset.questions, max);

  const changeCount = (v) => {
    const n = Math.min(max, Math.max(1, Number(v) || 1));
    setCount(n);
    if (!minutesTouched) setMinutes(preset && n === Math.min(preset.questions, max) ? preset.minutes : defaultMinutes(n));
  };

  return (
    <section className={`${s.sheet} ${p.quizSheet}`}>
      <Staple className={s.staple} />
      <p className={p.runHead}><span>{set.title}</span></p>
      <h2 className={p.setTitle}>Mock exam</h2>
      <p className={p.lead}>
        Answer every question first, then see your marks. You can move between questions and change answers until you submit or time runs out.
      </p>
      <div className={p.formGrid}>
        <label className={p.field}>
          <span>Questions</span>
          <input type="number" min={1} max={max} value={count} onChange={(e) => changeCount(e.target.value)} />
          <small>out of {max}, picked at random</small>
        </label>
        <label className={p.field}>
          <span>Time (minutes)</span>
          <input type="number" min={1} max={600} value={minutes} onChange={(e) => { setMinutesTouched(true); setMinutes(Math.max(1, Number(e.target.value) || 1)); }} />
          <small>{preset ? `the real exam: ${preset.questions} questions in ${preset.minutes} minutes` : "about 1.4 minutes a question"}</small>
        </label>
        <label className={p.field}>
          <span>Marking</span>
          <select value={negative} onChange={(e) => setNegative(e.target.value)}>
            {NEGATIVE.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
          <small>unanswered questions score 0</small>
        </label>
      </div>
      {preset?.scaled && (
        <p className={p.hint}>
          {fullLength
            ? `At full length you also get an estimated scaled score out of ${preset.scaled.max} (pass mark ${preset.scaled.pass}).`
            : `Use ${preset.questions} questions to also get an estimated scaled score.`}
        </p>
      )}
      <div className={p.quizFoot}>
        <button
          className={s.cta}
          onClick={() =>
            onStart({
              questions: shuffle(set.questions).slice(0, count),
              minutes,
              negative: Number(negative),
              scaled: fullLength ? preset.scaled : null,
            })
          }
        >
          Start the {minutes}-minute exam
        </button>
        <button className={p.quiet} onClick={onCancel}>Back to sets</button>
      </div>
    </section>
  );
}

export function Exam({ title, config, onSubmit, onQuit }) {
  const { questions, minutes } = config;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState(() => questions.map(() => []));
  const [endAt] = useState(() => Date.now() + minutes * 60_000);
  const [now, setNow] = useState(() => Date.now());
  const sheetRef = useRef(null);
  const left = Math.max(0, endAt - now);
  const timeUp = left === 0;
  const q = questions[i];
  const unanswered = answers.filter((a) => a.length === 0).length;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    // Closing the tab mid-exam would lose it, so the browser asks first.
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(t);
      window.removeEventListener("beforeunload", warn);
    };
  }, []);

  useEffect(() => {
    if (timeUp) onSubmit(answers, true);
  }, [timeUp]); // eslint-disable-line react-hooks/exhaustive-deps -- submit once, with the answers of the render where time ran out

  useEffect(() => {
    if (sheetRef.current?.getBoundingClientRect().top < 0) sheetRef.current.scrollIntoView({ block: "start" });
  }, [i]);

  const toggle = (l) => {
    const cur = answers[i];
    const next = q.answer.length === 1 ? [l] : cur.includes(l) ? cur.filter((x) => x !== l) : cur.length < q.answer.length ? [...cur, l] : cur;
    setAnswers(answers.map((a, k) => (k === i ? next : a)));
  };
  const go = (k) => setI(Math.min(questions.length - 1, Math.max(0, k)));
  const submit = () => {
    if (unanswered && !confirm(`${plural(unanswered, "question")} still unanswered. Submit anyway?`)) return;
    onSubmit(answers, false);
  };

  // Keyboard: A–E (or 1–5) pick, ← → move between questions.
  const onKey = useRef(null);
  onKey.current = (e) => {
    if (e.target.closest("input, select, textarea")) return;
    const k = e.key.toUpperCase();
    const idx = /^[1-8]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
    if (k.length === 1 && idx >= 0 && idx < q.options.length) toggle(LETTERS[idx]);
    else if (e.key === "ArrowRight") go(i + 1);
    else if (e.key === "ArrowLeft") go(i - 1);
  };
  useEffect(() => {
    const h = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && onKey.current?.(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");

  return (
    <section className={`${s.sheet} ${p.quizSheet}`} ref={sheetRef}>
      <Staple className={s.staple} />
      <div className={p.runHead}>
        <span>{title} · mock exam</span>
        <span className={`${p.timer} ${left < 5 * 60_000 ? p.timerLow : ""}`} role="timer" aria-label={`${mm} minutes ${ss} seconds left`}>
          {mm}:{ss}
        </span>
      </div>
      <div className={p.progress} aria-hidden="true">
        <span style={{ width: `${((questions.length - unanswered) / questions.length) * 100}%` }} />
      </div>

      <p className={p.qCount}>Question {i + 1} of {questions.length}</p>
      <h2 className={`${s.sheetQ} ${p.question}`} id="exam-q">{q.question}</h2>
      <p className={p.hint}>
        {q.answer.length > 1 ? `Choose ${q.answer.length}.` : "Choose one."}
        <span className={p.keys}> Keys A–{LETTERS[q.options.length - 1]} to pick, ← → to move.</span>
      </p>
      <Options q={q} picked={answers[i]} checked={false} onToggle={toggle} labelledBy="exam-q" />

      <div className={p.quizFoot}>
        <div className={p.actions}>
          <button className={p.btn} onClick={() => go(i - 1)} disabled={i === 0}>Previous</button>
          {i < questions.length - 1 ? (
            <button className={p.btn} onClick={() => go(i + 1)}>Next</button>
          ) : (
            <button className={s.cta} onClick={submit}>Submit exam</button>
          )}
        </div>
        <button className={p.quiet} onClick={() => confirm("Quit the exam? Your answers will be lost.") && onQuit()}>Quit</button>
      </div>

      <h3 className={p.tocHead}>All questions <small className={p.paletteKey}>({questions.length - unanswered} answered)</small></h3>
      <ol className={p.palette}>
        {questions.map((_, k) => (
          <li key={k}>
            <button
              className={`${p.pal} ${answers[k].length ? p.palDone : ""} ${k === i ? p.palNow : ""}`}
              onClick={() => go(k)}
              aria-label={`Question ${k + 1}, ${answers[k].length ? "answered" : "not answered"}`}
              aria-current={k === i ? "step" : undefined}
            >
              {k + 1}
            </button>
          </li>
        ))}
      </ol>
      {i < questions.length - 1 && (
        <p className={p.sheetFoot}>
          <button className={p.quiet} onClick={submit}>Submit the exam now</button>
        </p>
      )}
    </section>
  );
}

const PenLoop = () => (
  <svg viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true">
    <path d="M120 8 C 50 2, 6 20, 6 46 C 6 74, 70 86, 128 83 C 190 80, 216 64, 214 40 C 212 16, 170 4, 92 12" />
  </svg>
);

export function ExamResult({ title, config, answers, timedOut, onRetry, onNewExam, onBack }) {
  const { questions, negative, scaled } = config;
  const [onlyMissed, setOnlyMissed] = useState(true);
  const results = questions.map((q, k) => ({ q, picked: answers[k], state: !answers[k].length ? "blank" : isRight(q, answers[k]) ? "right" : "wrong" }));
  const right = results.filter((r) => r.state === "right").length;
  const wrong = results.filter((r) => r.state === "wrong").length;
  const blank = results.length - right - wrong;
  const marks = right - negative * wrong;
  const missed = results.filter((r) => r.state !== "right");
  // Linear estimate only: AWS's real scaling is not published, so this is labelled as rough.
  const est = scaled && Math.round(scaled.min + ((scaled.max - scaled.min) * right) / questions.length);

  return (
    <section className={`${s.sheet} ${p.quizSheet}`}>
      <Staple className={s.staple} />
      <p className={p.runHead}><span>{title} · mock exam</span></p>
      <h2 className={p.setTitle}>{timedOut ? "Time's up. Marked." : "Marked."}</h2>
      <div className={p.scoreRow}>
        <p className={p.score}>
          <PenLoop />
          {fmtMarks(marks)}/{questions.length}
        </p>
        <div className={p.scoreNote}>
          <p>{right} right · {wrong} wrong · {blank} not answered{negative ? ` · −${fmtMarks(negative)} per wrong answer` : ""}</p>
          {est != null && (
            <p className={est >= scaled.pass ? p.pass : p.fail}>
              Estimated scaled score {est}/{scaled.max}: {est >= scaled.pass ? "above" : "below"} the {scaled.pass} pass mark.
              <small> A rough guide; the real exam scales scores its own way.</small>
            </p>
          )}
        </div>
      </div>
      <div className={p.actions}>
        {missed.length > 0 && <button className={s.cta} onClick={() => onRetry(missed.map((r) => r.q))}>Practise the {missed.length} I missed</button>}
        <button className={missed.length ? p.btn : s.cta} onClick={onNewExam}>New mock exam</button>
        <button className={p.btn} onClick={onBack}>Back to sets</button>
      </div>

      <div className={p.reviewHead}>
        <h3 className={p.tocHead}>Review your answers</h3>
        <label className={p.check}>
          <input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} /> Only the ones I missed
        </label>
      </div>
      <ol className={p.review}>
        {results.map((r, k) =>
          onlyMissed && r.state === "right" ? null : (
            <li key={k} className={p.reviewItem}>
              <p className={p.qCount}>Question {k + 1}{r.state === "blank" ? " · not answered" : ""}</p>
              <h4 className={`${s.sheetQ} ${p.question}`} id={`rq-${k}`}>{r.q.question}</h4>
              <Options q={r.q} picked={r.picked} checked labelledBy={`rq-${k}`} />
              <p className={s.penNote}>
                {r.state === "right" ? "Correct! " : `It's ${r.q.answer.join(" and ")}. `}
                {r.q.explanation}
              </p>
            </li>
          )
        )}
        {onlyMissed && missed.length === 0 && <li className={p.hint}>Nothing missed. Every answer was right.</li>}
      </ol>
    </section>
  );
}
