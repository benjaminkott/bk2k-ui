import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { isEditableEvent } from "../shortcuts.js";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceSelectDetail, SequenceView } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); document.documentElement.dir = ""; });

/** 640 px wide; one second is 40 px at zoom 1. */
async function mount(attrs = `duration="90"`, content = "") {
  document.body.innerHTML = `<div style="width: 640px; --bk-sequence-second: 40px"><bk-sequence label="Song" ${attrs}>${content}</bk-sequence></div>`;
  const el = document.querySelector("bk-sequence")!;
  await settled();
  await frames();
  return el;
}
const $ = <T extends HTMLElement>(el: BkSequence, selector: string) => el.shadowRoot!.querySelector<T>(selector)!;
const handle = (el: BkSequence) => $(el, "[role=slider]");
const scroller = (el: BkSequence) => $(el, ".scroller");
const labels = (el: BkSequence) => [...el.shadowRoot!.querySelectorAll(".label")].map((l) => l.textContent);
/** The middle of the line of the position, from the start edge of the view. */
const lineAt = (el: BkSequence) => { const r = $(el, ".position").getBoundingClientRect(), s = scroller(el).getBoundingClientRect(); return (r.left + r.right) / 2 - s.left; };
const log = (el: BkSequence) => { const all: string[] = []; for (const t of ["seeking", "seeked"]) el.addEventListener(t, () => all.push(t)); return all; };
const views = (el: BkSequence) => { const all: SequenceView[] = []; el.addEventListener("viewchange", (e) => all.push((e as CustomEvent<SequenceView>).detail)); return all; };
const point = (type: string, target: Element, x: number) => target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 5, pointerId: 77, button: 0, bubbles: true, composed: true, cancelable: true }));
const wheel = (el: BkSequence, x: number, deltaY: number) => scroller(el).dispatchEvent(new WheelEvent("wheel", { clientX: x, deltaY, ctrlKey: true, bubbles: true, cancelable: true }));
const press = async (el: BkSequence, keys: string) => { handle(el).focus(); await userEvent.keyboard(keys); await settled(); };

