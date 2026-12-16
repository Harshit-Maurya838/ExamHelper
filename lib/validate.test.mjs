import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSetText, validateSet } from "./validate.mjs";

test("built-in AWS set is valid", () => {
  const set = validateSet(JSON.parse(readFileSync(new URL("../data/aws-clf-c02.json", import.meta.url))));
  assert.equal(set.questions.length, 152);
});

test("accepts answer as a string and normalizes it", () => {
  const set = validateSet({ questions: [{ question: "Q", options: ["a", "b", "c"], answer: "c, a" }] });
  assert.deepEqual(set.questions[0].answer, ["A", "C"]);
  assert.equal(set.title, "Untitled set");
});

test("rejects bad input", () => {
  assert.throws(() => validateSet([]));
  assert.throws(() => validateSet({ questions: [] }));
  assert.throws(() => validateSet({ questions: [{ question: "Q", options: ["a", "b"], answer: ["D"] }] }));
  assert.throws(() => validateSet({ questions: [{ question: "", options: ["a", "b"], answer: ["A"] }] }));
});

test("parses JSON pasted with fences and chatter around it", () => {
  const raw = 'Here you go!\n```json\n{"title":"T","questions":[{"question":"Q","options":["a","b"],"answer":["A"]}]}\n```\nGood luck!';
  assert.equal(parseSetText(raw).title, "T");
  assert.throws(() => parseSetText("no json here"), SyntaxError);
});
