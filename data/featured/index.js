import aws from "./aws-clf-c02.json";

// Featured sets ship with the app and are curated by the owner. Users' own sets live only in their browser.
// To feature a new set: add its JSON file to this folder (same format as the AI prompt produces),
// import it here, and add one line below. `short` is the tab label; the test suite validates every file here.
// Optional `exam` makes the timed mock exam mirror the real one: question count, minutes, and a scaled score.
export const FEATURED = [
  {
    id: "aws-clf-c02",
    short: "AWS Cloud Practitioner",
    exam: { questions: 65, minutes: 90, scaled: { min: 100, max: 1000, pass: 700 } },
    ...aws,
  },
];
