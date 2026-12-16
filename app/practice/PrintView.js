"use client";

import s from "../notes.module.css";
import { LETTERS } from "./Options";
import p from "./practice.module.css";
import { plural, sectionsOf } from "./util";

// A clean question paper for printing or "Save as PDF": questions grouped by section, answer key on a new page.
export default function PrintView({ set, onBack }) {
  const sections = sectionsOf(set);
  const ordered = sections.flatMap((sec) => set.questions.filter((q) => q.section === sec.name));
  let n = 0;

  return (
    <div>
      <div className={`${p.actions} no-print`}>
        <button className={s.cta} onClick={() => window.print()}>Print or save as PDF</button>
        <button className={p.quiet} onClick={onBack}>Back to sets</button>
      </div>
      <p className={`${p.hint} no-print`}>In the print dialog, choose “Save as PDF” as the printer to get a file.</p>

      <article className={p.paper}>
        <div className={p.paperHead}>
          <h1>{set.title}</h1>
          <p>{plural(ordered.length, "question")} · answers and explanations at the end</p>
        </div>
        {sections.map((sec) => {
          const qs = set.questions.filter((q) => q.section === sec.name);
          const start = n + 1;
          n += qs.length;
          return (
            <section key={sec.name}>
              {sections.length > 1 && <h2>{sec.name}</h2>}
              <ol start={start}>
                {qs.map((q, k) => (
                  <li key={k} className={p.paperQ}>
                    <p>
                      {q.question}
                      {q.answer.length > 1 && !/choose/i.test(q.question) ? ` (Choose ${q.answer.length}.)` : ""}
                    </p>
                    <ol type="A">
                      {q.options.map((o, j) => <li key={LETTERS[j]}>{o}</li>)}
                    </ol>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        <section className={p.answerKey}>
          <h2>Answer key</h2>
          <ol>
            {ordered.map((q, k) => (
              <li key={k}>
                <strong>{q.answer.join(", ")}</strong>
                {q.explanation ? `. ${q.explanation}` : ""}
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}
