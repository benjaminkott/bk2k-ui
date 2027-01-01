const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
function fadeGain(t, bend = 0) {
  return clamp(t, 0, 1) ** 4 ** -clamp(bend || 0, -1, 1);
}
function bendAt(gain) {
  const half = clamp(gain, 1e-3, 0.999), bend = clamp(-Math.log(Math.log(half) / Math.log(0.5)) / Math.log(4), -1, 1);
  return Math.abs(bend) < 0.075 ? 0 : Math.round(bend * 20) / 20;
}
function fitFades(fades, length) {
  const fadeIn = Math.max(0, fades.fadeIn || 0), fadeOut = Math.max(0, fades.fadeOut || 0), sum = fadeIn + fadeOut;
  const by = sum > length ? Math.max(0, length) / sum : 1;
  return { ...fades, fadeIn: fadeIn * by, fadeOut: fadeOut * by };
}
function trimFades(fades, old, now) {
  const { fadeIn, fadeOut } = fitFades(fades, old.end - old.start);
  const from = clamp(old.start + fadeIn, now.start, now.end), to = clamp(old.end - fadeOut, from, now.end);
  return { ...fades, fadeIn: from - now.start, fadeOut: now.end - to };
}
const digits = (n) => String(Number(n.toFixed(3)));
const POINTS = 24;
function fadePaths({ fadeIn, fadeOut, fadeInBend, fadeOutBend }, length, pause) {
  const share = (n) => length > 0 ? 100 * n / length : 0, from = share(fadeIn), to = 100 - share(fadeOut);
  const side = (x, width, bend, rises) => {
    const steps = bend ? POINTS : 1;
    return Array.from({ length: steps + 1 }, (_, i) => `${digits(x + width * i / steps)} ${digits(100 * (1 - fadeGain(rises ? i / steps : 1 - i / steps, bend)))}`);
  };
  const first = side(0, from, fadeInBend, !pause), last = side(to, 100 - to, fadeOutBend, pause);
  const line = `M${first.join("L")}H${last.join("L")}`.replace(/H([\d.]+) [\d.]+/, "H$1");
  const area = (points) => `M${points.join("L")}`;
  return { line, quiet: pause ? `${line}Z` : `${fadeIn > 0 ? `${area(first)}L0 0Z` : ""}${fadeOut > 0 ? `${area(last)}L100 0Z` : ""}` };
}
export {
  bendAt,
  fadeGain,
  fadePaths,
  fitFades,
  trimFades
};
//# sourceMappingURL=sequence-fades.js.map
