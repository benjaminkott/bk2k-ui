/** The loudness at one place of a sound: an amplitude from 0 to 1, or the lowest and the highest sample (-1 to 1). */
export type AudioPeak = number | readonly [low: number, high: number];

/** A peak as one amplitude from 0 to 1. A value that is not a number is silence. */
export function amplitude(peak: AudioPeak): number {
  const v = typeof peak === "number" ? Math.abs(peak) : Math.max(Math.abs(peak[0]), Math.abs(peak[1]));
  return v > 0 ? Math.min(1, v) : 0;
}

/**
 * Puts `values` into `count` bars. Each bar shows the loudest value of its part, so a short peak stays visible. `total`
 * is the number of values of the whole sound, when only its start is there. The result then has fewer bars.
 */
export function toBars(values: ArrayLike<number>, count: number, total = values.length): number[] {
  const bars: number[] = [];
  if (!(count > 0) || !(total > 0)) return bars;
  for (let i = 0; i < count; i++) {
    const from = Math.floor((i * total) / count);
    const to = Math.max(from + 1, Math.floor(((i + 1) * total) / count));
    if (from >= values.length) break;
    let top = 0;
    for (let k = from; k < to && k < values.length; k++) if (values[k] > top) top = values[k];
    bars.push(top);
  }
  return bars;
}

/** Puts `values` into `count` columns, as `toBars` does. Each column shows the average of its part. */
export function toMeans(values: ArrayLike<number>, count: number): number[] {
  return Array.from({ length: values.length ? count : 0 }, (_, i) => {
    const from = Math.floor((i * values.length) / count), to = Math.max(from + 1, Math.floor(((i + 1) * values.length) / count));
    // A column of one or two values takes its neighbours too: else the average is the peak, and the inner shape hides the outer one.
    const more = Math.max(0, Math.ceil((6 - (to - from)) / 2));
    let sum = 0, n = 0;
    for (let k = Math.max(0, from - more); k < Math.min(values.length, to + more); k++, n++) sum += values[k];
    return Math.min(sum / n, Math.max(...Array.from({ length: to - from }, (_, k) => values[from + k])));
  });
}

const formats = new Map<string, Intl.NumberFormat>();
function seconds(locale: string, value: number, unitDisplay?: "narrow" | "long") {
  const key = `${locale}|${unitDisplay}`;
  let f = formats.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { minimumFractionDigits: unitDisplay === "long" ? 0 : 1, maximumFractionDigits: 1, ...(unitDisplay && { style: "unit", unit: "second", unitDisplay }) });
    formats.set(key, f);
  }
  return f.format(value);
}

/** The time of a sound as a clock. A short one has tenths of a second ("0.4 / 1.4s"), a longer one minutes ("0:12 / 1:30"). */
export function audioClock(locale: string, current: number, duration: number): string {
  if (duration < 60) return `${seconds(locale, current)} / ${seconds(locale, duration, "narrow")}`;
  return `${minutes(current)} / ${minutes(duration)}`;
}

/** One length of time as `audioClock` writes it. */
export function audioLength(locale: string, time: number): string {
  return time < 60 ? seconds(locale, time, "narrow") : minutes(time);
}

const minutes = (t: number) => {
  const all = Math.floor(t), h = Math.floor(all / 3600), m = Math.floor(all / 60) % 60, s = String(all % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

/** A time for a screen reader: "1.4 seconds". */
export const spokenSeconds = (locale: string, time: number) => seconds(locale, Math.round(time * 10) / 10, "long");
