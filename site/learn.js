// Teaching steps for a stanza that has not been learned yet.
// 0 read the whole stanza, 1 hide the end of each line,
// 2 fade more words to a first letter, 3 reconstruct one line at a time.
// Recall stages in srs.js start only after this sequence.

export const LEARN_STEPS = [
  { id: "read", name: "Read" },
  { id: "gaps", name: "Gaps" },
  { id: "letters", name: "Letters" },
  { id: "lines", name: "Lines" },
];

const STOP = new Set(
  `a an the of to and or in on for with his her is are was be as by if nor not but from that this who when than so it he she you thy thou thee
   och att en ett den det som på av till med är i om för ej du han hon de så än när var sin sitt sina man
   at en er ok um sem til af né eða ef ek þú á í of þá svá inn þat
   at en er ok um sem til af ne eda ef ek thu a i of tha sva inn that`.split(/\s+/),
);

export function clampLearnStep(value) {
  const step = Number(value);
  if (!Number.isInteger(step)) return 0;
  return Math.min(LEARN_STEPS.length - 1, Math.max(0, step));
}

export function isLacuna(line) {
  return /^[\s.·…]+$/.test(line || "");
}

export function letters(token) {
  return [...token].filter((ch) => /\p{L}/u.test(ch)).length;
}

export function normWord(token) {
  return token.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
}

export function isStop(word) {
  return STOP.has(word);
}

function wordTokens(line, li) {
  const out = [];
  line.split(/(\s+)/).forEach((tok, ti) => {
    if (!tok || /\s/.test(tok)) return;
    const word = normWord(tok);
    out.push({
      id: `${li}:${ti}`,
      content: letters(tok) >= 4 && !STOP.has(word),
    });
  });
  return out;
}

// One hidden word per line: the last word, so the line is still readable.
export function gapMask(lines) {
  const hide = new Set();
  lines.forEach((line, li) => {
    if (isLacuna(line)) return;
    const tokens = wordTokens(line, li);
    if (tokens.length) hide.add(tokens[tokens.length - 1].id);
  });
  return hide;
}

// More words than the gap step, including those line endings.
// Even-numbered content words are faded; short function words stay visible.
export function fadeMask(lines) {
  const hide = new Set(gapMask(lines));
  const content = [];
  lines.forEach((line, li) => {
    if (isLacuna(line)) return;
    for (const token of wordTokens(line, li)) {
      if (token.content) content.push(token.id);
    }
  });
  content.forEach((id, i) => {
    if (i % 2 === 0) hide.add(id);
  });
  return hide;
}

export function firstStudyLine(lines) {
  const index = lines.findIndex((line) => !isLacuna(line));
  return index === -1 ? 0 : index;
}

export function nextStudyLine(lines, index) {
  for (let i = index + 1; i < lines.length; i += 1) {
    if (!isLacuna(lines[i])) return i;
  }
  return lines.length;
}
