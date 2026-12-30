function amplitude(peak) {
  const v = typeof peak === "number" ? Math.abs(peak) : Math.max(Math.abs(peak[0]), Math.abs(peak[1]));
  return v > 0 ? Math.min(1, v) : 0;
}
function toBars(values, count, total = values.length) {
  const bars = [];
  if (!(count > 0) || !(total > 0))
    return bars;
  for (let i = 0; i < count; i++) {
    const from = Math.floor(i * total / count);
    const to = Math.max(from + 1, Math.floor((i + 1) * total / count));
    if (from >= values.length)
      break;
    let top = 0;
    for (let k = from; k < to && k < values.length; k++)
      if (values[k] > top)
        top = values[k];
    bars.push(top);
  }
  return bars;
}
function toMeans(values, count) {
  return Array.from({ length: values.length ? count : 0 }, (_, i) => {
    const from = Math.floor(i * values.length / count), to = Math.max(from + 1, Math.floor((i + 1) * values.length / count));
    const more = Math.max(0, Math.ceil((6 - (to - from)) / 2));
    let sum = 0, n = 0;
    for (let k = Math.max(0, from - more); k < Math.min(values.length, to + more); k++, n++)
      sum += values[k];
    return Math.min(sum / n, Math.max(...Array.from({ length: to - from }, (_2, k) => values[from + k])));
  });
}
const formats = /* @__PURE__ */ new Map();
function seconds(locale, value, unitDisplay) {
  const key = `${locale}|${unitDisplay}`;
  let f = formats.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { minimumFractionDigits: unitDisplay === "long" ? 0 : 1, maximumFractionDigits: 1, ...unitDisplay && { style: "unit", unit: "second", unitDisplay } });
    formats.set(key, f);
  }
  return f.format(value);
}
function audioClock(locale, current, duration) {
  if (duration < 60)
    return `${seconds(locale, current)} / ${seconds(locale, duration, "narrow")}`;
  return `${minutes(current)} / ${minutes(duration)}`;
}
function audioLength(locale, time) {
  return time < 60 ? seconds(locale, time, "narrow") : minutes(time);
}
const minutes = (t) => {
  const all = Math.floor(t), h = Math.floor(all / 3600), m = Math.floor(all / 60) % 60, s = String(all % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};
const spokenSeconds = (locale, time) => seconds(locale, Math.round(time * 10) / 10, "long");
export {
  amplitude,
  audioClock,
  audioLength,
  spokenSeconds,
  toBars,
  toMeans
};
//# sourceMappingURL=audio.js.map
