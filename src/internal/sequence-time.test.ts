import { expect, it } from "vitest";
import { decimals, roundToStep, rulerTicks, spokenTime } from "./sequence-time.js";

it("rounds to a multiple of the step without float noise", () => {
  expect([roundToStep(0.1 + 0.2, 0.1), roundToStep(1.234, 0.01), roundToStep(12.6, 1), roundToStep(7, 5)]).toEqual([0.3, 1.23, 13, 5]);
  expect([roundToStep(1.234, 0), roundToStep(-0.001, 0.01)]).toEqual([1.234, 0]);
  expect(Object.is(roundToStep(-0.001, 0.01), 0)).toBe(true);
});

it("gives the decimals of a step", () => {
  expect([decimals(1), decimals(0.5), decimals(0.04), decimals(1 / 3)]).toEqual([0, 1, 2, 3]);
});

it("the ruler has ticks that a timecode can name, and minor ticks that divide the major ones", () => {
  expect(rulerTicks(1, 0.01, 1.2, 0.17)).toEqual({ major: 2, minor: 0.2 });
  expect(rulerTicks(1, 0.01, 11, 2)).toEqual({ major: 15, minor: 5 });
  // Frames: whole frames only, and parts of a second without a rest.
  expect(rulerTicks(30, 1, 7, 0.4)).toEqual({ major: 10, minor: 1 });
  expect(rulerTicks(24, 1, 7, 1.5)).toEqual({ major: 8, minor: 2 });
  expect(rulerTicks(30000 / 1001, 1, 20, 4)).toEqual({ major: 30, minor: 5 });
  // Longer than the longest step.
  expect(rulerTicks(1, 0.01, 1e6, 1e5)).toEqual({ major: 86400, minor: 86400 });
});

it("writes a time for a screen reader", () => {
  expect([spokenTime("en", 65.2, 2), spokenTime("en", 60, 2), spokenTime("en", 0, 2), spokenTime("en", 3661, 0)])
    .toEqual(["1 minute, 5.2 seconds", "1 minute", "0 seconds", "1 hour, 1 minute, 1 second"]);
  expect(spokenTime("de", 65.2, 2)).toBe("1 Minute, 5,2 Sekunden");
});
