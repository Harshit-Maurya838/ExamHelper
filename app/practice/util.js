export const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Sections in first-seen order; "Session N: ..." keeps its number for the contents list.
export const sectionsOf = (set) =>
  [...new Set(set.questions.map((q) => q.section))].map((name, k) => ({
    name,
    num: name.match(/^Session (\d+): /)?.[1] ?? k + 1,
    title: name.replace(/^Session \d+: /, ""),
    count: set.questions.filter((q) => q.section === name).length,
  }));