describe("bk-sequence: ruler and position", () => {
  it("shows seconds, or frames with a rate", async () => {
    const el = await mount(`duration="90" current-time="65.2"`);
    expect(labels(el).slice(0, 3)).toEqual(["0:00", "0:02", "0:04"]);
    expect(handle(el).getAttribute("aria-valuetext")).toBe("1 minute, 5.2 seconds");
    el.zoom = 20; el.rate = 30; el.duration = 900; el.currentTime = 42;
    await settled();
    expect(labels(el)).toContain("0:00:01:10");
    expect(handle(el).getAttribute("aria-valuetext")).toBe("1 second, 12 frames");
    expect(handle(el).getAttribute("aria-valuemax")).toBe("900");
  });

  it("the content has the width of the duration and starts at the time 0", async () => {
    const el = await mount(`duration="30"`, `<p style="margin-block: 0">Content</p>`);
    const lane = el.querySelector("p")!.getBoundingClientRect();
    expect(lane.width).toBe(1200);
    expect(lane.left - scroller(el).getBoundingClientRect().left).toBe(lineAt(el));
  });

  it("renders only the ruler near the view", async () => {
    const el = await mount(`duration="36000"`);
    expect(labels(el).length).toBeLessThan(60);
    scroller(el).scrollLeft = 400_000;
    await frames(3); await settled();
    expect(labels(el)).toContain("2:46:40");
    expect(labels(el).length).toBeLessThan(90);
  });

  it("a new time moves the line without a render", async () => {
    const el = await mount();
    const start = lineAt(el);
    let renders = 0;
    const render = (el as unknown as { render(): unknown }).render;
    (el as unknown as { render(): unknown }).render = function (this: BkSequence) { renders++; return render.call(this); };
    const events = log(el);
    el.currentTime = 3.3;
    await frames(2);
    expect(lineAt(el) - start).toBe(132);
    expect(renders).toBe(0);
    expect(events).toEqual([]);
    el.currentTime = 500;
    expect(el.currentTime).toBe(90);
  });

  it("the keys move the position by a step, a second and to the ends", async () => {
    const el = await mount(`duration="900" rate="30" current-time="40"`);
    const events = log(el);
    await press(el, "{ArrowRight}"); expect(el.currentTime).toBe(41);
    await press(el, "{ArrowDown}{ArrowLeft}"); expect(el.currentTime).toBe(39);
    await press(el, "{PageUp}"); expect(el.currentTime).toBe(69);
    expect(events.slice(0, 2)).toEqual(["seeking", "seeked"]);
    await press(el, "{End}"); expect(el.currentTime).toBe(900);
    // The position is in view.
    expect(lineAt(el)).toBeLessThan(640);
    events.length = 0;
    await press(el, "{ArrowRight}");
    expect(events).toEqual([]);
    await press(el, "{Home}"); expect(el.currentTime).toBe(0);
    expect(scroller(el).scrollLeft).toBe(0);
  });

  it("right to left, the axis and the arrows are mirrored", async () => {
    document.documentElement.dir = "rtl";
    const el = await mount(`duration="90" step="1"`);
    const start = lineAt(el);
    await press(el, "{ArrowLeft}{ArrowLeft}");
    expect(el.currentTime).toBe(2);
    await frames();
    expect(lineAt(el) - start).toBe(-80);
    await press(el, "{End}");
    expect(scroller(el).scrollLeft).toBeLessThan(0);
    expect(lineAt(el)).toBeGreaterThan(0);
  });

  it("each text of the ruler starts at its time, in both directions", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mount(`duration="90" current-time="4"`);
      const label = [...el.shadowRoot!.querySelectorAll(".label")].find((l) => l.textContent === "0:04")!.getBoundingClientRect();
      const start = scroller(el).getBoundingClientRect().left;
      expect((dir === "rtl" ? label.right : label.left) - start).toBe(lineAt(el));
    }
  });

  it("the knob does not cover a text, and its focus ring is inside the ruler", async () => {
    const el = await mount(`duration="90"`);
    handle(el).focus();
    const box = (selector: string) => $(el, selector).getBoundingClientRect();
    expect(box(".knob").top).toBeGreaterThanOrEqual(box(".label").bottom);
    // The width of the ring and its distance from the knob.
    const ring = 4;
    expect(box(".ruler").bottom - box(".knob").bottom).toBeGreaterThanOrEqual(ring);
    expect(box(".knob").left - scroller(el).getBoundingClientRect().left).toBeGreaterThanOrEqual(ring);
  });

  it("a drag in the ruler gives whole steps, and Escape puts the position back", async () => {
    const el = await mount(`duration="900" rate="30" current-time="30"`);
    const events = log(el), left = scroller(el).getBoundingClientRect().left, zero = lineAt(el) - 40;
    point("pointerdown", $(el, ".ruler"), left + zero + 81);
    expect(el.seeking).toBe(true);
    expect(el.currentTime).toBe(61);
    point("pointermove", window as unknown as Element, left + zero + 120.4);
    expect(el.currentTime).toBe(90);
    point("pointerup", window as unknown as Element, left + zero + 120.4);
    expect(events).toEqual(["seeking", "seeking", "seeked"]);
    point("pointerdown", $(el, ".ruler"), left + zero + 200);
    await userEvent.keyboard("{Escape}");
    expect(el.currentTime).toBe(90);
    expect(el.seeking).toBe(false);
    expect(events.slice(3)).toEqual(["seeking", "seeking", "seeked"]);
  });

  it("a press on the handle does not move the position", async () => {
    const el = await mount(`duration="90" current-time="2"`);
    const events = log(el), x = scroller(el).getBoundingClientRect().left + lineAt(el) + 5;
    point("pointerdown", handle(el), x);
    expect(el.currentTime).toBe(2);
    point("pointermove", window as unknown as Element, x + 40);
    expect(el.currentTime).toBe(3);
    point("pointerup", window as unknown as Element, x + 40);
    point("pointerdown", handle(el), x + 40);
    point("pointerup", window as unknown as Element, x + 40);
    expect(events).toEqual(["seeking", "seeked"]);
  });

  it("a drag past the edge scrolls", async () => {
    const el = await mount();
    const right = scroller(el).getBoundingClientRect().right;
    point("pointerdown", $(el, ".ruler"), right - 20);
    point("pointermove", window as unknown as Element, right + 100);
    await frames(6);
    expect(scroller(el).scrollLeft).toBeGreaterThan(30);
    expect(el.currentTime).toBeGreaterThan(17);
    point("pointerup", window as unknown as Element, right + 100);
  });

  it("format writes the ruler and the slider", async () => {
    const el = await mount(`duration="64" rate="2" current-time="6"`);
    el.format = (t) => `bar ${Math.floor(t / 4) + 1}`;
    await settled();
    expect(labels(el)[0]).toBe("bar 1");
    expect(handle(el).getAttribute("aria-valuetext")).toBe("bar 2");
  });

  it("is translated", async () => {
    const el = await mount(`lang="de" duration="900" rate="30" current-time="31"`);
    el.label = "";
    await expect.poll(() => scroller(el).getAttribute("aria-label")).toBe("Zeitleiste");
    expect(handle(el).getAttribute("aria-valuetext")).toBe("1 Sekunde, 1 Bild");
  });
});

