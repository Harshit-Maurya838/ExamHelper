"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FEATURED as FEATURED_RAW } from "../../data/featured";
import { decodeSet } from "../../lib/share.mjs";
import { parseSetText, validateSet } from "../../lib/validate.mjs";
import { Footer, TopBar } from "../chrome";
import { Staple } from "../SampleSheet";
import s from "../notes.module.css";
import { Exam, ExamResult, ExamSetup } from "./Exam";
import Options, { LETTERS } from "./Options";
import p from "./practice.module.css";
import PrintView from "./PrintView";
import { SharedImport, SharePanel } from "./Share";
import { plural, sectionsOf, shuffle } from "./util";

const STORAGE_KEY = "examhelper.sets";
const FEATURED = FEATURED_RAW.map((x) => ({ ...validateSet(x), id: x.id, short: x.short, exam: x.exam, featured: true }));
const OWN = "own"; // tab id of "Add your own set"

const AI_PROMPT = `You are helping me build a practice quiz. Read the syllabus or question paper I have attached and reply with ONLY valid JSON (no markdown code fences, no extra text) in exactly this format:

{
  "title": "Short name of the exam or subject",
  "questions": [
    {
      "section": "Unit or topic name",
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": ["B"],
      "explanation": "One or two sentences on why that answer is correct"
    }
  ]
}

Rules:
- If I attached questions, use those questions. If I attached a syllabus, write exam-style multiple-choice questions that cover every topic in it.
- Use 4 options per question. For "Choose TWO" questions use 5 options and put both letters in "answer", e.g. ["A", "D"].
- "answer" uses option letters: A is the first option, B the second, and so on.
- Write at least 50 questions, grouped by "section". Every answer must be correct and the explanation must support it.
- If the output is too long for one reply, give the first part as a complete JSON object, and give the next part as another complete JSON object when I say "continue".`;

const PenLoop = () => (
  <svg viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true">
    <path d="M120 8 C 50 2, 6 20, 6 46 C 6 74, 70 86, 128 83 C 190 80, 216 64, 214 40 C 212 16, 170 4, 92 12" />
  </svg>
);

