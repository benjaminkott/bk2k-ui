import { isServer } from "lit";
const markers = /* @__PURE__ */ new Set();
const notes = /* @__PURE__ */ new Set();
let pending;
function addFootnoteMarker(marker) {
  markers.add(marker);
  scheduleFootnotes();
}
function removeFootnoteMarker(marker) {
  markers.delete(marker);
  scheduleFootnotes();
}
function addFootnoteNote(note) {
  notes.add(note);
  scheduleFootnotes();
}
function removeFootnoteNote(note) {
  notes.delete(note);
  scheduleFootnotes();
}
function scheduleFootnotes() {
  if (isServer || pending)
    return;
  pending = Promise.resolve().then(() => {
    pending = void 0;
    numberFootnotes();
  });
}
function footnotesSettled() {
  return pending ?? Promise.resolve();
}
function flatParent(node) {
  if (node instanceof Element && node.assignedSlot)
    return node.assignedSlot;
  if (node instanceof ShadowRoot)
    return node.host;
  return node.parentNode;
}
function flatPath(node) {
  const path = [];
  for (let n = node; n; n = flatParent(n))
    path.push(n);
  return path.reverse();
}
function compareFlat(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i])
    i++;
  if (i === a.length)
    return -1;
  if (i === b.length)
    return 1;
  const x = a[i], y = b[i];
  if (x instanceof ShadowRoot)
    return -1;
  if (y instanceof ShadowRoot)
    return 1;
  return x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
function inFlatOrder(nodes) {
  const paths = /* @__PURE__ */ new Map();
  for (const n of nodes)
    paths.set(n, flatPath(n));
  return [...paths.keys()].sort((a, b) => compareFlat(paths.get(a), paths.get(b)));
}
function numberFootnotes() {
  const ordered = inFlatOrder(notes);
  const byId = /* @__PURE__ */ new Map();
  for (const note of ordered)
    if (note.id && !byId.has(note.id))
      byId.set(note.id, note);
  const listOf = (note) => note.closest("bk-footnotes");
  const counters = /* @__PURE__ */ new Map();
  const numbers = /* @__PURE__ */ new Map();
  const refs = /* @__PURE__ */ new Map();
  const next = (note) => {
    const list = listOf(note);
    const n = (counters.get(list) ?? 0) + 1;
    counters.set(list, n);
    numbers.set(note, n);
    refs.set(note, []);
  };
  const placed = [];
  for (const marker of inFlatOrder(markers)) {
    const note = marker.note ? byId.get(marker.note) : void 0;
    if (note && !numbers.has(note))
      next(note);
    if (note)
      refs.get(note).push(marker);
    placed.push([marker, note]);
  }
  for (const note of ordered)
    if (byId.get(note.id) === note && !numbers.has(note))
      next(note);
  for (const [marker, note] of placed) {
    const all = note && refs.get(note);
    marker.setFootnoteRef(note && all ? { number: numbers.get(note), index: all.indexOf(marker), count: all.length, note } : void 0);
  }
  for (const note of notes)
    note.setFootnoteState(numbers.get(note), refs.get(note) ?? []);
}
let target;
function markFootnoteTarget(el, internals) {
  if (target && target.el !== el)
    target.internals.states.delete("target");
  target = { el, internals };
  internals.states.add("target");
}
function clearFootnoteTarget(el) {
  if (target?.el !== el)
    return;
  target.internals.states.delete("target");
  target = void 0;
}
function revealFootnoteTarget(el, internals, focusable) {
  markFootnoteTarget(el, internals);
  focusable?.focus({ preventScroll: true });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
}
function footnoteLetter(index) {
  let s = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    s = String.fromCharCode(97 + (n - 1) % 26) + s;
  return s;
}
function isPlainClick(e) {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
export {
  addFootnoteMarker,
  addFootnoteNote,
  clearFootnoteTarget,
  footnoteLetter,
  footnotesSettled,
  isPlainClick,
  markFootnoteTarget,
  removeFootnoteMarker,
  removeFootnoteNote,
  revealFootnoteTarget,
  scheduleFootnotes
};
//# sourceMappingURL=footnotes.js.map
