/** The helpers of the tests of `bk-sequence`. The tests are in several files, which run at the same time. */
import { userEvent } from "vitest/browser";
import { frames, settled } from "../../testing.js";
import type { BkSequence, SequenceMoveDetail, SequenceTrimDetail, SequenceView } from "../../components/bk-sequence.js";
import type { BkSequenceClip } from "../../components/bk-sequence-clip.js";

/** 640 px wide; one second is 40 px at zoom 1. */
export async function mount(attrs = `duration="90"`, content = "") {
  document.body.innerHTML = `<div style="width: 640px; --bk-sequence-second: 40px"><bk-sequence label="Song" ${attrs}>${content}</bk-sequence></div>`;
  const el = document.querySelector("bk-sequence")!;
  await settled();
  await frames();
  return el;
}
export const $ = <T extends HTMLElement>(el: BkSequence, selector: string) => el.shadowRoot!.querySelector<T>(selector)!;
export const handle = (el: BkSequence) => $(el, "[role=slider]");
export const scroller = (el: BkSequence) => $(el, ".scroller");
export const labels = (el: BkSequence) => [...el.shadowRoot!.querySelectorAll(".label")].map((l) => l.textContent);
/** The middle of the line of the position, from the start edge of the view. */
export const lineAt = (el: BkSequence) => { const r = $(el, ".position").getBoundingClientRect(), s = scroller(el).getBoundingClientRect(); return (r.left + r.right) / 2 - s.left; };
export const log = (el: BkSequence) => { const all: string[] = []; for (const t of ["seeking", "seeked"]) el.addEventListener(t, () => all.push(t)); return all; };
export const views = (el: BkSequence) => { const all: SequenceView[] = []; el.addEventListener("viewchange", (e) => all.push((e as CustomEvent<SequenceView>).detail)); return all; };
export const point = (type: string, target: Element, x: number) => target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 5, pointerId: 77, button: 0, bubbles: true, composed: true, cancelable: true }));
export const wheel = (el: BkSequence, x: number, deltaY: number) => scroller(el).dispatchEvent(new WheelEvent("wheel", { clientX: x, deltaY, ctrlKey: true, bubbles: true, cancelable: true }));
export const press = async (el: BkSequence, keys: string) => { handle(el).focus(); await userEvent.keyboard(keys); await settled(); };

/** Three tracks at 40 px for one second, with heads of 100 px. */
export const FILM = `
  <bk-sequence-track value="shots" label="Shots" pinned>
    <bk-sequence-clip value="c" label="Three" start="7.35" end="12"></bk-sequence-clip>
    <bk-sequence-clip value="a" label="One" start="0" end="3.33"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Two" start="3.33" end="7.35"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="empty" label="Empty"></bk-sequence-track>
  <bk-sequence-track value="words" label="Words" locked muted>
    <button slot="actions">Hide</button><button slot="actions">Lock</button>
    <bk-sequence-clip value="d" label="Four" start="1" end="4"></bk-sequence-clip>
    <bk-sequence-clip value="e" label="Five" start="9" end="60"></bk-sequence-clip>
  </bk-sequence-track>`;
export async function mountFilm(attrs = `duration="60"`) {
  const el = await mount(attrs, FILM);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
export const clip = (el: BkSequence, value: string) => el.querySelector<BkSequenceClip>(`[value="${value}"]`)!;
export const cell = (el: BkSequence, value: string) => clip(el, value).shadowRoot!.querySelector<HTMLElement>("[role=gridcell]")!;

/** Two free tracks. One second is 40 px, the step is 0.01. */
export const EDIT = `
  <bk-sequence-track value="one" label="One">
    <bk-sequence-clip value="a" label="Intro" start="1" end="3"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Title" start="6" end="8"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two">
    <bk-sequence-clip value="c" label="Music" start="0.5" end="9"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="three" label="Three" locked><bk-sequence-clip value="d" label="Logo" start="2" end="4"></bk-sequence-clip></bk-sequence-track>`;
export async function mountEdit(attrs = `duration="60"`, snap = "off") {
  const el = await mount(`${attrs} snap="${snap}"`, EDIT);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
export type Heard = { type: string; detail: unknown };
export const hear = (el: BkSequence) => { const all: Heard[] = []; for (const type of ["move", "trim", "preview", "select"]) el.addEventListener(type, (e) => all.push({ type, detail: (e as CustomEvent).detail })); return all; };
export const moves = (all: Heard[]) => all.filter((e) => e.type === "move").map((e) => (e.detail as SequenceMoveDetail).clips.map((c) => [c.clip.value, c.start, c.end, c.oldStart, c.oldEnd]));
export const middle = (el: Element) => { const r = el.getBoundingClientRect(); return (r.left + r.right) / 2; };
export const left = (el: BkSequence, value: string) => clip(el, value).getBoundingClientRect().left;
/** Presses a clip and moves the pointer. The pointer stays down. */
export async function drag(el: BkSequence, value: string, by: number, init: PointerEventInit = {}) {
  const target = cell(el, value), x = middle(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true, ...init }));
  await pull(x + Math.sign(by) * 5);
  await pull(x + by);
  return x;
}
export const pull = async (x: number) => { window.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: 5, pointerId: 77 })); await frames(2); };
export const release = async (x: number) => { window.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: 5, pointerId: 77 })); await frames(2); await settled(); };

