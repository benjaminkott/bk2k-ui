/** Narrow clips side by side in a sequence: they show as one group, on the first clip. */

/** What a group needs from a clip. */
export interface Gathered {
  start: number;
  end: number;
  pictures: readonly string[];
}

/** Clips that show as one. The first clip shows the group, and the others are hidden. */
export interface ClipGroup<T extends Gathered = Gathered> {
  clips: T[];
  start: number;
  end: number;
  /** The first picture of each clip that has one. */
  pictures: string[];
}

/**
 * The groups of a track. `clips` are in the order of the time. A clip shorter than `least` is narrow; clips with a gap of at most `gap` are side by side.
 * Two clips or more make a group.
 */
export function gatherClips<T extends Gathered>(clips: readonly T[], least: number, gap: number): ClipGroup<T>[] {
  const groups: ClipGroup<T>[] = [];
  let open: ClipGroup<T> | undefined;
  for (const clip of clips) {
    if (clip.end - clip.start >= least - 1e-9) { open = undefined; continue; }
    if (open && clip.start - open.end <= gap + 1e-9) {
      open.clips.push(clip);
      open.end = Math.max(open.end, clip.end);
    } else groups.push((open = { clips: [clip], start: clip.start, end: clip.end, pictures: [] }));
  }
  const all = groups.filter((group) => group.clips.length > 1);
  for (const group of all) group.pictures = group.clips.flatMap((clip) => clip.pictures?.[0] ?? []);
  return all;
}

const sameList = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Whether two groups show the same. */
export const sameGroup = (a: ClipGroup, b: ClipGroup) => a.start === b.start && a.end === b.end && sameList(a.clips, b.clips) && sameList(a.pictures, b.pictures);
