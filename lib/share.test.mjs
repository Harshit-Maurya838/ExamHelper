import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodeSet, encodeSet } from "./share.mjs";
import { validateSet } from "./validate.mjs";

test("a set survives the share link round trip", async () => {
  const set = validateSet(JSON.parse(readFileSync(new URL("../data/featured/aws-clf-c02.json", import.meta.url))));
  const code = await encodeSet(set);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  const back = await decodeSet(code);
  assert.equal(back.title, set.title);
  assert.deepEqual(back.questions.map((q) => q.answer), set.questions.map((q) => q.answer));
});

test("a broken share code is rejected", async () => {
  await assert.rejects(decodeSet("not-a-real-code"));
});
