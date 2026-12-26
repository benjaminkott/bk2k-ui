/** Times on the axis of a sequence: numbers in the unit of the app (seconds, frames), with `rate` units in one second. */

import { numberFormat } from "./intl.js";

/** The next multiple of `step`, without float noise (0.1 + 0.2 gives 0.3). Without a positive `step` the time stays as it is. */
export function roundToStep(time: number, step: number): number {
  if (!(step > 0) || !Number.isFinite(time)) return time;
  // Twelve significant digits: more than a time needs, fewer than the noise of a double.
  return Number((Math.round(time / step) * step).toPrecision(12)) || 0;
}

/** The decimals of a step: 2 for 0.01, 0 for 1 (at most 3). */
export const decimals = (step: number) => {
  for (let n = 0; n < 3; n++) if (Math.abs(step * 10 ** n - Math.round(step * 10 ** n)) < 1e-6) return n;
  return 3;
};

const SUB_SECONDS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const SECONDS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 86400];

/** The units that the ruler counts as one second: a rate of 29.97 has 30 frames in each second of its timecode. */
export const countedRate = (rate: number) => (rate > 1 ? Math.round(rate) : rate);

const rulerSteps = new Map<number, number[]>();
/** The distances that a ruler can have between two ticks, in units: parts of a second that a timecode can name, then seconds, minutes and hours. */
function steps(rate: number): number[] {
  const known = rulerSteps.get(rate);
  if (known) return known;
  const second = countedRate(rate);
  const parts: number[] = [];
  if (rate > 1) for (let n = 1; n < second; n++) { if (second % n === 0) parts.push(n); }
  else parts.push(...SUB_SECONDS.map((s) => s * rate));
  const all = [...parts, ...SECONDS.map((s) => s * second)];
  rulerSteps.set(rate, all);
  return all;
}

/** The distances between the ticks with a text (`major`) and between all ticks (`minor`). Both are at least as wide as the given widths, in units. */
export function rulerTicks(rate: number, step: number, majorMin: number, minorMin: number): { major: number; minor: number } {
  const all = steps(rate).filter((n) => n >= step - 1e-9);
  const major = all.find((n) => n >= majorMin) ?? all[all.length - 1] ?? 1;
  const minor = all.find((n) => n >= minorMin && Math.abs(major / n - Math.round(major / n)) < 1e-6) ?? major;
  return { major, minor };
}

/** A time for a screen reader: "1 minute, 5.2 seconds". */
export function spokenTime(locale: string, seconds: number, digits: number): string {
  const unit = (n: number, name: string, fraction = 0) => numberFormat(locale, { style: "unit", unit: name, unitDisplay: "long", maximumFractionDigits: fraction }).format(n);
  const all = Number(seconds.toFixed(digits));
  const h = Math.floor(all / 3600), m = Math.floor(all / 60) % 60, s = all - Math.floor(all / 60) * 60;
  const parts = [h ? unit(h, "hour") : "", m ? unit(m, "minute") : "", s || !(h || m) ? unit(s, "second", digits) : ""];
  return parts.filter(Boolean).join(", ");
}