describe("bk-sequence: zoom and scrolling", () => {
  it("the wheel with Ctrl keeps the time under the pointer", async () => {
    const el = await mount();
    const seen = views(el), x = scroller(el).getBoundingClientRect().left + 412;
    const time = el.timeAt(x);
    for (let i = 0; i < 4; i++) wheel(el, x, -100);
    await frames(3); await settled();
    expect(el.zoom).toBeCloseTo(Math.exp(0.8), 5);
    expect(Math.abs(el.timeAt(x) - time)).toBeLessThan(0.02);
    // One event for one frame.
    expect(seen.length).toBe(1);
    expect(seen[0].zoom).toBe(el.zoom);
    expect(seen[0].from).toBeCloseTo(el.timeAt(0), 1);
    wheel(el, x, 100_000); wheel(el, x, 100_000);
    await settled();
    for (let i = 0; i < 20; i++) wheel(el, x, 200);
    await settled();
    expect(el.zoom).toBe(0.01);
  });

  it("+ and − keep the place of the position, 0 fits", async () => {
    const el = await mount(`duration="90" current-time="8"`);
    const at = lineAt(el), seen = views(el);
    await press(el, "+"); await frames();
    expect(el.zoom).toBe(1.25);
    expect(Math.abs(lineAt(el) - at)).toBeLessThanOrEqual(1);
    await press(el, "-"); await frames();
    expect(el.zoom).toBe(1);
    await press(el, "0"); await frames();
    expect(scroller(el).scrollWidth).toBe(scroller(el).clientWidth);
    expect(seen.at(-1)).toEqual({ zoom: el.zoom, from: 0, to: 90 });
  });

  it("a zoom by the app keeps the place of the position and fires nothing", async () => {
    const el = await mount(`duration="90" current-time="8"`);
    const at = lineAt(el), seen = views(el);
    el.zoom = 3;
    await settled(); await frames(3);
    expect(Math.abs(lineAt(el) - at)).toBeLessThanOrEqual(1);
    el.scrollToTime(60); await frames(3);
    expect(el.timeAt(scroller(el).getBoundingClientRect().left + 320)).toBeCloseTo(60, 1);
    el.zoom = 100;
    await settled();
    expect(el.zoom).toBe(20);
    expect(seen).toEqual([]);
  });

  it("zoomTo shows a part, and fit works before the first layout", async () => {
    const el = await mount();
    el.zoomTo(20, 30);
    await settled();
    const box = scroller(el).getBoundingClientRect();
    expect(el.timeAt(box.left + 12)).toBeCloseTo(20, 1);
    expect(el.timeAt(box.right - 12)).toBeCloseTo(30, 1);
    const wrap = el.parentElement!;
    wrap.innerHTML = "";
    const next = document.createElement("bk-sequence");
    next.duration = 300;
    wrap.append(next);
    next.fit();
    await settled(); await frames(3); await settled();
    expect(scroller(next).scrollWidth).toBe(640);
    expect(next.zoom).toBeLessThan(0.06);
  });

  it("a scroll by the user fires viewchange", async () => {
    const el = await mount();
    const seen = views(el);
    scroller(el).scrollLeft = 412;
    await expect.poll(() => seen.length).toBe(1);
    expect(seen[0].from).toBeCloseTo(10, 1);
  });

  it("follow turns the page while the app plays, until the user scrolls away", async () => {
    const el = await mount(`duration="90" follow current-time="15"`);
    el.currentTime = 16.5; await frames(2);
    expect(scroller(el).scrollLeft).toBe(0);
    el.currentTime = 15; el.playing = true;
    await settled();
    el.currentTime = 16.5; await frames(3);
    expect(lineAt(el)).toBe(64);
    scroller(el).scrollLeft = 3000;
    await frames(3);
    el.currentTime = 17; await frames(3);
    expect(scroller(el).scrollLeft).toBeGreaterThan(2900);
  });

  it("a focused slider is silent while the app plays", async () => {
    const el = await mount(`duration="90" current-time="2"`);
    handle(el).focus();
    el.playing = true; await settled();
    el.currentTime = 8; await frames(2);
    expect(handle(el).getAttribute("aria-valuetext")).toBe("2 seconds");
    el.playing = false; await settled();
    expect(handle(el).getAttribute("aria-valuetext")).toBe("8 seconds");
  });
});