export const spoken = async () => { await new Promise((done) => setTimeout(done, 80)); return document.querySelector("[data-bk-announcer='']")?.textContent; };
export const trims = (all: Heard[]) => all.filter((e) => e.type === "trim").map((e) => { const { edge, clips } = e.detail as SequenceTrimDetail; return [edge, ...clips.map((c) => [c.clip.value, c.start, c.end])]; });
/** Focuses a clip and types. */
export const keys = async (el: BkSequence, value: string, typed: string) => { clip(el, value).focus(); await userEvent.keyboard(typed); await settled(); };

export const edgeOf = (el: BkSequence, value: string, edge: string) => clip(el, value).shadowRoot!.querySelector<HTMLElement>(`.edge.${edge}`)!;
/** Presses an edge and moves the pointer. The pointer stays down. */
export async function dragEdge(el: BkSequence, value: string, edge: string, by: number) {
  const target = edgeOf(el, value, edge), x = middle(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  await pull(x + Math.sign(by) * 5);
  await pull(x + by);
  return x;
}
export const trim = async (el: BkSequence, value: string, edge: string, by: number) => { await release((await dragEdge(el, value, edge, by)) + by); };

/** Four tracks: "x" takes words and pictures, "y" is locked, "z" lets clips lie over each other. */
export const ROWS = `
  <bk-sequence-track value="w" label="Words" accept="words">
    <bk-sequence-clip value="a" kind="words" label="Intro" start="1" end="3"></bk-sequence-clip>
    <bk-sequence-clip value="b" kind="words" label="Title" start="6" end="8"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="x" label="Mixed" size="lg" accept="picture words">
    <bk-sequence-clip value="c" kind="picture" label="Desk" start="4" end="6"></bk-sequence-clip>
    <bk-sequence-clip value="d" kind="picture" label="Lamp" start="9" end="10"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="y" label="Locked" accept="words" locked></bk-sequence-track>
  <bk-sequence-track value="z" label="Loose" accept="words" overlapping>
    <bk-sequence-clip value="e" kind="sound" label="Noise" start="0" end="9"></bk-sequence-clip>
  </bk-sequence-track>`;
export async function mountRows(attrs = "") {
  const el = await mount(`duration="60" step="0.5" snap="off" ${attrs}`, ROWS);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
export const track = (el: BkSequence, value: string) => el.querySelector<HTMLElement>(`bk-sequence-track[value="${value}"]`)!;
export const middleY = (el: Element) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
export const to = async (x: number, y: number) => { window.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, pointerId: 77 })); await frames(2); };
export async function lift(el: BkSequence, value: string) {
  const target = cell(el, value), x = middle(target), y = middleY(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  await to(x + 5, y);
  return x;
}
export const drop = async (x: number) => { await to(x, lastY); window.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: lastY, pointerId: 77 })); await frames(3); await settled(); };
let lastY = 0;
/** The y where `drop()` releases the pointer. */
export const dropAt = (y: number) => { lastY = y; };
/** Drags a clip over a track. The pointer stays down. */
export async function over(el: BkSequence, value: string, row: string, by: number) {
  const x = await lift(el, value);
  lastY = middleY(track(el, row));
  await to(x + by, lastY);
  return x + by;
}
export const places = (all: Heard[]) => all.filter((e) => e.type === "move").map((e) => (e.detail as SequenceMoveDetail).clips.map((c) => [c.clip.value, c.track.value, c.start, c.oldTrack.value]));

/** Two clips with limits on two tracks. One second is 20 px. */
export const LIMITS = `
  <bk-sequence-track value="one" label="One" accept="words">
    <bk-sequence-clip value="a" label="Hello" kind="words" start="6" end="8" earliest="4" latest="11"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Bye" kind="words" start="14" end="16"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two" accept="words"></bk-sequence-track>`;
export const SHOTS = `
  <bk-sequence-track value="shots" label="Shots" accept="words" ripple>
    <bk-sequence-clip value="s1" label="Bridge" start="0" end="4"></bk-sequence-clip>
    <bk-sequence-clip value="s2" label="Desk" start="4" end="9"></bk-sequence-clip>
    <bk-sequence-clip value="s3" label="End" start="9" end="12"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="words" label="Words" accept="words"><bk-sequence-clip value="w" label="Hello" kind="words" start="1" end="6"></bk-sequence-clip></bk-sequence-track>`;
export async function mountPart(content: string, attrs: string) {
  const el = await mount(attrs, content);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  el.style.setProperty("--bk-sequence-second", "20px");
  await frames(3); await settled();
  return el;
}
/** The time of the line at a target or a limit, in px from the time 0. Undefined while it is hidden. */
export const stopLine = (el: BkSequence) => { const line = $(el, ".snap"); return line.classList.contains("covered") ? undefined : Math.round(middle(line) - middle($(el, ".position"))); };

export const shiftedOf = (all: Heard[], type: string) => all.filter((e) => e.type === type).map((e) => (e.detail as SequenceTrimDetail | null)?.shifted?.map((c) => [c.clip.value, c.start, c.end, c.oldStart]));
