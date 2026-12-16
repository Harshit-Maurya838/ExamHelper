import Link from "next/link";
import { FEATURED } from "../data/featured";
import SampleSheet, { Staple } from "./SampleSheet";
import s from "./notes.module.css";
import { Footer, TopBar } from "./chrome";

// Every featured set gets a contents sheet; sections named "Session N: ..." keep their number.
const featured = FEATURED.map((set) => ({
  ...set,
  sections: [...new Set(set.questions.map((q) => q.section || "General"))].map((name, k) => ({
    num: name.match(/^Session (\d+): /)?.[1] ?? k + 1,
    title: name.replace(/^Session \d+: /, ""),
    count: set.questions.filter((q) => (q.section || "General") === name).length,
  })),
}));
// The hero's sample questions and lede come from the AWS set.
const aws = featured.find((x) => x.id === "aws-clf-c02");
const questions = aws.questions;
const sessions = aws.sections;
const samples = [10, 26, 62, 121, 2].map((id) => questions.find((q) => q.id === id));

const PenArrow = ({ className }) => (
  <svg className={className} viewBox="0 0 120 60" aria-hidden="true">
    <path d="M4 40 C 30 12, 70 6, 108 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M96 13 L109 24 L93 31" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Landing() {
  return (
    <div className={s.page}>
      <TopBar />

      <main>
        <section className={s.hero}>
          <div className={s.pitch}>
            <h1 className={s.h1}>
              Notes that <mark className={s.hlLoad}>quiz you back</mark>.
            </h1>
            <p className={s.lede}>
              Practise multiple-choice questions for any subject, with every answer explained. Featured right now: AWS Cloud Practitioner (CLF-C02) for CSE3015, {questions.length} questions across all {sessions.length} sessions. Free, no login, works on your phone.
            </p>
            <div className={s.ctas}>
              <Link href="/practice" className={s.cta}>Start practising</Link>
              <Link href="/practice#own" className={s.penLink}>Bring your own syllabus</Link>
            </div>
            <p className={s.tryNote}>
              try one on the sheet <PenArrow className={s.tryArrow} />
            </p>
          </div>
          <SampleSheet samples={samples} total={questions.length} />
        </section>

        <section className={s.own} aria-labelledby="own-h">
          <h2 id="own-h" className={s.h2}>Any subject. Make your own notes.</h2>
          <p className={s.ownLede}>ExamHelper gives you a prompt. Paste it into any AI chat with your syllabus or old question paper, then upload what it returns.</p>
          <ol className={s.flow}>
            <li>
              <span className={s.flowPen}>your syllabus PDF</span>
              <span className={s.flowText}>or a question paper, any subject</span>
            </li>
            <li aria-hidden="true" className={s.flowArrow}><PenArrow /></li>
            <li>
              <span className={s.flowPen}>any AI chat + our prompt</span>
              <span className={s.flowText}>Claude, ChatGPT, Gemini…</span>
            </li>
            <li aria-hidden="true" className={s.flowArrow}><PenArrow /></li>
            <li>
              <span className={s.flowPen}>a JSON file</span>
              <span className={s.flowText}>upload or paste it into ExamHelper</span>
            </li>
          </ol>
          <Link href="/practice#own" className={s.penLink}>Get the prompt</Link>
          <p className={s.privacy}>
            No login, no server. Your question sets stay saved in this browser on this device.
          </p>
        </section>

        <section className={s.contents} aria-labelledby="contents-h">
          <div className={s.featuredStack}>
            {featured.map((set, n) => (
              <div key={set.id} className={`${s.sheet} ${s.contentsSheet}`}>
                <Staple className={s.staple} />
                <h2 id={n === 0 ? "contents-h" : undefined} className={s.h2}>Featured: {set.short}</h2>
                <ol className={s.toc}>
                  {set.sections.map((x) => (
                    <li key={x.title}>
                      <span className={s.tocNum}>{x.num}</span>
                      <span className={s.tocTitle}>{x.title}</span>
                      <span className={s.tocLeader} aria-hidden="true" />
                      <span className={s.tocCount}>{x.count} Qs</span>
                    </li>
                  ))}
                </ol>
                <p className={s.sheetFootRun}>{set.title} · {set.sections.length} sections</p>
                <p className={s.marginRed}>
                  <svg viewBox="0 0 220 60" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M120 6 C 60 2, 8 12, 6 32 C 4 52, 70 58, 130 55 C 190 52, 216 42, 214 26 C 212 10, 170 3, 96 9" />
                  </svg>
                  {set.questions.length} questions, all explained
                </p>
              </div>
            ))}
          </div>

          <div className={s.modes}>
            <h2 className={s.h2}>Practise the way the exam asks</h2>
            <ul className={s.modeList}>
              <li><mark className={s.hlScroll}>A mock exam of up to 65 questions</mark>, drawn at random. For the AWS set, that&apos;s the length of the real CLF-C02.</li>
              <li><mark className={s.hlScroll}>One section at a time</mark>, the night before that unit&apos;s test.</li>
              <li><mark className={s.hlScroll}>Retry only what you got wrong</mark> once you finish a round.</li>
              <li>Everything in order, or shuffled. &ldquo;Choose TWO&rdquo; questions included.</li>
            </ul>
          </div>
        </section>

        <section className={s.close}>
          <h2 className={s.closeH}>Exam&apos;s coming. Start practising.</h2>
          <Link href="/practice" className={s.cta}>Start practising</Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
