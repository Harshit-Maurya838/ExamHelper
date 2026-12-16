# ExamHelper

Practise multiple-choice exam questions in the browser. There is no database: question sets you add are saved in your browser's local storage.

- **Built-in set:** AWS Cloud Practitioner (CLF-C02), Sessions 1-11, 152 questions (converted from a PDF question bank, which is not included in the repo).
- **Practice:** all questions in order, shuffled, or one section. You see the answer and explanation after each question, and at the end you can retry the ones you got wrong.
- **Timed mock exam:** choose the number of questions, the time and optional negative marking (−¼, −⅓ or −1). Answers are marked at the end, like a real exam. You can move between questions, the exam submits itself when time runs out, and you can review every miss. A full-length AWS mock (65 questions in 90 minutes) also gives a rough scaled score against the 700 pass mark.
- **Works offline:** after one visit, the site opens and works with no internet, and it can be installed to a phone's home screen.
- **Share with classmates:** your own sets can be shared as a link (and a QR code for smaller sets). The whole set is packed into the link, so nothing is uploaded.
- **Print or save as PDF:** any set as a clean question paper, with the answer key at the end.
- **Bring your own set:** copy the prompt shown on the page, give it to any AI chat along with your syllabus or question PDF, then upload or paste the JSON it returns.

## Run

```bash
npm install
npm run dev     # landing page: http://localhost:3000, practice app: /practice
npm test        # checks the JSON validator and the built-in set
```

## Featured sets vs. your own sets

- **Featured sets** ship with the site and are curated by the owner. They live in `data/featured/` and appear for every visitor: in the "Featured" tabs on `/practice` and as contents sheets on the landing page.
- **Your own sets** are added by each visitor through the AI prompt. They are saved only in that visitor's browser (`localStorage`) and appear under "Your sets".

To feature a new set:

1. Add its JSON file to `data/featured/`. It uses the same format the AI prompt produces (see below).
2. Import it in `data/featured/index.js` and add one line to `FEATURED`, e.g. `{ id: "dbms-unit-2", short: "DBMS Unit 2", ...dbms }`. `short` is the tab label.
3. Run `npm test`. It validates every JSON file in `data/featured/`.

## Deploy

The site is fully static: every page is pre-rendered, and there is no database or server code.

**Vercel (recommended):** import the GitHub repo at vercel.com/new and keep the defaults. No environment variables are needed. Vercel's production domain is used for share links, the sitemap and robots.txt.

**Custom domain or another host:** set `NEXT_PUBLIC_SITE_URL` (e.g. `https://examhelper.example.com`) before building, then:

```bash
npm ci
npm run build
npm start        # Node 20.9 or newer
```

Included: page titles and descriptions, Open Graph and Twitter cards (with a generated share image), `robots.txt`, `sitemap.xml` and a web app manifest.

## JSON format

```json
{
  "title": "My exam",
  "questions": [
    { "section": "Unit 1", "question": "...", "options": ["A", "B", "C", "D"], "answer": ["B"], "explanation": "..." }
  ]
}
```

To rebuild the built-in set from the PDF: put the PDF in `sample/` (ignored by git), then `pdftotext -layout sample/AWS_CLF-C02_Practice_Sessions_1-11.pdf q.txt && python3 scripts/pdf-to-json.py q.txt > data/featured/aws-clf-c02.json`

Found a problem? [Open an issue](https://github.com/Harshit-Maurya838/ExamHelper/issues/new). Like it? Star the repo ⭐

## Developer

Made by Harshit Maurya: [GitHub](https://github.com/Harshit-Maurya838) · [LinkedIn](https://www.linkedin.com/in/44-harshit-maurya) · [X](https://x.com/HarshitOnLinux)