/** Three tracks at 40 px for one second, with heads of 100 px. */
const FILM = `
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
async function mountFilm(attrs = `duration="60"`) {
  const el = await mount(attrs, FILM);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
const clip = (el: BkSequence, value: string) => el.querySelector<BkSequenceClip>(`[value="${value}"]`)!;
const cell = (el: BkSequence, value: string) => clip(el, value).shadowRoot!.querySelector<HTMLElement>("[role=gridcell]")!;

describe("bk-sequence: tracks and clips", () => {
  it("a clip is at its time, and two clips that touch have one hairline between them", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountFilm(`duration="60" current-time="3.33"`);
      const box = (v: string) => clip(el, v).getBoundingClientRect();
      const [a, b] = dir === "ltr" ? [box("a"), box("b")] : [box("b"), box("a")];
      expect(b.left - a.right).toBe(1);
      const start = dir === "ltr" ? box("b").left : box("b").right;
      expect(start - scroller(el).getBoundingClientRect().left).toBe(lineAt(el));
    }
  });

  it("the heads stay in view and take their place from the axis", async () => {
    const el = await mountFilm();
    const track = el.querySelector("bk-sequence-track")!, head = track.shadowRoot!.querySelector(".head")!;
    const left = scroller(el).getBoundingClientRect().left;
    expect(head.getBoundingClientRect().width).toBe(100);
    expect(lineAt(el)).toBe(112);
    scroller(el).scrollLeft = 400;
    await frames(2);
    expect(head.getBoundingClientRect().left).toBe(left);
    // The position is below the heads.
    expect(getComputedStyle($(el, ".position")).visibility).toBe("hidden");
    // The name of a long clip slides along.
    const bar = clip(el, "e").shadowRoot!.querySelector(".bar")!;
    scroller(el).scrollLeft = 1200;
    await frames(2);
    expect(bar.getBoundingClientRect().left).toBeGreaterThanOrEqual(left + 100);
    expect(bar.getBoundingClientRect().left).toBeLessThan(left + 110);
  });

  it("fit leaves room for the heads", async () => {
    const el = await mountFilm();
    el.fit(); await settled(); await frames();
    expect(scroller(el).scrollWidth).toBe(scroller(el).clientWidth);
    expect(clip(el, "e").getBoundingClientRect().right).toBeLessThan(scroller(el).getBoundingClientRect().right);
  });

  it("a pinned track stays below the ruler", async () => {
    const el = await mountFilm();
    el.style.blockSize = "120px";
    await frames(3);
    const track = el.querySelector("bk-sequence-track")!;
    const top = () => Math.round(track.getBoundingClientRect().top - $(el, ".ruler").getBoundingClientRect().bottom);
    expect(top()).toBe(0);
    scroller(el).scrollTop = 40;
    await frames(2);
    expect(scroller(el).scrollTop).toBeGreaterThan(20);
    expect(top()).toBe(0);
  });

  it("says the names, the times and the states", async () => {
    const el = await mountFilm();
    const words = el.querySelector<HTMLElement>(`[value="words"]`)!.shadowRoot!;
    expect($(el, ".tracks").getAttribute("role")).toBe("grid");
    expect(words.querySelector("[role=rowheader]")!.textContent!.trim()).toBe("Words, locked, muted");
    expect(cell(el, "d").getAttribute("aria-label")).toBe("Four, 1 second to 4 seconds, length 3 seconds");
    expect(cell(el, "d").getAttribute("aria-readonly")).toBe("true");
    expect(cell(el, "a").hasAttribute("aria-readonly")).toBe(false);
    clip(el, "d").end = 5;
    await settled();
    expect(cell(el, "d").getAttribute("aria-label")).toContain("to 5 seconds");
  });

  it("in a narrow view the heads are small", async () => {
    const el = await mountFilm();
    el.parentElement!.style.width = "390px";
    await frames(3); await settled();
    expect(el.querySelector("bk-sequence-track")!.shadowRoot!.querySelector(".head")!.getBoundingClientRect().width).toBe(48);
    expect(lineAt(el)).toBe(60);
  });

  it("without tracks there is no grid and no head", async () => {
    const el = await mountFilm();
    el.replaceChildren();
    await settled(); await frames(2);
    expect($(el, ".tracks").hasAttribute("role")).toBe(false);
    expect(lineAt(el)).toBe(12);
  });
});

describe("bk-sequence: focus and selection", () => {
  const selects = (el: BkSequence) => { const all: SequenceSelectDetail[] = []; el.addEventListener("select", (e) => all.push((e as CustomEvent<SequenceSelectDetail>).detail)); return all; };
  const focused = (_: BkSequence) => (document.activeElement as HTMLElement).getAttribute("value") ?? document.activeElement!.textContent;
  const click = async (el: BkSequence, value: string, init: MouseEventInit = {}) => { cell(el, value).dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ...init })); await settled(); };
  const type = async (el: BkSequence, from: string, keys: string) => { clip(el, from).focus(); await userEvent.keyboard(keys); await settled(); };

  it("the clips have one tab stop: the clip with the last focus, else a selected one, else the first", async () => {
    const el = await mountFilm();
    const stops = () => ["a", "b", "c", "d", "e"].filter((v) => cell(el, v).tabIndex === 0);
    expect(stops()).toEqual(["a"]);
    clip(el, "d").focus(); await settled();
    expect(stops()).toEqual(["d"]);
    clip(el, "d").remove(); el.selection = ["e"]; await settled(); await frames(); await settled();
    expect(["a", "b", "c", "e"].filter((v) => cell(el, v).tabIndex === 0)).toEqual(["e"]);
  });

  it("a click selects one, with Ctrl adds or removes, with Shift selects a range", async () => {
    const el = await mountFilm(), seen = selects(el);
    await click(el, "b"); expect(el.selection).toEqual(["b"]);
    expect(seen[0]).toEqual({ values: ["b"], clip: clip(el, "b") });
    expect([cell(el, "b").getAttribute("aria-selected"), cell(el, "a").getAttribute("aria-selected")]).toEqual(["true", "false"]);
    await click(el, "b"); expect(seen.length).toBe(1);
    await click(el, "a", { ctrlKey: true }); expect(el.selection).toEqual(["a", "b"]);
    await click(el, "b", { metaKey: true }); expect(el.selection).toEqual(["a"]);
    await click(el, "a");
    // From One on the first track to Four on the last: every clip that touches the time of both.
    await click(el, "d", { shiftKey: true }); expect(el.selection).toEqual(["a", "b", "d"]);
    el.querySelector("[value=empty]")!.shadowRoot!.querySelector<HTMLElement>(".lane")!.click(); await settled();
    expect(el.selection).toEqual([]);
  });

  it("with selecting, a click toggles and an empty lane keeps the selection", async () => {
    const el = await mountFilm(`duration="60" selecting`);
    await click(el, "a"); await click(el, "c");
    expect(el.selection).toEqual(["a", "c"]);
    el.querySelector("[value=empty]")!.shadowRoot!.querySelector<HTMLElement>(".lane")!.click();
    await click(el, "a");
    expect(el.selection).toEqual(["c"]);
  });

  it("the app can cancel select, and a selection by the app fires nothing", async () => {
    const el = await mountFilm(), seen = selects(el);
    el.selection = ["c"]; await settled();
    expect(clip(el, "c").selected).toBe(true);
    expect(seen).toEqual([]);
    el.addEventListener("select", (e) => e.preventDefault());
    await type(el, "a", "{ArrowRight}");
    expect(focused(el)).toBe("b");
    expect(el.selection).toEqual(["c"]);
  });

  it("the arrows go through the clips, and the selection follows", async () => {
    const el = await mountFilm();
    await type(el, "a", "{ArrowRight}"); expect([focused(el), el.selection]).toEqual(["b", ["b"]]);
    await type(el, "b", "{End}"); expect(focused(el)).toBe("c");
    await type(el, "c", "{ArrowRight}"); expect(focused(el)).toBe("c");
    // Down passes the empty track, to the clip nearest in time. Up comes back to the clip of the same time.
    await type(el, "c", "{ArrowDown}"); expect([focused(el), el.selection]).toEqual(["e", ["e"]]);
    await userEvent.keyboard("{ArrowUp}"); expect(focused(el)).toBe("c");
    await type(el, "b", "{ArrowDown}"); expect(focused(el)).toBe("d");
    await userEvent.keyboard("{Control>}{Home}{/Control}"); expect(focused(el)).toBe("a");
    await userEvent.keyboard("{Control>}{End}{/Control}"); expect(focused(el)).toBe("e");
  });

  it("the keys select many", async () => {
    const el = await mountFilm();
    await click(el, "a");
    await type(el, "a", "{Shift>}{ArrowRight}{ArrowRight}{/Shift}"); expect(el.selection).toEqual(["a", "b", "c"]);
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}"); expect(el.selection).toEqual(["a", "b"]);
    await userEvent.keyboard("{Control>}{ArrowRight}{/Control}"); expect([focused(el), el.selection]).toEqual(["c", ["a", "b"]]);
    await userEvent.keyboard("{Shift>} {/Shift}"); expect(el.selection).toEqual(["a", "b", "c"]);
    await userEvent.keyboard("{Shift>} {/Shift}"); expect(el.selection).toEqual(["a", "b"]);
    await userEvent.keyboard("{Control>}a{/Control}"); expect(el.selection).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("the arrow back from the first clip goes into the head, also right to left", async () => {
    for (const [dir, back, forward] of [["ltr", "{ArrowLeft}", "{ArrowRight}"], ["rtl", "{ArrowRight}", "{ArrowLeft}"]]) {
      document.documentElement.dir = dir;
      const el = await mountFilm();
      await type(el, "d", back); expect(focused(el)).toBe("Lock");
      await userEvent.keyboard(back); expect(focused(el)).toBe("Hide");
      await userEvent.keyboard(forward + forward); expect(focused(el)).toBe("d");
    }
  });

  it("a plain Space stays free on a clip and on the position, other keys do not", async () => {
    const el = await mountFilm();
    const seen: boolean[] = [];
    const listen = (e: Event) => seen.push(isEditableEvent(e));
    document.addEventListener("keydown", listen);
    for (const target of [cell(el, "a"), handle(el)]) for (const init of [{ key: " " }, { key: " ", shiftKey: true }, { key: "ArrowRight" }])
      target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, composed: true, ...init }));
    document.removeEventListener("keydown", listen);
    expect(seen).toEqual([false, true, true, false, true, true]);
  });

  it("reveal and the arrow keys bring a clip out from below the heads", async () => {
    const el = await mountFilm(`duration="60" zoom="4"`);
    const left = () => clip(el, "c").getBoundingClientRect().left - scroller(el).getBoundingClientRect().left;
    el.reveal("c"); await frames(2);
    expect(left()).toBe(112);
    scroller(el).scrollLeft += 200; await frames(2);
    await type(el, "b", "{ArrowRight}"); await frames(2);
    expect(left()).toBe(112);
  });
});
