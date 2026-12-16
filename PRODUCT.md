# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The owner and their college classmates, preparing for the CSE3015 course exam on AWS Cloud Practitioner (CLF-C02). They study on phones for short sessions and on laptops for longer ones, both equally. They share the app with each other as a single link.

## Product Purpose

ExamHelper turns exam material into multiple-choice practice for any subject. The featured set right now is the CSE3015 AWS Cloud Practitioner bank (Sessions 1-11, 152 questions); it is one set, not the product's scope. Students add any subject by having an AI chat turn their syllabus or question PDF into the app's JSON format. Success means students go into the exam having practised every session and having gone back over the questions they got wrong.

## Positioning

There are no accounts, no server and no database. Any syllabus becomes a practice set through a copy-paste prompt for any AI chat, and the sets stay on the student's own device.

## Operating Context

- Students copy the provided prompt into an AI chat (Claude, ChatGPT, Gemini…), attach their syllabus or question PDF, and upload or paste the JSON the AI returns.
- Practice modes: all questions in order, shuffled, a mock exam of 65 random questions, or one section. Students get feedback after each question, see a score at the end, and can retry the questions they got wrong.
- Course framing: the real CLF-C02 exam has 65 questions in 90 minutes and a pass mark of 700/1000. Single-answer questions have 4 options; "Choose TWO" questions have 5.

## Capabilities and Constraints

- Next.js (App Router, plain JS). `/` is the landing page; `/practice` is the practice app (one client page). Sets are stored in the browser's `localStorage` under `examhelper.sets`.
- No accounts, no server-side storage, no database. Keep it that way.
- Two kinds of question sets. **Featured** sets are curated by the owner, ship with the app in `data/featured/`, and will grow over time (AWS CLF-C02 is the first). **Your sets** are added by each user through the AI prompt and stay in that user's browser only. Keep the two visibly separate in the UI.
- Free and open source. "Report a problem" links to GitHub issues, and there is a link to star the repo at github.com/Harshit-Maurya838/ExamHelper.
- Works offline: `public/sw.js` caches both pages and their assets on the first visit (production only). Bump its `VERSION` whenever you change it.
- Uploaded JSON is untrusted and is checked by `lib/validate.mjs`.
- Built: a timed mock exam (optional negative marking; a scaled-score estimate for featured sets with an `exam` preset), and print or save as PDF.
- Sharing sets by link is switched off for now: a link carrying a whole set is too long (~7,000 characters for 50 questions). The removed code is in git history (commit 2027007). If it comes back, decide first between sending the .json file and short links backed by storage.
- Undecided: progress saved across sessions, spaced review, and a weak-topic report.

## Evidence on Hand

- `sample/AWS_CLF-C02_Practice_Sessions_1-11.pdf` (kept locally, not in the repo): original practice questions in the exam's style (not real AWS exam questions). Converted to `data/featured/aws-clf-c02.json`.
- There are no testimonials, user counts or pass-rate claims. Do not invent any.

## Product Principles

1. The student's data stays on the student's device.
2. Any subject is one AI prompt away; the app never depends on a particular AI provider.
3. Every answer is explained; practice is for learning, not just scoring.
4. Works the same on a phone between classes and on a laptop at a desk.
