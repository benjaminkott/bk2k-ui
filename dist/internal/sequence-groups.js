function gatherClips(clips, least, gap) {
  const groups = [];
  let open;
  for (const clip of clips) {
    if (clip.end - clip.start >= least - 1e-9) {
      open = void 0;
      continue;
    }
    if (open && clip.start - open.end <= gap + 1e-9) {
      open.clips.push(clip);
      open.end = Math.max(open.end, clip.end);
    } else
      groups.push(open = { clips: [clip], start: clip.start, end: clip.end, pictures: [] });
  }
  const all = groups.filter((group) => group.clips.length > 1);
  for (const group of all)
    group.pictures = group.clips.flatMap((clip) => clip.pictures?.[0] ?? []);
  return all;
}
const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const sameGroup = (a, b) => a.start === b.start && a.end === b.end && sameList(a.clips, b.clips) && sameList(a.pictures, b.pictures);
export {
  gatherClips,
  sameGroup
};
//# sourceMappingURL=sequence-groups.js.map
