// Checks a question set (uploaded or pasted, so untrusted) and returns it in the app's shape.
export function validateSet(data) {
  if (!data || typeof data !== "object") throw new Error("The file must contain a JSON object.");
  if (!Array.isArray(data.questions) || data.questions.length === 0)
    throw new Error('The JSON needs a non-empty "questions" array.');

  const questions = data.questions.map((q, i) => {
    const where = `Question ${i + 1}`;
    if (typeof q?.question !== "string" || !q.question.trim()) throw new Error(`${where}: "question" text is missing.`);
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 8 || !q.options.every((o) => typeof o === "string"))
      throw new Error(`${where}: "options" must be a list of 2 to 8 strings.`);
    // AIs sometimes write "B" or "B, D" instead of ["B"]; accept both.
    const raw = Array.isArray(q.answer) ? q.answer : String(q.answer ?? "").split(/[,\s]+/);
    const answer = [...new Set(raw.map((a) => String(a).trim().toUpperCase()).filter(Boolean))];
    if (!answer.length || !answer.every((a) => /^[A-H]$/.test(a) && a.charCodeAt(0) - 65 < q.options.length))
      throw new Error(`${where}: "answer" must list option letters like ["B"] that exist in "options".`);
    return {
      id: i + 1,
      section: typeof q.section === "string" && q.section.trim() ? q.section.trim() : "General",
      question: q.question.trim(),
      options: q.options,
      answer: answer.sort(),
      explanation: typeof q.explanation === "string" ? q.explanation : "",
    };
  });

  const title = typeof data.title === "string" && data.title.trim() ? data.title.trim() : "Untitled set";
  return { title, questions };
}

// Pasted AI replies often wrap the JSON in ```json fences or a sentence before/after; keep only the outer object.
export function parseSetText(raw) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < start) throw new SyntaxError("No JSON object found. It should start with { and end with }.");
  return validateSet(JSON.parse(raw.slice(start, end + 1)));
}
