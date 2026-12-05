import assert from "node:assert/strict";
import test from "node:test";
import {
  LEARN_STEPS,
  clampLearnStep,
  fadeMask,
  firstStudyLine,
  gapMask,
  nextStudyLine,
} from "../site/learn.js";

const brate2 = [
  "I givande, hell er!",
  "Gäst är in kommen,",
  "Sägen, var sitta han skall!",
  "Brått har den,",
  "som på bränderna vid härden",
  "skall fresta, vad framgång han får.",
];

test("teaching has four steps before recall", () => {
  assert.deepEqual(LEARN_STEPS.map((step) => step.id), ["read", "gaps", "letters", "lines"]);
  assert.equal(clampLearnStep(undefined), 0);
  assert.equal(clampLearnStep(-3), 0);
  assert.equal(clampLearnStep(2.5), 0);
  assert.equal(clampLearnStep(9), 3);
  assert.equal(clampLearnStep(2), 2);
});

test("gaps hide less than the faded step, and lacunae stay visible", () => {
  const gaps = gapMask(brate2);
  const faded = fadeMask(brate2);
  assert.equal(gaps.size, brate2.length);
  assert.ok(faded.size > gaps.size);
  for (const id of gaps) assert.ok(faded.has(id));

  const withDots = [".....", "A guest has come inside"];
  const hidden = gapMask(withDots);
  assert.equal(hidden.size, 1);
  assert.equal([...hidden][0].startsWith("1:"), true);
  assert.equal(fadeMask(withDots).size >= hidden.size, true);
});

test("line practice skips lacunae", () => {
  const lines = [".....", "First real line", ".....", "Second real line"];
  assert.equal(firstStudyLine(lines), 1);
  assert.equal(nextStudyLine(lines, 1), 3);
  assert.equal(nextStudyLine(lines, 3), lines.length);
});
