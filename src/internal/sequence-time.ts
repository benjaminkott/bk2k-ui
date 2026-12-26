/** Times on the axis of a sequence: numbers in the unit of the app (seconds, frames), with `rate` units in one second. */

/** The next multiple of `step`, without float noise (0.1 + 0.2 gives 0.3). Without a positive `step` the time stays as it is. */
export function roundToStep(time: number, step: number): number {
  if (!(step > 0) || !Number.isFinite(time)) return time;
  // Twelve significant digits: more than a time needs, fewer than the noise of a double.
  return Number((Math.round(time / step) * step).toPrecision(12)) || 0;
}
