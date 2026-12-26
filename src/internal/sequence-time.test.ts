import { expect, it } from "vitest";
import { roundToStep } from "./sequence-time.js";

it("rounds to a multiple of the step without float noise", () => {
  expect([roundToStep(0.1 + 0.2, 0.1), roundToStep(1.234, 0.01), roundToStep(12.6, 1), roundToStep(7, 5)]).toEqual([0.3, 1.23, 13, 5]);
  expect([roundToStep(1.234, 0), roundToStep(-0.001, 0.01)]).toEqual([1.234, 0]);
  expect(Object.is(roundToStep(-0.001, 0.01), 0)).toBe(true);
});