export default function Practice() {
  const [userSets, setUserSets] = useState([]);
  // What replaces the set list: { kind: "quiz" | "setup" | "exam" | "result" | "print", ... }; null shows the list.
  const [mode, setMode] = useState(null);
  const [active, setActive] = useState(FEATURED[0].id); // which tab is open: a set id, or OWN
  const [pendingShare, setPendingShare] = useState(null); // { set } or { error } from a #share= link

  useEffect(() => {
    try {
      setUserSets(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
    } catch {
      setUserSets([]);
    }
    // "#own" comes from the landing page's "Bring your own syllabus"; "#share=..." is a set shared by link.
    const fromHash = () => {
      const h = window.location.hash;
      if (h === "#own") setActive(OWN);
      if (!h.startsWith("#share=")) return;
      setActive(OWN);
      setMode(null);
      decodeSet(h.slice(7)).then((set) => setPendingShare({ set }), () => setPendingShare({ error: true }));
      history.replaceState(null, "", "/practice"); // keep the long code out of the address bar and history
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const saveUserSets = (sets) => {
    setUserSets(sets);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
  };

  return (
    <div className={s.page}>
      <TopBar width={860} />
      <main className={p.main}>
        {mode?.kind === "quiz" ? (
          <Quiz key={mode.key} quiz={mode} onExit={() => setMode(null)} onRetry={(questions) => setMode({ ...mode, key: Date.now(), questions })} />
        ) : mode?.kind === "setup" ? (
          <ExamSetup set={mode.set} onCancel={() => setMode(null)} onStart={(config) => setMode({ kind: "exam", set: mode.set, config, key: Date.now() })} />
        ) : mode?.kind === "exam" ? (
          <Exam
            key={mode.key}
            title={mode.set.title}
            config={mode.config}
            onQuit={() => setMode(null)}
            onSubmit={(answers, timedOut) => setMode({ ...mode, kind: "result", answers, timedOut })}
          />
        ) : mode?.kind === "result" ? (
          <ExamResult
            title={mode.set.title}
            config={mode.config}
            answers={mode.answers}
            timedOut={mode.timedOut}
            onRetry={(questions) => setMode({ kind: "quiz", key: Date.now(), title: `${mode.set.title} · Missed in mock exam`, questions })}
            onNewExam={() => setMode({ kind: "setup", set: mode.set })}
            onBack={() => setMode(null)}
          />
        ) : mode?.kind === "print" ? (
          <PrintView set={mode.set} onBack={() => setMode(null)} />
        ) : (
          <>
            <h1 className={p.h1}>Your question sets</h1>
            <p className={p.intro}>Pick a set and practise. Everything stays in this browser: no account, no server.</p>
            <SetTabs
              featured={FEATURED.map((x) => ({ id: x.id, label: x.short || x.title, count: x.questions.length }))}
              own={[...userSets.map((x) => ({ id: x.id, label: x.title, count: x.questions.length })), { id: OWN, label: "Add your own set", add: true }]}
              active={active}
              onSelect={setActive}
            />
            {(() => {
              const set = [...FEATURED, ...userSets].find((x) => x.id === active);
              return set ? (
                <SetSheet
                  key={set.id}
                  set={set}
                  panelOf={set.id}
                  onStart={(questions, label) => setMode({ kind: "quiz", key: Date.now(), title: `${set.title} · ${label}`, questions })}
                  onMock={() => setMode({ kind: "setup", set })}
                  onPrint={() => setMode({ kind: "print", set })}
                  onDelete={
                    set.featured
                      ? null
                      : () => {
                          if (!confirm(`Delete "${set.title}" from this browser?`)) return;
                          saveUserSets(userSets.filter((x) => x.id !== set.id));
                          setActive(FEATURED[0].id);
                        }
                  }
                />
              ) : (
                <>
                  {pendingShare && (
                    <SharedImport
                      pending={pendingShare}
                      onDismiss={() => setPendingShare(null)}
                      onAdd={() => {
                        const id = `set-${Date.now()}`;
                        saveUserSets([...userSets, { ...pendingShare.set, id }]);
                        setPendingShare(null);
                        setActive(id);
                      }}
                    />
                  )}
                  <Importer
                    onImport={(set) => {
                      const id = `set-${Date.now()}`;
                      saveUserSets([...userSets, { ...set, id }]);
                      setActive(id); // jump straight to the new set
                    }}
                  />
                </>
              );
            })()}
          </>
        )}
      </main>
      <Footer width={860} />
    </div>
  );
}

// Tabs to move between sets. Arrow keys move along the row, as with standard tabs.
function SetTabs({ featured, own, active, onSelect }) {
  const tabs = [...featured, ...own];
  const listRef = useRef(null);
  // Keep the open tab visible: after adding a set the page may be scrolled down, and on phones the row scrolls sideways.
  useEffect(() => {
    listRef.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  const onKeyDown = (e) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!k) return;
    const i = (tabs.findIndex((t) => t.id === active) + k + tabs.length) % tabs.length;
    onSelect(tabs[i].id);
    e.currentTarget.querySelectorAll("[role=tab]")[i].focus();
  };
  return (
    <div className={p.tabs} ref={listRef} role="tablist" aria-label="Question sets" onKeyDown={onKeyDown}>
      {tabs.map((t, i) => [
        (i === 0 || i === featured.length) && (
          <span key={`g-${i}`} className={p.tabGroup} aria-hidden="true">{i === 0 ? "Featured" : "Your sets"}</span>
        ),
        <button
          key={t.id}
          role="tab"
          id={`tab-${t.id}`}
          aria-label={`${t.label}${t.count != null ? `, ${plural(t.count, "question")}` : ""}${t.add ? "" : i < featured.length ? ", featured" : ", your set"}`}
          aria-selected={t.id === active}
          aria-controls={`panel-${t.id}`}
          tabIndex={t.id === active ? 0 : -1}
          className={`${p.tab} ${t.add ? p.tabAdd : ""}`}
          onClick={() => onSelect(t.id)}
        >
          <span className={p.tabLabel}>{t.add ? "+ " : ""}{t.label}</span>
          {t.count != null && <span className={p.tabCount}>{t.count}</span>}
        </button>,
      ])}
    </div>
  );
}

function SetSheet({ set, onStart, onMock, onPrint, onDelete, panelOf }) {
  const sections = useMemo(() => sectionsOf(set), [set]);
  const [sharing, setSharing] = useState(false);
  return (
    <section className={`${s.sheet} ${p.setSheet}`} aria-label={set.title} role="tabpanel" id={`panel-${panelOf}`} aria-labelledby={`tab-${panelOf}`}>
      <Staple className={s.staple} />
      <h2 className={p.setTitle}>{set.title}</h2>
      <p className={p.meta}>
        {plural(set.questions.length, "question")} · {plural(sections.length, "section")} · {set.featured ? "featured by ExamHelper" : "your set, saved in this browser"}
      </p>
      <div className={p.actions}>
        <button className={s.cta} onClick={() => onStart(set.questions, "All questions")}>Practise all in order</button>
        <button className={p.btn} onClick={() => onStart(shuffle(set.questions), "Shuffled")}>Shuffle all</button>
        <button className={p.btn} onClick={onMock}>Timed mock exam</button>
      </div>
      <p className={p.tools}>
        <button className={p.quiet} onClick={onPrint}>Print or save as PDF</button>
        {!set.featured && <button className={p.quiet} onClick={() => setSharing(!sharing)} aria-expanded={sharing}>Share with classmates</button>}
      </p>
      {sharing && <SharePanel set={set} onClose={() => setSharing(false)} />}
      {sections.length > 1 && (
        <>
          <h3 className={p.tocHead}>Or practise one section</h3>
          <ol className={s.toc}>
            {sections.map((x) => (
              <li key={x.name}>
                <button className={p.tocBtn} onClick={() => onStart(set.questions.filter((q) => q.section === x.name), x.title)}>
                  <span className={s.tocNum}>{x.num}</span>
                  <span className={`${s.tocTitle} ${p.tocTitle}`}>{x.title}</span>
                  <span className={s.tocLeader} aria-hidden="true" />
                  <span className={s.tocCount}>{x.count} Qs</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
      {onDelete && (
        <p className={p.sheetFoot}>
          <button className={p.quiet} onClick={onDelete}>Delete this set</button>
        </p>
      )}
    </section>
  );
}

function Quiz({ quiz, onExit, onRetry }) {
  const { questions } = quiz;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState([]);
  const [checked, setChecked] = useState(false);
  const [wrong, setWrong] = useState([]);
  const sheetRef = useRef(null);
  const done = i >= questions.length;
  const q = questions[i];
  const quit = () => (i === 0 && !checked) || done || confirm("Quit this practice? Your progress in it will be lost.") ? onExit() : null;

  // Bring the new question into view when the student pressed Next far down a long question on a phone.
  useEffect(() => {
    const top = sheetRef.current?.getBoundingClientRect().top;
    if (top < 0) sheetRef.current.scrollIntoView({ block: "start" });
  }, [i]);

  // Laptop shortcuts: A-E (or 1-5) pick an option, Enter checks or moves on.
  const onKey = useRef(null);
  useEffect(() => {
    const handler = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && onKey.current?.(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (done) {
    const score = questions.length - wrong.length;
    return (
      <section className={`${s.sheet} ${p.quizSheet}`} ref={sheetRef}>
        <Staple className={s.staple} />
        <p className={p.runHead}><span>{quiz.title}</span></p>
        <h2 className={p.setTitle}>Marked.</h2>
        <div className={p.scoreRow}>
          <p className={p.score}>
            <PenLoop />
            {score}/{questions.length}
          </p>
          <p className={p.scoreNote}>
            {Math.round((score / questions.length) * 100)}% correct.{" "}
            {wrong.length ? `${wrong.length} to go over again.` : "Nothing to go over again."}
          </p>
        </div>
        <div className={p.actions}>
          {wrong.length > 0 && <button className={s.cta} onClick={() => onRetry(wrong)}>Retry the {wrong.length} I got wrong</button>}
          <button className={wrong.length ? p.btn : s.cta} onClick={() => onRetry(shuffle(questions))}>Try again, shuffled</button>
          <button className={p.btn} onClick={onExit}>Back to sets</button>
        </div>
      </section>
    );
  }

  const multi = q.answer.length > 1;
  const isRight = (sel) => sel.length === q.answer.length && sel.every((l) => q.answer.includes(l));
  const check = (sel = picked) => {
    setChecked(true);
    if (!isRight(sel)) setWrong([...wrong, q]);
  };
  // A single-answer question is marked the moment you pick, like a teacher marking the sheet.
  const toggle = (l) => {
    if (checked) return;
    if (!multi) {
      setPicked([l]);
      return check([l]);
    }
    setPicked(picked.includes(l) ? picked.filter((x) => x !== l) : picked.length < q.answer.length ? [...picked, l] : picked);
  };
  const next = () => {
    setI(i + 1);
    setPicked([]);
    setChecked(false);
  };
  const canCheck = picked.length === q.answer.length;
  onKey.current = (e) => {
    if (e.target.closest("button, textarea, input") && e.key === "Enter") return; // let the focused button handle Enter itself
    const k = e.key.toUpperCase();
    const idx = /^[1-8]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
    if (k.length === 1 && idx >= 0 && idx < q.options.length) toggle(LETTERS[idx]);
    else if (e.key === "Enter") checked ? next() : canCheck && check();
  };

  return (
    <section className={`${s.sheet} ${p.quizSheet}`} ref={sheetRef}>
      <Staple className={s.staple} />
      <div className={p.runHead}>
        <span>{q.section}</span>
        <span className={s.qNo}>Q{i + 1}/{questions.length}</span>
      </div>
      <div className={p.progress} role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i}>
        <span style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      {wrong.length > 0 && <p className={p.wrongCount}>{wrong.length} wrong so far</p>}

      <h2 className={`${s.sheetQ} ${p.question}`} id="q-text">{q.question}</h2>
      <p className={p.hint}>
        {multi ? `Choose ${q.answer.length}, then check.` : "Choose one."}
        <span className={p.keys}> Keys A–{LETTERS[q.options.length - 1]} to pick, Enter to {multi ? "check or " : ""}go on.</span>
      </p>
      <Options q={q} picked={picked} checked={checked} onToggle={checked ? null : toggle} labelledBy="q-text" />
      <div className={s.verdict} aria-live="polite">
        {checked && (
          <p className={s.penNote}>
            {isRight(picked) ? "Correct! " : `Not quite. It's ${q.answer.join(" and ")}. `}
            {q.explanation}
          </p>
        )}
      </div>
      <div className={p.quizFoot}>
        {checked ? (
          <button className={s.cta} onClick={next} autoFocus>{i + 1 === questions.length ? "See my score" : "Next question"}</button>
        ) : multi ? (
          <button className={s.cta} disabled={!canCheck} onClick={() => check()}>Check answer</button>
        ) : (
          <span />
        )}
        <button className={p.quiet} onClick={quit}>Quit</button>
      </div>
    </section>
  );
}

function Importer({ onImport }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const load = (raw) => {
    try {
      const set = parseSetText(raw);
      onImport(set);
      setText("");
      setMsg({ ok: true, text: `Added "${set.title}" with ${set.questions.length} questions.` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof SyntaxError ? `That isn't valid JSON: ${e.message}` : e.message });
    }
  };

  return (
    <section className={`${s.sheet} ${p.setSheet}`} id={`panel-${OWN}`} role="tabpanel" aria-labelledby={`tab-${OWN}`}>
      <Staple className={s.staple} />
      <h2 className={p.setTitle}>Add your own question set</h2>
      <ol className={p.steps}>
        <li>Copy the prompt below.</li>
        <li>Open any AI chat (Claude, ChatGPT, Gemini…), attach your syllabus or question paper PDF, and paste the prompt.</li>
        <li>If the AI gives you a file, upload it. If it gives you JSON text in the chat, copy it and paste it into the box below.</li>
      </ol>
      <div className={p.promptHead}>
        <h3 className={p.tocHead}>The prompt</h3>
        <button
          className={p.btn}
          onClick={() =>
            navigator.clipboard.writeText(AI_PROMPT).then(
              () => { setCopied(true); setTimeout(() => setCopied(false), 2000); },
              () => setMsg({ ok: false, text: "Couldn't copy automatically. Select the prompt text and copy it by hand." })
            )
          }
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </div>
      <pre className={p.prompt} tabIndex={0}>{AI_PROMPT}</pre>

      <h3 className={p.tocHead}>Got a file? Upload it</h3>
      <input className={p.file} type="file" aria-label="Upload a JSON file" accept=".json,application/json" onChange={(e) => e.target.files[0]?.text().then(load).finally(() => (e.target.value = ""))} />

      <div className={p.promptHead}>
        <h3 className={p.tocHead}><label htmlFor="paste-json">Got JSON text in the chat? Paste it here</label></h3>
        <button
          className={p.btn}
          onClick={() =>
            navigator.clipboard.readText().then(
              (t) => setText(t),
              () => setMsg({ ok: false, text: "Couldn't read the clipboard. Tap in the box and paste instead." })
            )
          }
        >
          Paste from clipboard
        </button>
      </div>
      <textarea id="paste-json" className={p.paste} rows={10} placeholder={'Paste the whole reply from the AI, starting with {"title": ...\n(extra text or ```json fences around it are fine)'} value={text} onChange={(e) => setText(e.target.value)} />
      <div className={p.actions}>
        <button className={s.cta} disabled={!text.trim()} onClick={() => load(text)}>Add pasted set</button>
        {text && <button className={p.quiet} onClick={() => setText("")}>Clear</button>}
      </div>
      <div aria-live="polite">{msg && <p className={s.penNote}>{msg.text}</p>}</div>
      <p className={p.sheetFoot}>Sets are saved in this browser&apos;s local storage only. Clearing site data removes them.</p>
    </section>
  );
}
