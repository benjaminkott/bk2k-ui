/** The two fades of a clip: their lengths, and how far each line bends. */
export interface SequenceFades {
  fadeIn: number;
  fadeOut: number;
  /** -1 to 1. 0 is a straight line. */
  fadeInBend: number;
  fadeOutBend: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * How loud a fade is at one place: `t` goes from 0 (silence) to 1 (full), `bend` from -1 to 1. `0` is a straight line. A positive bend is
 * louder on the way, a negative one is quieter. The app uses it for its sound, so the user hears the line of the clip.
 */
export function fadeGain(t: number, bend = 0): number {
  return clamp(t, 0, 1) ** (4 ** -clamp(bend || 0, -1, 1));
}

/** The bend of a line that is `gain` loud in its middle: the other way round of `fadeGain(0.5, bend)`. */
export function bendAt(gain: number): number {
  const half = clamp(gain, 0.001, 0.999), bend = clamp(-Math.log(Math.log(half) / Math.log(0.5)) / Math.log(4), -1, 1);
  // Near the straight line it is straight.
  return Math.abs(bend) < 0.075 ? 0 : Math.round(bend * 20) / 20;
}

/** The fades of a clip as they show: two that need more than its length get shorter together, so their lines meet and never cross. */
export function fitFades<T extends SequenceFades>(fades: T, length: number): T {
  const fadeIn = Math.max(0, fades.fadeIn || 0), fadeOut = Math.max(0, fades.fadeOut || 0), sum = fadeIn + fadeOut;
  const by = sum > length ? Math.max(0, length) / sum : 1;
  return { ...fades, fadeIn: fadeIn * by, fadeOut: fadeOut * by };
}

/**
 * The fades of a pause after a trim. The user moves one upper end, and the silence keeps its two times. An end that goes past them
 * takes them along.
 */
export function trimFades<T extends SequenceFades>(fades: T, old: { start: number; end: number }, now: { start: number; end: number }): T {
  const { fadeIn, fadeOut } = fitFades(fades, old.end - old.start);
  const from = clamp(old.start + fadeIn, now.start, now.end), to = clamp(old.end - fadeOut, from, now.end);
  return { ...fades, fadeIn: from - now.start, fadeOut: now.end - to };
}

const digits = (n: number) => String(Number(n.toFixed(3)));
/** Points of a line that bends. A straight one has its two ends. */
const POINTS = 24;

/**
 * The lines of the fades in a box of 100 by 100, with silence at the bottom. `line` is the loudness over the whole clip. `quiet` is the area
 * above the fades. A pause goes down and up again, another clip comes up and goes down.
 */
export function fadePaths({ fadeIn, fadeOut, fadeInBend, fadeOutBend }: SequenceFades, length: number, pause: boolean): { line: string; quiet: string } {
  const share = (n: number) => (length > 0 ? (100 * n) / length : 0), from = share(fadeIn), to = 100 - share(fadeOut);
  const side = (x: number, width: number, bend: number, rises: boolean) => {
    const steps = bend ? POINTS : 1;
    return Array.from({ length: steps + 1 }, (_, i) => `${digits(x + (width * i) / steps)} ${digits(100 * (1 - fadeGain(rises ? i / steps : 1 - i / steps, bend)))}`);
  };
  const first = side(0, from, fadeInBend, !pause), last = side(to, 100 - to, fadeOutBend, pause);
  const line = `M${first.join("L")}H${last.join("L")}`.replace(/H([\d.]+) [\d.]+/, "H$1");
  const area = (points: string[]) => `M${points.join("L")}`;
  return { line, quiet: pause ? `${line}Z` : `${fadeIn > 0 ? `${area(first)}L0 0Z` : ""}${fadeOut > 0 ? `${area(last)}L100 0Z` : ""}` };
}
