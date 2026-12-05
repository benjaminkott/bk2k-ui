import { isServer } from "lit";

// The registry of the footnotes of a page: the markers (`bk-footnote`) and the notes (`bk-footnotes-item`).
//
// The numbers depend on the whole page, so no element can find them alone. Each marker and each note registers
// when it connects. After a change, the registry numbers all of them once, in a microtask:
// - The order is the order of the flat tree (the order on the screen). A marker in the shadow root of another
//   element (a cell of a chart, a label of a stat) has its place there, also a marker in a slot.
// - Each list (`bk-footnotes`) numbers its own notes: a note gets the next number when a marker first refers to it.
//   A note without a marker gets a number after the notes with markers.
// - A marker whose note is not on the page gets no number and shows nothing.

/** The place of a marker: the number of its note, and its position among the markers of the note. */
export interface FootnoteRef {
  /** The number of the note. */
  number: number;
  /** The position of the marker among the markers of the note, from 0. */
  index: number;
  /** The number of markers of the note. */
  count: number;
  /** The note. */
  note: FootnoteNote;
}

/** A marker (`bk-footnote`). */
export interface FootnoteMarker extends HTMLElement {
  /** The id of the note. */
  readonly note: string;
  /** Gives the marker its place, or `undefined` when the page has no note with its id. */
  setFootnoteRef(ref: FootnoteRef | undefined): void;
  /** Moves the focus to the marker and shows it. */
  reveal(): void;
}

/** A note (`bk-footnotes-item`). */
export interface FootnoteNote extends HTMLElement {
  /** Gives the note its number and its markers. */
  setFootnoteState(number: number | undefined, markers: FootnoteMarker[]): void;
  /** Moves the focus to the note and shows it. */
  reveal(): void;
}

const markers = new Set<FootnoteMarker>();
const notes = new Set<FootnoteNote>();
let pending: Promise<void> | undefined;

/** Registers a connected marker. */
export function addFootnoteMarker(marker: FootnoteMarker) {
  markers.add(marker);
  scheduleFootnotes();
}

/** Removes a disconnected marker. */
export function removeFootnoteMarker(marker: FootnoteMarker) {
  markers.delete(marker);
  scheduleFootnotes();
}

/** Registers a connected note. */
export function addFootnoteNote(note: FootnoteNote) {
  notes.add(note);
  scheduleFootnotes();
}

/** Removes a disconnected note. */
export function removeFootnoteNote(note: FootnoteNote) {
  notes.delete(note);
  scheduleFootnotes();
}

/** Numbers the markers and the notes again in a microtask (once for all changes of a task). */
export function scheduleFootnotes() {
  if (isServer || pending) return;
  pending = Promise.resolve().then(() => {
    pending = undefined;
    numberFootnotes();
  });
}

/** Resolves when the numbers are current. */
export function footnotesSettled(): Promise<void> {
  return pending ?? Promise.resolve();
}

/** The parent of a node in the flat tree: the slot of a slotted node, the host of a shadow root. */
function flatParent(node: Node): Node | null {
  if (node instanceof Element && node.assignedSlot) return node.assignedSlot;
  if (node instanceof ShadowRoot) return node.host;
  return node.parentNode;
}

/** The ancestors of a node in the flat tree, from the document down to the node. */
function flatPath(node: Node): Node[] {
  const path: Node[] = [];
  for (let n: Node | null = node; n; n = flatParent(n)) path.push(n);
  return path.reverse();
}

/** Compares two paths in the order of the flat tree. */
function compareFlat(a: Node[], b: Node[]): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length) return -1;
  if (i === b.length) return 1;
  // The two nodes have one parent. The shadow root of a host comes before its light children (only the slotted ones
  // show, and their parent in the flat tree is the slot).
  const x = a[i], y = b[i];
  if (x instanceof ShadowRoot) return -1;
  if (y instanceof ShadowRoot) return 1;
  return x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/** Sorts elements in the order of the flat tree. */
function inFlatOrder<T extends Node>(nodes: Iterable<T>): T[] {
  const paths = new Map<T, Node[]>();
  for (const n of nodes) paths.set(n, flatPath(n));
  return [...paths.keys()].sort((a, b) => compareFlat(paths.get(a)!, paths.get(b)!));
}

function numberFootnotes() {
  const ordered = inFlatOrder(notes);
  const byId = new Map<string, FootnoteNote>();
  for (const note of ordered) if (note.id && !byId.has(note.id)) byId.set(note.id, note);
  const listOf = (note: FootnoteNote) => note.closest("bk-footnotes");
  const counters = new Map<Element | null, number>();
  const numbers = new Map<FootnoteNote, number>();
  const refs = new Map<FootnoteNote, FootnoteMarker[]>();
  const next = (note: FootnoteNote) => {
    const list = listOf(note);
    const n = (counters.get(list) ?? 0) + 1;
    counters.set(list, n);
    numbers.set(note, n);
    refs.set(note, []);
  };
  const placed: [FootnoteMarker, FootnoteNote | undefined][] = [];
  for (const marker of inFlatOrder(markers)) {
    const note = marker.note ? byId.get(marker.note) : undefined;
    if (note && !numbers.has(note)) next(note);
    if (note) refs.get(note)!.push(marker);
    placed.push([marker, note]);
  }
  for (const note of ordered) if (byId.get(note.id) === note && !numbers.has(note)) next(note);
  for (const [marker, note] of placed) {
    const all = note && refs.get(note)!;
    marker.setFootnoteRef(note && all ? { number: numbers.get(note)!, index: all.indexOf(marker), count: all.length, note } : undefined);
  }
  for (const note of notes) note.setFootnoteState(numbers.get(note), refs.get(note) ?? []);
}

let target: { el: HTMLElement; internals: ElementInternals } | undefined;

/**
 * Marks the element that a footnote link jumped to (`:state(target)`, as `:target` for a fragment). Only one element
 * of the page is the target: the mark of the earlier target goes away.
 */
export function markFootnoteTarget(el: HTMLElement, internals: ElementInternals) {
  if (target && target.el !== el) target.internals.states.delete("target");
  target = { el, internals };
  internals.states.add("target");
}

/** Removes the mark of a target that leaves the page. */
export function clearFootnoteTarget(el: HTMLElement) {
  if (target?.el !== el) return;
  target.internals.states.delete("target");
  target = undefined;
}

/**
 * Shows the target of a footnote link: it moves the focus to `focusable` and scrolls `el` into view. The scroll is
 * smooth, except with reduced motion. `scroll-margin` of `el` keeps it clear of a sticky header.
 */
export function revealFootnoteTarget(el: HTMLElement, internals: ElementInternals, focusable: HTMLElement | null | undefined) {
  markFootnoteTarget(el, internals);
  focusable?.focus({ preventScroll: true });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
}

/** The letter of the n-th marker of a note (from 0): a, b, …, z, aa, ab, … */
export function footnoteLetter(index: number): string {
  let s = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(97 + ((n - 1) % 26)) + s;
  return s;
}

/** A plain click: the primary button and no modifier key. Other clicks keep the default of the browser. */
export function isPlainClick(e: MouseEvent) {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
