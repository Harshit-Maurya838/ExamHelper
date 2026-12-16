# ExamHelper

Practise multiple-choice exam questions in the browser. There is no database: question sets you add are saved in your browser's local storage.

- **Built-in set:** AWS Cloud Practitioner (CLF-C02), Sessions 1-11, 152 questions (from `AWS_CLF-C02_Practice_Sessions_1-11.pdf`).
- **Modes:** all questions in order, shuffled, a 65-question mock exam, or one section. You see the answer and explanation after each question, and at the end you can retry the ones you got wrong.
- **Bring your own set:** copy the prompt shown on the page, give it to any AI chat along with your syllabus or question PDF, then upload or paste the JSON it returns.

## Run

```bash
npm install
npm run dev     # landing page: http://localhost:3000, practice app: /practice
npm test        # checks the JSON validator and the built-in set
```

## JSON format

```json
{
  "title": "My exam",
  "questions": [
    { "section": "Unit 1", "question": "...", "options": ["A", "B", "C", "D"], "answer": ["B"], "explanation": "..." }
  ]
}
```

To rebuild the built-in set from the PDF: `pdftotext -layout AWS_CLF-C02_Practice_Sessions_1-11.pdf q.txt && python3 scripts/pdf-to-json.py q.txt > data/aws-clf-c02.json`

Found a problem? [Open an issue](https://github.com/Harshit-Maurya838/ExamHelper/issues/new). Like it? Star the repo ⭐

## Developer

Made by Harshit Maurya: [GitHub](https://github.com/Harshit-Maurya838) · [LinkedIn](https://www.linkedin.com/in/44-harshit-maurya) · [X](https://x.com/HarshitOnLinux)
