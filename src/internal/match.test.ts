import { expect, test } from "vitest";
import { matchRanges } from "./match.js";

test("a plain text matches in the same way as with the collator", () => {
  const cases: [string, string][] = [["Item 12", "item"], ["Item 12", "12 it"], ["Item 12", "x"], ["banana", "an"], ["New York", "york new"], ["abcabc", "ab bc"], ["Item", "  "]];
  // "eo" is not in the list of the plain languages: it takes the way of the collator.
  for (const [label, query] of cases) expect(matchRanges(label, query, "en"), `${label} / ${query}`).toEqual(matchRanges(label, query, "eo"));
});

test("a letter with a mark still matches the plain letter", () => {
  expect(matchRanges("Zürich", "zur", "en")).toEqual([[0, 3]]);
  expect(matchRanges("ZURICH", "zür", "en")).toEqual([[0, 3]]);
});

test("Turkish keeps its two letters i", () => {
  expect(matchRanges("ISPARTA", "is", "tr")).toBeNull();
  expect(matchRanges("ISPARTA", "is", "en")).toEqual([[0, 2]]);
});
