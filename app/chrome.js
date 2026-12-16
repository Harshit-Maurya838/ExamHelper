import Link from "next/link";
import s from "./notes.module.css";

export const REPO = "https://github.com/Harshit-Maurya838/ExamHelper";

export const Star = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
    <path d="M8 .8l2.2 4.6 5 .7-3.6 3.5.9 5L8 12.2l-4.5 2.4.9-5L.8 6.1l5-.7z" fill="currentColor" />
  </svg>
);

// width: match the column of the page below (the landing uses the default 1180px).
export const TopBar = ({ width }) => (
  <header className={s.top} style={width ? { maxWidth: width } : undefined}>
    <Link href="/" className={s.wordmark}>ExamHelper</Link>
    <nav className={s.topnav}>
      <a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer">Report a problem</a>
      <a href={REPO} target="_blank" rel="noreferrer" className={s.starLink}><Star /> Star on GitHub</a>
    </nav>
  </header>
);
