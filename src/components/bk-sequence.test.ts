import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { isEditableEvent } from "../shortcuts.js";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceMoveDetail, SequencePreview, SequenceSelectDetail, SequenceTrimDetail, SequenceView } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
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

  it.each(["fit", "zoomTo"] as const)("%s right after the first render leaves room for the heads", async (method) => {
    const el = await mountFilm(), html = el.outerHTML, wrap = el.parentElement!;
    for (const wait of [0, 1, 2]) {
      wrap.innerHTML = html;
      const next = wrap.querySelector("bk-sequence")!;
      if (wait) await next.updateComplete;
      if (wait > 1) await next.updateComplete;
      if (method === "fit") next.fit(); else next.zoomTo(0, next.duration);
      await settled(); await frames(3); await settled();
      const end = clip(next, "e").getBoundingClientRect().right, edge = scroller(next).getBoundingClientRect().right;
      expect(end, `${wait} updates`).toBeLessThanOrEqual(edge);
      expect(end, `${wait} updates`).toBeGreaterThan(edge - 80);
    }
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

/** Two free tracks. One second is 40 px, the step is 0.01. */
const EDIT = `
  <bk-sequence-track value="one" label="One">
    <bk-sequence-clip value="a" label="Intro" start="1" end="3"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Title" start="6" end="8"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two">
    <bk-sequence-clip value="c" label="Music" start="0.5" end="9"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="three" label="Three" locked><bk-sequence-clip value="d" label="Logo" start="2" end="4"></bk-sequence-clip></bk-sequence-track>`;
async function mountEdit(attrs = `duration="60"`, snap = "off") {
  const el = await mount(`${attrs} snap="${snap}"`, EDIT);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
type Heard = { type: string; detail: unknown };
const hear = (el: BkSequence) => { const all: Heard[] = []; for (const type of ["move", "trim", "preview", "select"]) el.addEventListener(type, (e) => all.push({ type, detail: (e as CustomEvent).detail })); return all; };
const moves = (all: Heard[]) => all.filter((e) => e.type === "move").map((e) => (e.detail as SequenceMoveDetail).clips.map((c) => [c.clip.value, c.start, c.end, c.oldStart, c.oldEnd]));
const middle = (el: Element) => { const r = el.getBoundingClientRect(); return (r.left + r.right) / 2; };
const left = (el: BkSequence, value: string) => clip(el, value).getBoundingClientRect().left;
/** Presses a clip and moves the pointer. The pointer stays down. */
async function drag(el: BkSequence, value: string, by: number, init: PointerEventInit = {}) {
  const target = cell(el, value), x = middle(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true, ...init }));
  await pull(x + Math.sign(by) * 5);
  await pull(x + by);
  return x;
}
const pull = async (x: number) => { window.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: 5, pointerId: 77 })); await frames(2); };
const release = async (x: number) => { window.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: 5, pointerId: 77 })); await frames(2); await settled(); };

describe("bk-sequence: move clips by pointer", () => {
  it("shows the clip and its times at the proposed place, and fires one move at the drop", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(), all = hear(el), way = dir === "ltr" ? 1 : -1;
      const before = left(el, "a"), x = await drag(el, "a", 40 * way);
      expect(left(el, "a") - before).toBe(40 * way);
      expect([clip(el, "a").start, clip(el, "a").end]).toEqual([1, 3]);
      const origin = clip(el, "a").shadowRoot!.querySelector(".origin")!.getBoundingClientRect();
      expect(origin.left).toBe(before);
      expect(origin.width).toBe(79);
      expect($(el, ".times").textContent).toBe("0:02.00 – 0:04.00");
      expect(moves(all)).toEqual([]);
      expect((all.filter((e) => e.type === "preview").at(-1)!.detail as SequencePreview).clips[0]).toMatchObject({ start: 2, end: 4, oldStart: 1, oldEnd: 3 });
      await release(x + 40 * way);
      expect(moves(all)).toEqual([[["a", 2, 4, 1, 3]]]);
      // The app did nothing: the clip is back.
      expect(all.at(-1)).toEqual({ type: "preview", detail: null });
      expect(left(el, "a")).toBe(before);
      expect($(el, ".times").textContent).toBe("");
      expect(el.selection).toEqual(["a"]);
    }
  });

  it("the clip does not jump back when the app sets the times on move", async () => {
    const el = await mountEdit(), before = left(el, "a");
    el.addEventListener("move", (e) => { for (const c of (e as CustomEvent<SequenceMoveDetail>).detail.clips) queueMicrotask(() => Object.assign(c.clip, { start: c.start, end: c.end })); });
    const x = await drag(el, "a", 40), seen: number[] = [];
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: x + 40, clientY: 5, pointerId: 77 }));
    for (let i = 0; i < 4; i++) { await frames(1); seen.push(left(el, "a") - before); }
    expect(seen).toEqual([40, 40, 40, 40]);
  });

  it("with uncontrolled the element sets the times, unless the app cancels", async () => {
    const el = await mountEdit(`duration="60" uncontrolled`);
    await release((await drag(el, "a", 40)) + 40);
    expect([clip(el, "a").start, clip(el, "a").end]).toEqual([2, 4]);
    el.addEventListener("move", (e) => e.preventDefault());
    await release((await drag(el, "a", -40)) - 40);
    expect([clip(el, "a").start, clip(el, "a").end]).toEqual([2, 4]);
  });

  it("stops at the start and at the neighbour, and a selection moves by one distance", async () => {
    const el = await mountEdit(), all = hear(el);
    await release((await drag(el, "a", 200)) + 200);
    await release((await drag(el, "a", -90)) - 90);
    expect(moves(all)).toEqual([[["a", 4, 6, 1, 3]], [["a", 0, 2, 1, 3]]]);
    all.length = 0;
    // The locked clip stays. The clip "c" has the least room.
    el.selection = ["a", "c", "d"]; await settled();
    await release((await drag(el, "a", -90)) - 90);
    expect(moves(all)).toEqual([[["a", 0.5, 2.5, 1, 3], ["c", 0, 8.5, 0.5, 9]]]);
    expect(el.selection).toEqual(["a", "c", "d"]);
  });

  it("uses whole steps", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    await release((await drag(el, "a", 33)) + 33);
    expect(moves(all)).toEqual([[["a", 2, 4, 1, 3]]]);
    await release((await drag(el, "a", 6)) + 6);
    expect(moves(all)).toHaveLength(1);
  });

  it("a locked and a fixed clip do not move, nor a press with a modifier key", async () => {
    const el = await mountEdit(), all = hear(el);
    await release((await drag(el, "d", 40)) + 40);
    await release((await drag(el, "a", 40, { ctrlKey: true })) + 40);
    clip(el, "a").fixed = true; await settled();
    await release((await drag(el, "a", 40)) + 40);
    expect(all).toEqual([]);
    expect(cell(el, "a").getAttribute("aria-readonly")).toBe("true");
  });

  it("Escape, a second finger, a lost window and cancel() put the clip back", async () => {
    const el = await mountEdit(), all = hear(el), before = left(el, "a");
    const ways: [string, () => unknown][] = [
      ["Escape", () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }))],
      ["pointercancel", () => window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 77 }))],
      ["second finger", () => document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 78, bubbles: true }))],
      ["blur", () => window.dispatchEvent(new Event("blur"))],
      ["cancel()", () => el.cancel()],
    ];
    for (const [name, stop] of ways) {
      const x = await drag(el, "a", 40);
      expect(left(el, "a"), name).toBe(before + 40);
      stop(); await settled();
      expect(left(el, "a"), name).toBe(before);
      expect(all.at(-1), name).toEqual({ type: "preview", detail: null });
      await release(x + 40);
    }
    expect(moves(all)).toEqual([]);
  });

  it("the release after Escape does not click the clip", async () => {
    const el = await mountEdit();
    el.selection = ["a", "c"]; await settled();
    await drag(el, "a", 40);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 77 }));
    cell(el, "a").click();
    expect(el.selection).toEqual(["a", "c"]);
    await frames();
    cell(el, "a").click();
    expect(el.selection).toEqual(["a"]);
  });

  it("ends when the app changes or removes the clip, and takes new limits from other changes", async () => {
    const el = await mountEdit(), all = hear(el), before = left(el, "a");
    let x = await drag(el, "a", 200);
    clip(el, "b").start = 5; await settled(); await frames(2);
    expect(left(el, "a")).toBe(before + 80);
    clip(el, "a").end = 3.5; await settled(); await frames();
    expect(left(el, "a")).toBe(before);
    await release(x + 200);
    x = await drag(el, "a", 40);
    clip(el, "a").remove(); await settled(); await frames();
    await release(x + 40);
    expect(moves(all)).toEqual([]);
    expect(all.at(-1)).toEqual({ type: "preview", detail: null });
  });

  it("scrolls at the edge of the view, and stops there when the clip cannot go on", async () => {
    const el = await mountEdit(`duration="20"`), all = hear(el), view = scroller(el).getBoundingClientRect();
    await drag(el, "b", view.right - 4 - middle(cell(el, "b")));
    await expect.poll(() => $(el, ".times").textContent).toBe("0:18.00 – 0:20.00");
    const stopped = scroller(el).scrollLeft;
    await frames(5);
    expect(stopped).toBeGreaterThan(200);
    expect(scroller(el).scrollLeft).toBe(stopped);
    await release(view.right - 4);
    expect(moves(all)).toEqual([[["b", 18, 20, 6, 8]]]);
    // Back: the zone starts beside the heads, not below them.
    clip(el, "b").start = 14; clip(el, "b").end = 16; await settled();
    await drag(el, "b", view.left + 104 - middle(cell(el, "b")));
    await expect.poll(() => $(el, ".times").textContent).toBe("0:03.00 – 0:05.00");
    el.cancel();
  });
});

const spoken = async () => { await new Promise((done) => setTimeout(done, 80)); return document.querySelector("[data-bk-announcer='']")?.textContent; };
const trims = (all: Heard[]) => all.filter((e) => e.type === "trim").map((e) => { const { edge, clips } = e.detail as SequenceTrimDetail; return [edge, ...clips.map((c) => [c.clip.value, c.start, c.end])]; });
/** Focuses a clip and types. */
const keys = async (el: BkSequence, value: string, typed: string) => { clip(el, value).focus(); await userEvent.keyboard(typed); await settled(); };

describe("bk-sequence: move and trim by keyboard", () => {
  it("Enter picks up, the arrows move by a step or a second, and Enter fires one move", async () => {
    for (const [dir, forward, back] of [["ltr", "{ArrowRight}", "{ArrowLeft}"], ["rtl", "{ArrowLeft}", "{ArrowRight}"]]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
      expect(cell(el, "a").getAttribute("aria-description")).toBe("Press Enter to move or trim.");
      await keys(el, "a", "{Enter}");
      expect(await spoken()).toContain("Intro picked up.");
      expect($(el, ".times").textContent).toBe("0:01.0 – 0:03.0");
      await userEvent.keyboard(forward);
      expect(await spoken()).toBe("1.5 seconds to 3.5 seconds.");
      await userEvent.keyboard("{PageUp}" + back);
      expect(await spoken()).toBe("2 seconds to 4 seconds.");
      expect(moves(all)).toEqual([]);
      await userEvent.keyboard("{Enter}");
      expect(moves(all)).toEqual([[["a", 2, 4, 1, 3]]]);
      expect(await spoken()).toBe("Intro moved to 2 seconds.");
      expect(document.activeElement).toBe(clip(el, "a"));
    }
  });

  it("Shift and the arrows trim the end, Alt the start, and each fires trim", async () => {
    const el = await mountEdit(`duration="60" step="0.5" uncontrolled`), all = hear(el);
    await keys(el, "a", "{Enter}{Shift>}{ArrowRight}{ArrowRight}{/Shift}{Enter}");
    expect(trims(all)).toEqual([["end", ["a", 1, 4]]]);
    expect(await spoken()).toBe("Intro trimmed. It is from 1 second to 4 seconds.");
    await frames(2);
    await keys(el, "a", "{Enter}{Alt>}{ArrowLeft}{/Alt}{Enter}");
    expect(trims(all)[1]).toEqual(["start", ["a", 0.5, 4]]);
    expect([clip(el, "a").start, clip(el, "a").end]).toEqual([0.5, 4]);
    expect(moves(all)).toEqual([]);
  });

  it("one pick-up does not mix a move and a trim", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    await keys(el, "a", "{Enter}{ArrowRight}{Shift>}{ArrowRight}{/Shift}");
    expect(await spoken()).toBe("Press Enter to finish this change first.");
    // Back at the old time, the other change can start.
    await userEvent.keyboard("{ArrowLeft}{Shift>}{ArrowRight}{/Shift}{Enter}");
    expect(moves(all)).toEqual([]);
    expect(trims(all)).toEqual([["end", ["a", 1, 3.5]]]);
  });

  it("says what stops the clip", async () => {
    const el = await mountEdit(`duration="10" step="0.5"`);
    await keys(el, "a", "{Enter}{PageUp}{PageUp}{PageUp}");
    expect(await spoken()).toBe("4 seconds to 6 seconds.");
    await userEvent.keyboard("{ArrowRight}");
    expect(await spoken()).toBe("Stops at Title.");
    await userEvent.keyboard("{PageDown}{PageDown}{PageDown}{ArrowLeft}{PageDown}");
    expect(await spoken()).toBe("0 seconds to 2 seconds. Stops at the start.");
    await userEvent.keyboard("{Escape}");
    await keys(el, "b", "{Enter}{Shift>}{PageUp}{PageUp}{PageUp}{/Shift}");
    expect(await spoken()).toBe("Stops at the end.");
    await userEvent.keyboard("{Escape}{Enter}{Shift>}{PageDown}{PageDown}{/Shift}");
    expect(await spoken()).toBe("6 seconds to 6.5 seconds. Shortest length.");
  });

  it("Escape, Tab and a lost focus put the clip back", async () => {
    const el = await mountEdit(), all = hear(el), before = left(el, "a");
    for (const stop of [() => userEvent.keyboard("{Escape}"), () => userEvent.keyboard("{Tab}"), () => handle(el).focus(), () => el.cancel()]) {
      await keys(el, "a", "{Enter}{PageUp}");
      expect(left(el, "a")).toBe(before + 40);
      await stop(); await settled();
      expect(await spoken()).toBe("Cancelled. Intro stays at 1 second to 3 seconds.");
      expect(left(el, "a")).toBe(before);
    }
    expect(moves(all)).toEqual([]);
  });

  it("a selection goes together, and the texts count the clips", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    el.selection = ["a", "c"]; await settled();
    await keys(el, "a", "{Enter}");
    expect(await spoken()).toContain("2 clips picked up.");
    await userEvent.keyboard("{PageUp}{Enter}");
    expect(moves(all)).toEqual([[["a", 2, 4, 1, 3], ["c", 1.5, 10, 0.5, 9]]]);
    expect(await spoken()).toBe("2 clips moved. Intro starts at 2 seconds.");
  });

  it("says when the app refuses the change, or changes the clip meanwhile", async () => {
    const el = await mountEdit();
    el.addEventListener("move", (e) => e.preventDefault());
    await keys(el, "a", "{Enter}{PageUp}{Enter}");
    expect(await spoken()).toBe("Intro stays at 1 second to 3 seconds.");
    await keys(el, "a", "{Enter}{PageUp}");
    clip(el, "a").end = 2; await settled();
    expect(await spoken()).toBe("Cancelled. Intro has changed.");
  });

  it("a locked clip has no hint and is not picked up, and Space stays free", async () => {
    const el = await mountEdit();
    expect(cell(el, "d").hasAttribute("aria-description")).toBe(false);
    await keys(el, "d", "{Enter}");
    expect($(el, ".times").textContent).toBe("");
    let space: boolean | undefined;
    const listen = (e: KeyboardEvent) => { if (e.key === " ") space = e.defaultPrevented; };
    document.addEventListener("keydown", listen);
    await keys(el, "a", "{Enter}{PageUp} ");
    document.removeEventListener("keydown", listen);
    expect(space).toBe(false);
    expect($(el, ".times").textContent).toBe("0:02.00 – 0:04.00");
    el.cancel();
  });

  it("the view follows the clip", async () => {
    const el = await mountEdit(`duration="60"`);
    await keys(el, "b", "{Enter}" + "{PageUp}".repeat(12)); await frames(2);
    const box = clip(el, "b").getBoundingClientRect(), view = scroller(el).getBoundingClientRect();
    expect(scroller(el).scrollLeft).toBeGreaterThan(0);
    expect(box.right).toBeLessThanOrEqual(view.right);
    el.cancel();
  });
});

describe("bk-sequence: moveSelection and trimSelection", () => {
  it("have the limits and the events of a drag, and tell whether something changed", async () => {
    const el = await mountEdit(`duration="60" step="0.5" uncontrolled`), all = hear(el);
    expect(el.moveSelection({ by: 1 })).toBe(false);
    el.selection = ["a"]; await settled();
    expect(el.moveSelection({ by: 1 })).toBe(true);
    expect(el.moveSelection({ to: 2 })).toBe(false);
    expect(el.moveSelection({ to: 50 })).toBe(true);
    expect(el.trimSelection("start", { to: 4.6 })).toBe(true);
    expect(el.trimSelection("end", { by: -40 })).toBe(true);
    expect(moves(all)).toEqual([[["a", 2, 4, 1, 3]], [["a", 4, 6, 2, 4]]]);
    expect(trims(all)).toEqual([["start", ["a", 4.5, 6]], ["end", ["a", 4.5, 5]]]);
    expect(await spoken()).toBe("Intro trimmed. It is from 4.5 seconds to 5 seconds.");
    await frames(2); await settled();
    expect(all.filter((e) => e.type === "preview")).toEqual([]);
    expect($(el, ".times").textContent).toBe("");
    el.addEventListener("move", (e) => e.preventDefault());
    expect(el.moveSelection({ to: 0 })).toBe(false);
    expect(clip(el, "a").start).toBe(4.5);
  });

  it("with several clips, the first one goes to the time and the others keep their distance", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    el.selection = ["b", "c", "d"]; await settled();
    el.moveSelection({ to: 1 });
    expect(moves(all)).toEqual([[["b", 6.5, 8.5, 6, 8], ["c", 1, 9.5, 0.5, 9]]]);
  });
});

const edgeOf = (el: BkSequence, value: string, edge: string) => clip(el, value).shadowRoot!.querySelector<HTMLElement>(`.edge.${edge}`)!;
/** Presses an edge and moves the pointer. The pointer stays down. */
async function dragEdge(el: BkSequence, value: string, edge: string, by: number) {
  const target = edgeOf(el, value, edge), x = middle(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  await pull(x + Math.sign(by) * 5);
  await pull(x + by);
  return x;
}
const trim = async (el: BkSequence, value: string, edge: string, by: number) => { await release((await dragEdge(el, value, edge, by)) + by); };

describe("bk-sequence: trim clips by pointer", () => {
  it("an edge follows the pointer, the other one stays, and the drop fires one trim", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(), all = hear(el), way = dir === "ltr" ? 1 : -1;
      const box = () => clip(el, "a").getBoundingClientRect(), before = box();
      const x = await dragEdge(el, "a", "end", 40 * way);
      expect(box().width - before.width).toBe(40);
      expect(dir === "ltr" ? box().left : box().right).toBe(dir === "ltr" ? before.left : before.right);
      expect($(el, ".times").textContent).toBe("0:01.00 – 0:04.00");
      expect((all.filter((e) => e.type === "preview").at(-1)!.detail as SequencePreview).type).toBe("trim");
      await release(x + 40 * way);
      await trim(el, "a", "start", 20 * way);
      expect(trims(all)).toEqual([["end", ["a", 1, 4]], ["start", ["a", 1.5, 3]]]);
      expect(moves(all)).toEqual([]);
      expect(el.selection).toEqual(["a"]);
      expect(document.activeElement).toBe(clip(el, "a"));
    }
  });

  it("stops at the neighbour, at one step and where the material ends", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    await trim(el, "a", "end", 300);
    await trim(el, "a", "end", -300);
    Object.assign(clip(el, "a"), { roomBefore: 0.5, roomAfter: 1 }); await settled();
    await trim(el, "a", "end", 300);
    await trim(el, "a", "start", -90);
    expect(trims(all)).toEqual([["end", ["a", 1, 6]], ["end", ["a", 1, 1.5]], ["end", ["a", 1, 4]], ["start", ["a", 0.5, 3]]]);
    await keys(el, "a", "{Enter}{Shift>}{PageUp}{PageUp}{/Shift}");
    expect(await spoken()).toBe("No more material.");
    el.cancel();
  });

  it("a selection trims the same edge of each clip", async () => {
    const el = await mountEdit(), all = hear(el);
    el.selection = ["b", "c", "d"]; await settled();
    await trim(el, "b", "end", -40);
    expect(trims(all)).toEqual([["end", ["b", 6, 7], ["c", 0.5, 8]]]);
  });

  it("only clips that can change have edges, and a selected clip has large ones", async () => {
    const el = await mountEdit();
    expect(edgeOf(el, "d", "end")).toBe(null);
    clip(el, "b").fixed = true; await settled();
    expect(edgeOf(el, "b", "end")).toBe(null);
    expect(edgeOf(el, "a", "end").getBoundingClientRect().width).toBe(8);
    el.selection = ["a"]; await settled();
    const edge = edgeOf(el, "a", "end").getBoundingClientRect(), box = clip(el, "a").getBoundingClientRect();
    expect(edge.width).toBe(24);
    expect(box.right - edge.left).toBe(8);
  });

  it("the grip is inside the clip and clear of the name, selected or not", async () => {
    const el = await mountEdit();
    for (const selection of [[], ["a"]]) {
      el.selection = selection; await settled();
      const edge = edgeOf(el, "a", "start"), box = edge.getBoundingClientRect(), grip = getComputedStyle(edge, "::after"), outer = clip(el, "a").getBoundingClientRect().left;
      const start = box.left + parseFloat(grip.left) - outer, name = clip(el, "a").shadowRoot!.querySelector(".label")!.getBoundingClientRect().left - outer;
      expect(start).toBe(2);
      expect(name - (start + parseFloat(grip.width))).toBeGreaterThanOrEqual(4);
    }
  });

  it("a click on an edge opens a menu with the steps", async () => {
    const el = await mountEdit(`duration="60" step="0.5" current-time="5" uncontrolled`), all = hear(el);
    const open = async () => { await userEvent.click(edgeOf(el, "a", "end")); await expect.poll(() => items()[0]?.checkVisibility()).toBe(true); };
    const items = () => [...el.shadowRoot!.querySelectorAll<HTMLElement & { disabled: boolean }>("bk-menu-item")];
    await open();
    expect(el.selection).toEqual(["a"]);
    expect(el.shadowRoot!.querySelector("bk-menu-context")!.label).toBe("End of Intro");
    expect(items().map((i) => i.textContent)).toEqual(["One step earlier", "One step later", "One second earlier", "One second later", "To the position"]);
    expect(items().some((i) => i.disabled)).toBe(false);
    await userEvent.click(items()[4]); await expect.poll(() => items()[0].checkVisibility()).toBe(false); await settled(); await frames(2);
    expect(trims(all)).toEqual([["end", ["a", 1, 5]]]);
    // At the position already, and the menu told the page no `select`.
    await open();
    expect(items()[4].disabled).toBe(true);
    expect(all.filter((e) => e.type === "select")).toHaveLength(1);
    await userEvent.click(items()[1]); await settled();
    expect(trims(all)[1]).toEqual(["end", ["a", 1, 5.5]]);
  });

  it("each step has an icon, and the arrows follow the writing direction", async () => {
    for (const [dir, back, on] of [["ltr", "left", "right"], ["rtl", "right", "left"]]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(), icons = () => [...el.shadowRoot!.querySelectorAll("bk-menu-item")].map((i) => i.getAttribute("icon"));
      await userEvent.click(edgeOf(el, "a", "end")); await expect.poll(() => icons().length).toBe(5);
      expect(icons()).toEqual([`chevron-${back}`, `chevron-${on}`, `keyboard-double-arrow-${back}`, `keyboard-double-arrow-${on}`, "horizontal-align-center"]);
      await userEvent.keyboard("{Escape}");
    }
  });

  it("the text about an unfinished change is in the ruler too", async () => {
    const el = await mountEdit();
    await keys(el, "a", "{Enter}{PageUp}{Shift>}{ArrowRight}{/Shift}");
    expect($(el, ".times").textContent).toBe("Press Enter to finish this change first.");
    await userEvent.keyboard("{ArrowRight}");
    expect($(el, ".times").textContent).toBe("0:02.01 – 0:04.01");
    el.cancel();
  });
});

describe("bk-sequence: snapping", () => {
  const line = (el: BkSequence) => { const at = $(el, ".snap"), r = at.getBoundingClientRect(); return getComputedStyle(at).visibility === "hidden" ? undefined : (r.left + r.right) / 2; };
  const beats = [{ from: 4.5, label: "Drop" }, { from: 10.004 }];

  it("a moved clip snaps with its nearer end, and a line shows the target", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(`duration="60"`, "on"), all = hear(el), way = dir === "ltr" ? 1 : -1;
      clip(el, "d").remove();
      el.marks = beats; await settled();
      expect(line(el)).toBe(undefined);
      // The end is 5 px before the mark at 4.5 seconds.
      const x = await drag(el, "a", 55 * way), box = clip(el, "a").getBoundingClientRect();
      expect($(el, ".times").textContent).toBe("0:02.50 – 0:04.50");
      expect(Math.abs(line(el)! - (dir === "ltr" ? box.right : box.left))).toBeLessThanOrEqual(1);
      await pull(x + 45 * way);
      expect(line(el)).toBe(undefined);
      expect($(el, ".times").textContent).toBe("0:02.13 – 0:04.13");
      await pull(x + 63 * way);
      await release(x + 63 * way);
      expect(line(el)).toBe(undefined);
      expect(moves(all)).toEqual([[["a", 2.5, 4.5, 1, 3]]]);
    }
  });

  it("an edge snaps to a mark, the position and the edge of a clip on another track", async () => {
    const el = await mountEdit(`duration="60" current-time="5"`, "on"), all = hear(el);
    el.marks = beats; await settled();
    await trim(el, "a", "end", 55); // 4.375
    await trim(el, "a", "end", 85); // 5.125
    await trim(el, "a", "start", -15); // 0.625
    await trim(el, "b", "end", 35); // 8.875, the end of "c"
    // Between two steps: the nearest step.
    await trim(el, "b", "end", 75); // 9.875
    expect(trims(all).map(([edge, times]) => [edge, times[edge === "start" ? 1 : 2]])).toEqual([["end", 4.5], ["end", 5], ["start", 0.5], ["end", 9], ["end", 10]]);
  });

  it("does not snap to clips that change, to a target behind a limit, nor to the position while the app plays", async () => {
    const el = await mountEdit(`duration="60" current-time="5" playing`, "on"), all = hear(el);
    el.selection = ["a", "c"]; await settled();
    await trim(el, "a", "end", 85);
    el.marks = [{ from: 6.1 }]; await settled();
    await trim(el, "a", "end", 125);
    expect(trims(all)).toEqual([["end", ["a", 1, 5.13], ["c", 0.5, 11.13]], ["end", ["a", 1, 6], ["c", 0.5, 12]]]);
  });

  it("Alt switches it off while it is down, and snap=off always", async () => {
    const el = await mountEdit(`duration="60"`, "on"), times = () => $(el, ".times").textContent;
    el.marks = beats; await settled();
    const alt = async (type: string, altKey: boolean) => { const e = new KeyboardEvent(type, { key: "Alt", altKey, cancelable: true }); window.dispatchEvent(e); await frames(2); return e.defaultPrevented; };
    await drag(el, "a", 55);
    expect(times()).toBe("0:02.50 – 0:04.50");
    expect(await alt("keydown", true)).toBe(true);
    expect(times()).toBe("0:02.38 – 0:04.38");
    expect(line(el)).toBe(undefined);
    await alt("keyup", false);
    expect(times()).toBe("0:02.50 – 0:04.50");
    el.snap = "off"; await frames(2);
    expect(times()).toBe("0:02.38 – 0:04.38");
    el.cancel();
    expect(await alt("keydown", true)).toBe(false);
  });

  it("the distance is a token", async () => {
    const el = await mountEdit(`duration="60"`, "on");
    el.marks = beats; el.style.setProperty("--bk-sequence-snap", "4px"); await frames(3); await settled();
    await drag(el, "a", 55);
    expect($(el, ".times").textContent).toBe("0:02.38 – 0:04.38");
    el.cancel();
  });

  it("with Ctrl, the arrows go from target to target, single steps do not snap", async () => {
    const el = await mountEdit(`duration="60" step="0.5"`), all = hear(el);
    clip(el, "d").remove();
    el.marks = beats; await settled();
    await keys(el, "a", "{Enter}{Control>}{ArrowRight}{/Control}");
    expect(await spoken()).toBe("2.5 seconds to 4.5 seconds. At Drop.");
    expect(line(el)).not.toBe(undefined);
    await userEvent.keyboard("{ArrowLeft}");
    expect(await spoken()).toBe("2 seconds to 4 seconds.");
    expect(line(el)).toBe(undefined);
    await userEvent.keyboard("{Escape}{Enter}{Control>}{Shift>}{ArrowRight}{ArrowRight}{/Shift}{/Control}");
    expect(await spoken()).toBe("1 second to 6 seconds. At Title.");
    await userEvent.keyboard("{Control>}{Shift>}{ArrowRight}{/Shift}{/Control}");
    expect(await spoken()).toBe("Stops at Title.");
    await userEvent.keyboard("{Enter}");
    expect(trims(all)).toEqual([["end", ["a", 1, 6]]]);
  });

  it("with Ctrl, the arrows on the position go to the next edge or mark, and the mark is in its text", async () => {
    for (const [dir, forward, back] of [["ltr", "{ArrowRight}", "{ArrowLeft}"], ["rtl", "{ArrowLeft}", "{ArrowRight}"]]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(`duration="60" current-time="3.2"`);
      el.marks = beats; await settled();
      const seen: number[] = [];
      for (const key of [forward, forward, forward, back, back, back, back]) { await press(el, `{Control>}${key}{/Control}`); seen.push(el.currentTime); }
      expect(seen).toEqual([4, 4.5, 6, 4.5, 4, 3, 2]);
      el.currentTime = 4.5; await frames(2);
      expect(handle(el).getAttribute("aria-valuetext")).toBe("4.5 seconds, Drop");
    }
  });
});

describe("bk-sequence: marks", () => {
  it("shows labels in a row of the ruler and lines at the times", async () => {
    const el = await mountEdit(), height = () => $(el, ".ruler").getBoundingClientRect().height, before = height();
    el.marks = [{ from: 2 }]; await settled();
    expect(height()).toBe(before);
    el.marks = [{ from: 4, label: "Chorus" }, { from: 1, to: 3, label: "Verse", tone: "info" }, { from: 2 }, { from: 90, label: "Out" }]; await settled(); await frames();
    expect(height()).toBe(before + 20);
    const marks = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".mark")], lines = [...el.shadowRoot!.querySelectorAll(".line")];
    expect(marks.map((m) => m.textContent)).toEqual(["Verse", "Chorus"]);
    expect(marks[0].getBoundingClientRect().width).toBe(80);
    expect(lines.map((l) => l.getBoundingClientRect().left - left(el, "a"))).toEqual([0, 40, 120]);
    // A clip hides the lines behind it.
    expect(getComputedStyle(clip(el, "a")).backgroundColor).not.toMatch(/, 0\)|\/ 0/);
    // The first track starts below the row.
    expect(el.querySelector("bk-sequence-track")!.getBoundingClientRect().top).toBe($(el, ".ruler").getBoundingClientRect().bottom);
  });

  it("draws no lines without a label that are too near to each other", async () => {
    const el = await mountEdit();
    el.marks = Array.from({ length: 600 }, (_, i) => ({ from: i / 10 })); await settled();
    expect(el.shadowRoot!.querySelectorAll(".line").length).toBeLessThan(200);
  });
});

/** Four tracks: "x" takes words and pictures, "y" is locked, "z" lets clips lie over each other. */
const ROWS = `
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
async function mountRows(attrs = "") {
  const el = await mount(`duration="60" step="0.5" snap="off" ${attrs}`, ROWS);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  await frames(3); await settled();
  return el;
}
const track = (el: BkSequence, value: string) => el.querySelector<HTMLElement>(`bk-sequence-track[value="${value}"]`)!;
const middleY = (el: Element) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
const to = async (x: number, y: number) => { window.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, pointerId: 77 })); await frames(2); };
async function lift(el: BkSequence, value: string) {
  const target = cell(el, value), x = middle(target), y = middleY(target);
  target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  await to(x + 5, y);
  return x;
}
const drop = async (x: number) => { await to(x, lastY); window.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: lastY, pointerId: 77 })); await frames(3); await settled(); };
let lastY = 0;
/** Drags a clip over a track. The pointer stays down. */
async function over(el: BkSequence, value: string, row: string, by: number) {
  const x = await lift(el, value);
  lastY = middleY(track(el, row));
  await to(x + by, lastY);
  return x + by;
}
const places = (all: Heard[]) => all.filter((e) => e.type === "move").map((e) => (e.detail as SequenceMoveDetail).clips.map((c) => [c.clip.value, c.track.value, c.start, c.oldTrack.value]));

describe("bk-sequence: move clips between tracks", () => {
  it("shows the clip on the track that takes it, and the drop names the track", async () => {
    const el = await mountRows("uncontrolled"), all = hear(el), before = cell(el, "a").getBoundingClientRect();
    const x = await over(el, "a", "x", 40), box = cell(el, "a").getBoundingClientRect(), row = track(el, "x").getBoundingClientRect();
    expect([box.top - row.top, row.bottom - box.bottom, box.left - before.left]).toEqual([4, 5, 40]);
    const origin = clip(el, "a").shadowRoot!.querySelector(".origin")!.getBoundingClientRect();
    expect([origin.top, origin.bottom]).toEqual([before.top, before.bottom]);
    expect(clip(el, "a").parentElement).toBe(track(el, "w"));
    expect(track(el, "x").shadowRoot!.querySelector(".lane.target")).not.toBe(null);
    await drop(x);
    expect(places(all)).toEqual([[["a", "x", 2, "w"]]]);
    expect(clip(el, "a").parentElement).toBe(track(el, "x"));
    expect(cell(el, "a").getBoundingClientRect().top).toBe(box.top);
    expect(el.shadowRoot!.querySelector(".refused")).toBe(null);
    expect(track(el, "x").shadowRoot!.querySelector(".target")).toBe(null);
    expect(await spoken()).toBe("Intro moved to 2 seconds on the track Mixed.");
  });

  it("takes the nearest free place, and stays on the last track without one", async () => {
    const el = await mountRows(), all = hear(el);
    await drop(await over(el, "a", "x", 60)); // 2.5: the end lies over "c", which starts at 4
    expect(places(all)).toEqual([[["a", "x", 2, "w"]]]);
    all.length = 0;
    // Between "d" and its neighbours is no place for a clip of two seconds near the pointer.
    clip(el, "c").end = 9; clip(el, "d").end = 30; await settled();
    const x = await over(el, "b", "x", 0);
    expect($(el, ".scroller").classList.contains("refused")).toBe(true);
    expect(cell(el, "b").getBoundingClientRect().top).toBe(cell(el, "a").getBoundingClientRect().top);
    await drop(x);
    expect(places(all)).toEqual([]);
  });

  it("a locked track and a track that does not accept the kind take nothing, overlapping takes all places", async () => {
    const el = await mountRows(), all = hear(el);
    await drop(await over(el, "a", "y", 40));
    await drop(await over(el, "c", "w", 40));
    await drop(await over(el, "a", "z", 40));
    expect(places(all)).toEqual([[["a", "w", 2, "w"]], [["c", "x", 5, "x"]], [["a", "z", 2, "w"]]]);
  });

  it("clips on an overlapping track do not stop each other", async () => {
    const el = await mountRows("uncontrolled"), all = hear(el);
    track(el, "w").toggleAttribute("overlapping", true); await settled();
    await release((await drag(el, "a", 180)) + 180);
    await trim(el, "a", "end", 80);
    expect(places(all)).toEqual([[["a", "w", 5.5, "w"]]]);
    expect(trims(all)).toEqual([["end", ["a", 5.5, 9.5]]]);
  });

  it("several clips go together or stay", async () => {
    const el = await mountRows(), all = hear(el);
    el.selection = ["a", "b"]; await settled();
    // One second later both have a place between "c" and "d".
    await drop(await over(el, "a", "x", 40));
    expect(places(all)).toEqual([[["a", "x", 2, "w"], ["b", "x", 7, "w"]]]);
    all.length = 0;
    el.selection = ["a", "c"]; await settled();
    // "c" would go to the locked track.
    await drop(await over(el, "a", "x", 0));
    expect(places(all)).toEqual([]);
  });

  it("the arrows up and down go to the next track that takes the clip", async () => {
    const el = await mountRows("uncontrolled"), all = hear(el);
    await keys(el, "a", "{Enter}{ArrowDown}");
    expect(await spoken()).toBe("Track Mixed. 1 second to 3 seconds.");
    await userEvent.keyboard("{ArrowDown}");
    expect(await spoken()).toBe("Track Loose. 1 second to 3 seconds.");
    await userEvent.keyboard("{ArrowDown}");
    expect(await spoken()).toBe("No other track in this direction takes the clips.");
    await userEvent.keyboard("{ArrowUp}{PageUp}{ArrowRight}");
    expect(await spoken()).toBe("Stops at Desk.");
    await userEvent.keyboard("{Enter}"); await frames(3);
    expect(places(all)).toEqual([[["a", "x", 2, "w"]]]);
    expect(document.activeElement).toBe(clip(el, "a"));
    await userEvent.keyboard("{Enter}{ArrowUp}{Escape}");
    expect(await spoken()).toBe("Cancelled. Intro stays at 2 seconds to 4 seconds.");
  });

  it("the focus goes to the new element when the app renders the clip again", async () => {
    const el = await mountRows();
    el.addEventListener("move", (e) => {
      const { clip: old, start, end, track: row } = (e as CustomEvent<SequenceMoveDetail>).detail.clips[0], next = old.cloneNode() as BkSequenceClip;
      old.remove(); Object.assign(next, { start, end }); row.append(next);
    });
    await keys(el, "a", "{Enter}{ArrowDown}{Enter}"); await frames(3);
    expect(document.activeElement).toBe(clip(el, "a"));
    expect(clip(el, "a").parentElement).toBe(track(el, "x"));
  });

  it("moveSelection goes to a track, or changes nothing", async () => {
    const el = await mountRows("uncontrolled"), all = hear(el);
    el.selection = ["a"]; await settled();
    expect(el.moveSelection({ track: "y" })).toBe(false);
    expect(el.moveSelection({ track: "nowhere" })).toBe(false);
    expect(el.moveSelection({ track: "y", by: 1 })).toBe(false);
    expect(el.moveSelection({ track: "x", to: 7 })).toBe(true);
    expect(places(all)).toEqual([[["a", "x", 7, "w"]]]);
  });

  it("goes back to its track when the app closes the other one", async () => {
    const el = await mountRows(), all = hear(el), before = cell(el, "a").getBoundingClientRect().top;
    const x = await over(el, "a", "x", 0);
    track(el, "x").toggleAttribute("locked", true); await settled(); await frames(2);
    expect(cell(el, "a").getBoundingClientRect().top).toBe(before);
    await drop(x);
    expect(places(all)).toEqual([]);
  });

  it("scrolls up and down near the edge", async () => {
    const el = await mountRows();
    el.style.blockSize = "160px"; await frames(3); await settled();
    const box = scroller(el).getBoundingClientRect(), x = await lift(el, "a");
    await to(x, box.bottom - 6);
    await expect.poll(() => scroller(el).scrollTop).toBe(scroller(el).scrollHeight - scroller(el).clientHeight);
    await to(x, box.top + 40);
    await expect.poll(() => scroller(el).scrollTop).toBe(0);
    el.cancel();
  });
});

describe("bk-sequence: the frame that selects", () => {
  const lane = (el: BkSequence, value: string) => track(el, value).shadowRoot!.querySelector<HTMLElement>(".lane")!;
  const at = (el: BkSequence, time: number) => { const r = clip(el, "a").getBoundingClientRect(); return document.documentElement.dir === "rtl" ? r.right - (time - 1) * 40 : r.left + (time - 1) * 40; };
  async function draw(el: BkSequence, from: [number, string], end: [number, string], init: PointerEventInit = {}) {
    const x = at(el, from[0]);
    lane(el, from[1]).dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: middleY(track(el, from[1])), pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true, ...init }));
    lastY = middleY(track(el, end[1]));
    await to(x + 5, lastY);
    await to(at(el, end[0]), lastY);
  }
  const selected = (el: BkSequence) => ["a", "b", "c", "d", "e"].filter((v) => cell(el, v).getAttribute("aria-selected") === "true");

  it("selects the clips that it touches, with one event at the release", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountRows(), all = hear(el);
      await draw(el, [3.5, "w"], [7, "x"]);
      expect(selected(el)).toEqual(["b", "c"]);
      expect(all).toEqual([]);
      const frame = $(el, ".frame").getBoundingClientRect();
      expect(Math.round(frame.width)).toBe(140);
      expect(Math.round(frame.top)).toBe(Math.round(middleY(track(el, "w"))));
      await drop(at(el, 7));
      expect(el.selection).toEqual(["b", "c"]);
      expect(all.map((e) => (e.detail as SequenceSelectDetail).values)).toEqual([["b", "c"]]);
      expect(getComputedStyle($(el, ".frame")).display).toBe("none");
    }
  });

  it("with Ctrl it adds, Escape keeps the selection, and a finger draws none", async () => {
    const el = await mountRows(), all = hear(el);
    el.selection = ["e"]; await settled();
    await draw(el, [3.5, "w"], [7, "w"], { ctrlKey: true });
    await drop(at(el, 7));
    expect(el.selection).toEqual(["b", "e"]);
    all.length = 0;
    await draw(el, [3.5, "w"], [0, "w"]);
    expect(selected(el)).toEqual(["a"]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true })); await settled();
    expect(selected(el)).toEqual(["b", "e"]);
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 77 }));
    await draw(el, [3.5, "w"], [7, "w"], { pointerType: "touch" });
    expect($(el, ".frame").classList.contains("shown")).toBe(false);
    expect(all).toEqual([]);
  });
});

describe("bk-sequence: touch", () => {
  const touch = (el: BkSequence, type: string, points: number[]) => {
    const target = scroller(el), touches = points.map((x, identifier) => new Touch({ identifier, target, clientX: x, clientY: 60 }));
    const e = new TouchEvent(type, { touches, bubbles: true, cancelable: true });
    target.dispatchEvent(e);
    return e.defaultPrevented;
  };

  it("two fingers zoom at the place between them, and one finger does nothing", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountRows(), seen = views(el), x = scroller(el).getBoundingClientRect().left + 320;
      const time = el.timeAt(x);
      touch(el, "touchstart", [x]);
      expect(touch(el, "touchmove", [x + 30])).toBe(false);
      touch(el, "touchstart", [x - 50, x + 50]);
      expect(touch(el, "touchmove", [x - 100, x + 100])).toBe(true);
      await settled(); await frames(2);
      expect(el.zoom).toBe(2);
      expect(el.timeAt(x)).toBeCloseTo(time, 1);
      // The fingers move together: the content goes with them.
      const way = dir === "ltr" ? 1 : -1;
      touch(el, "touchmove", [x - 100 - 40 * way, x + 100 - 40 * way]); await settled(); await frames(2);
      expect(el.timeAt(x)).toBeCloseTo(time + 0.5, 1);
      expect(seen.at(-1)!.zoom).toBe(2);
      touch(el, "touchend", [x]);
      expect(touch(el, "touchmove", [x, x + 9])).toBe(false);
      expect(el.zoom).toBe(2);
    }
  });

  it("a finger moves a clip after a long press, and trims a selected clip at once", async () => {
    const el = await mountEdit(), all = hear(el);
    const down = (target: Element) => { const x = middle(target); target.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true })); return x; };
    let x = down(cell(el, "a"));
    await pull(x + 40); await release(x + 40);
    expect(all).toEqual([]);
    x = down(cell(el, "a"));
    await new Promise((done) => setTimeout(done, 350));
    await pull(x + 40); await release(x + 40);
    expect(moves(all)).toEqual([[["a", 2, 4, 1, 3]]]);
    x = down(edgeOf(el, "a", "end"));
    await pull(x + 5); await pull(x + 40); await release(x + 40);
    expect(trims(all)).toEqual([["end", ["a", 1, 4]]]);
  });

  it("the edges of a selected clip leave a short neighbour free", async () => {
    const el = await mountEdit();
    const out = async (start: number, end: number) => {
      Object.assign(clip(el, "b"), { start, end }); await settled();
      return Math.round(edgeOf(el, "a", "end").getBoundingClientRect().right - clip(el, "a").getBoundingClientRect().right);
    };
    el.selection = ["a"]; await settled();
    // One second is 40 px, and the full size reaches 16 px out of the clip. The hairline between two clips is one px of it.
    expect(await out(6, 8)).toBe(16);
    expect(await out(3, 5)).toBe(16);
    expect(await out(3, 3.4)).toBe(0);
    expect(await out(3.1, 3.5)).toBe(4);
    expect(await out(3, 3.8)).toBe(8);
    el.selection = ["a", "b"]; await settled();
    expect(await out(3, 5)).toBe(0);
    expect(await out(3.4, 5)).toBe(8);
  });
});

/** Two clips with limits on two tracks. One second is 20 px. */
const LIMITS = `
  <bk-sequence-track value="one" label="One" accept="words">
    <bk-sequence-clip value="a" label="Hello" kind="words" start="6" end="8" earliest="4" latest="11"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Bye" kind="words" start="14" end="16"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two" accept="words"></bk-sequence-track>`;
const SHOTS = `
  <bk-sequence-track value="shots" label="Shots" accept="words" ripple>
    <bk-sequence-clip value="s1" label="Bridge" start="0" end="4"></bk-sequence-clip>
    <bk-sequence-clip value="s2" label="Desk" start="4" end="9"></bk-sequence-clip>
    <bk-sequence-clip value="s3" label="End" start="9" end="12"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="words" label="Words" accept="words"><bk-sequence-clip value="w" label="Hello" kind="words" start="1" end="6"></bk-sequence-clip></bk-sequence-track>`;
async function mountPart(content: string, attrs: string) {
  const el = await mount(attrs, content);
  el.style.setProperty("--bk-sequence-head-width", "100px");
  el.style.setProperty("--bk-sequence-second", "20px");
  await frames(3); await settled();
  return el;
}
/** The time of the line at a target or a limit, in px from the time 0. Undefined while it is hidden. */
const stopLine = (el: BkSequence) => { const line = $(el, ".snap"); return line.classList.contains("covered") ? undefined : Math.round(middle(line) - middle($(el, ".position"))); };

describe("bk-sequence: limits of a clip", () => {
  it("a drag stops at them, and a line shows it", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountPart(LIMITS, `duration="20" step="0.5" snap="off"`), all = hear(el), way = dir === "ltr" ? 1 : -1;
      const x = await drag(el, "a", 140 * way);
      expect(stopLine(el)).toBe(11 * 20 * way);
      await pull(x + 20 * way);
      expect(stopLine(el)).toBe(undefined);
      await pull(x - 100 * way);
      expect(stopLine(el)).toBe(4 * 20 * way);
      await release(x - 100 * way);
      expect(moves(all)).toEqual([[["a", 4, 6, 6, 8]]]);
      expect(stopLine(el)).toBe(undefined);
    }
  });

  it("both edges stop at them", async () => {
    const el = await mountPart(LIMITS, `duration="20" step="0.5" snap="off"`), all = hear(el);
    await trim(el, "a", "end", 200);
    await trim(el, "a", "start", -90);
    expect(trims(all)).toEqual([["end", ["a", 6, 11]], ["start", ["a", 4, 8]]]);
  });

  it("the keyboard says it, and a method and another track have the same limits", async () => {
    const el = await mountPart(LIMITS, `duration="20" step="0.5"`), all = hear(el);
    await keys(el, "a", "{Enter}{PageUp}{PageUp}{PageUp}{PageUp}");
    expect(await spoken()).toBe("Stops at the limit of the clip.");
    expect(stopLine(el)).toBe(220);
    await userEvent.keyboard("{ArrowDown}{PageUp}"); await settled();
    expect(await spoken()).toBe("Stops at the limit of the clip.");
    await userEvent.keyboard("{Escape}");
    el.selection = ["a", "b"]; await settled();
    el.moveSelection({ by: -9 });
    el.selection = ["a"]; await settled();
    el.moveSelection({ to: 18, track: "two" });
    expect(places(all)).toEqual([[["a", "one", 4, "one"], ["b", "one", 12, "one"]], [["a", "two", 9, "one"]]]);
  });
});

const shiftedOf = (all: Heard[], type: string) => all.filter((e) => e.type === type).map((e) => (e.detail as SequenceTrimDetail | null)?.shifted?.map((c) => [c.clip.value, c.start, c.end, c.oldStart]));

describe("bk-sequence: a ripple track", () => {
  const ATTRS = `duration="12" step="0.5" snap="off"`;

  it("a new end shifts the clips after it, during the drag and in trim", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountPart(SHOTS, ATTRS), all = hear(el), way = dir === "ltr" ? 1 : -1, start = (v: string) => { const r = clip(el, v).getBoundingClientRect(); return dir === "ltr" ? r.left : r.right; };
      const before = ["s1", "s2", "s3", "w"].map(start);
      const x = await dragEdge(el, "s1", "end", 60 * way);
      expect(["s1", "s2", "s3", "w"].map(start).map((at, i) => Math.abs(at - before[i]))).toEqual([0, 60, 60, 0]);
      expect(clip(el, "s2").shadowRoot!.querySelector(".origin")).toBe(null);
      expect(shiftedOf(all, "preview").at(-1)).toEqual([["s2", 7, 12, 4], ["s3", 12, 15, 9]]);
      await release(x + 60 * way);
      expect(trims(all)).toEqual([["end", ["s1", 0, 7]]]);
      expect(shiftedOf(all, "trim")).toEqual([[["s2", 7, 12, 4], ["s3", 12, 15, 9]]]);
      // The app did not take the times: all clips are at their old places.
      expect(["s1", "s2", "s3"].map(start)).toEqual(before.slice(0, 3));
    }
  });

  it("the end stops at the shortest length, and Escape puts all clips back", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el), before = left(el, "s3"), width = scroller(el).scrollWidth;
    await dragEdge(el, "s2", "end", -300);
    expect(before - left(el, "s3")).toBe(90);
    await userEvent.keyboard("{Escape}"); await frames(2); await settled();
    expect(left(el, "s3")).toBe(before);
    expect(scroller(el).scrollWidth).toBe(width);
    expect(trims(all)).toEqual([]);
  });

  it("the last clip goes past the duration: the axis gets longer and scrolls on", async () => {
    const el = await mountPart(SHOTS, `${ATTRS} zoom="2"`), all = hear(el);
    el.zoom = 2.1; await settled();
    const edge = scroller(el).getBoundingClientRect().right, most = scroller(el).scrollWidth - scroller(el).clientWidth, x = await dragEdge(el, "s3", "end", 1);
    for (let i = 0; i < 30; i++) await pull(edge - 2);
    expect(scroller(el).scrollLeft).toBeGreaterThan(100);
    expect(edge).toBeGreaterThan(x);
    expect(labels(el).some((l) => Number(l!.split(":")[1]) > 14)).toBe(true);
    await release(edge - 2);
    const [[, last]] = trims(all) as [string, [string, number, number]][];
    expect(last[2]).toBeGreaterThan(16);
    expect(shiftedOf(all, "trim")).toEqual([[]]);
    // Without a new duration, the axis ends at the old one.
    expect(scroller(el).scrollLeft).toBe(most);
  });

  it("with uncontrolled, the element sets the clips and the duration", async () => {
    const el = await mountPart(SHOTS, `${ATTRS} uncontrolled`);
    await trim(el, "s2", "end", 40);
    expect(["s1", "s2", "s3"].map((v) => [clip(el, v).start, clip(el, v).end])).toEqual([[0, 4], [4, 11], [11, 14]]);
    expect(el.duration).toBe(14);
  });

  it("no clip moves, no start changes, and only one clip of the selection changes", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el);
    expect(edgeOf(el, "s2", "start")).toBe(null);
    await release((await drag(el, "s2", 60)) + 60);
    el.selection = ["s2", "s3"]; await settled();
    expect(el.moveSelection({ by: 1 })).toBe(false);
    expect(el.trimSelection("start", { by: 1 })).toBe(false);
    expect(el.trimSelection("end", { to: 10 })).toBe(true);
    expect(moves(all)).toEqual([]);
    expect(trims(all)).toEqual([["end", ["s2", 4, 10]]]);
    // With a clip of another track, the ripple clips stay.
    el.selection = ["s1", "w"]; await settled();
    el.moveSelection({ by: 1 });
    expect(moves(all)).toEqual([[["w", 2, 7, 1, 6]]]);
    // It takes no clip of another track.
    el.selection = ["w"]; await settled();
    expect(el.moveSelection({ track: "shots" })).toBe(false);
  });

  it("the end snaps to clips that stay, not to the clips that shift", async () => {
    const el = await mountPart(SHOTS, `duration="12" step="0.5"`), all = hear(el);
    const x = await dragEdge(el, "s1", "end", 36);
    expect(stopLine(el)).toBe(120);
    await pull(x + 100); // 9: the start of the last shot, which shifts
    expect(stopLine(el)).toBe(undefined);
    await pull(x + 160); // 12: the old end of the film
    expect(stopLine(el)).toBe(undefined);
    await release(x + 36);
    expect(trims(all)).toEqual([["end", ["s1", 0, 6]]]);
  });

  it("the keyboard trims the end and says what works", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el);
    expect(cell(el, "s1").getAttribute("aria-description")).toBe("Press Enter to trim the end.");
    await keys(el, "s1", "{Enter}");
    expect(await spoken()).toBe("Bridge picked up. Trim the end with Shift and the arrow keys. The clips after it follow. Press Enter to finish.");
    for (const key of ["{ArrowRight}", "{ArrowDown}", "{Alt>}{ArrowRight}{/Alt}"]) {
      await userEvent.keyboard(key);
      expect($(el, ".times").textContent).toBe("Only the end changes on this track. Use Shift and the arrow keys.");
    }
    await userEvent.keyboard("{Shift>}{PageUp}{ArrowRight}{/Shift}"); await settled();
    expect(await spoken()).toBe("0 seconds to 5.5 seconds.");
    await userEvent.keyboard("{Shift>}{Control>}{ArrowRight}{/Control}{/Shift}");
    expect(await spoken()).toBe("0 seconds to 6 seconds. At Hello.");
    await userEvent.keyboard("{Shift>}{Control>}{ArrowRight}{/Control}{/Shift}");
    expect(await spoken()).toBe("No target in this direction.");
    await userEvent.keyboard("{Enter}"); await settled();
    expect(trims(all)).toEqual([["end", ["s1", 0, 6]]]);
    expect(shiftedOf(all, "trim")[0]!.map((c) => c[1])).toEqual([6, 11]);
  });

  it("a click on the edge opens the menu, also for the last clip", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el);
    edgeOf(el, "s3", "end").click();
    const item = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>("bk-menu-item")].find((i) => i.textContent!.includes("One second later"));
    await expect.poll(() => item()?.checkVisibility()).toBe(true);
    item()!.click(); await settled();
    expect(trims(all)).toEqual([["end", ["s3", 9, 13]]]);
  });

  it("the app can change other clips during the drag", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el);
    const x = await dragEdge(el, "s1", "end", 40);
    Object.assign(clip(el, "w"), { start: 2, end: 5 });
    clip(el, "s3").end = 13; await settled();
    await release(x + 40);
    expect(shiftedOf(all, "trim")).toEqual([[["s2", 6, 11, 4], ["s3", 11, 15, 9]]]);
  });

  it("latest and the material still stop the end", async () => {
    const el = await mountPart(SHOTS, ATTRS), all = hear(el);
    clip(el, "s1").latest = 5; clip(el, "s2").roomAfter = 1.5; await settled();
    await trim(el, "s1", "end", 100);
    await trim(el, "s2", "end", 100);
    expect(trims(all)).toEqual([["end", ["s1", 0, 5]], ["end", ["s2", 4, 10.5]]]);
  });
});

describe("bk-sequence-clip: pictures", () => {
  /** A picture of one colour. */
  const picture = (colour: string, width = 40, height = 20) => { const c = Object.assign(document.createElement("canvas"), { width, height }), x = c.getContext("2d")!; x.fillStyle = colour; x.fillRect(0, 0, width, height); return c.toDataURL(); };
  const [red, green, blue] = ["#f00", "#0f0", "#00f"].map((c) => picture(c));
  async function clip(pictures: string[], end = 10, zoom = 1) {
    const el = await mount(`duration="90" zoom="${zoom}" uncontrolled`, `<bk-sequence-track label="Film" style="--bk-sequence-track-height: 51px"><bk-sequence-clip value="a" label="Bridge" start="0" end="${end}"></bk-sequence-clip></bk-sequence-track>`);
    const c = el.querySelector("bk-sequence-clip")!;
    c.pictures = pictures;
    await expect.poll(() => runs(c).length).toBeGreaterThan(0);
    await frames(3); await settled();
    return { el, c };
  }
  const runs = (c: BkSequenceClip) => [...c.shadowRoot!.querySelectorAll<HTMLElement>(".run")].map((r) => ({ src: [red, green, blue].findIndex((s) => getComputedStyle(r).backgroundImage.includes(s)), width: r.getBoundingClientRect().width }));

  it("one picture repeats over the whole length, in its own ratio", async () => {
    const { c } = await clip([red]);
    const row = c.shadowRoot!.querySelector(".pictures")!.getBoundingClientRect(), [run, ...more] = runs(c);
    expect(more).toEqual([]);
    expect(run.src).toBe(0);
    expect(run.width).toBeGreaterThanOrEqual(row.width);
    // The picture is twice as wide as high.
    expect(parseFloat(getComputedStyle(c.shadowRoot!.querySelector(".run")!).backgroundSize)).toBe(Math.round(row.height * 2));
  });

  it("several pictures spread over the length, and more have a place with a larger zoom", async () => {
    const { el, c } = await clip([red, green, blue], 4);
    expect(new Set(runs(c).map((r) => r.src)).size).toBeLessThan(3);
    el.zoom = 4;
    await settled(); await frames(3); await settled();
    expect(runs(c).map((r) => r.src)).toEqual([0, 1, 2]);
    // They fill the clip.
    expect(runs(c).reduce((sum, r) => sum + r.width, 0)).toBeGreaterThanOrEqual(c.shadowRoot!.querySelector(".pictures")!.clientWidth);
  });

  it("while an edge moves, each picture stays at its time", async () => {
    const { c } = await clip([red, green, blue], 12);
    c.setSequencePreview({ start: 8, end: 12 });
    await settled(); await frames(3); await settled();
    expect(runs(c).map((r) => r.src)).toEqual([2]);
    c.setSequencePreview(undefined);
    await settled(); await frames(3); await settled();
    expect(runs(c).map((r) => r.src)).toEqual([0, 1, 2]);
  });

  it("a narrow clip shows no name, and the name stays for assistive technology", async () => {
    const { el, c } = await clip([red], 1);
    const bar = c.shadowRoot!.querySelector(".bar")!;
    expect(getComputedStyle(bar).display).toBe("none");
    expect(c.shadowRoot!.querySelector("[role=gridcell]")!.getAttribute("aria-label")).toContain("Bridge");
    el.zoom = 3;
    await settled(); await frames(3); await settled();
    expect(getComputedStyle(bar).display).not.toBe("none");
  });

  it("without pictures, the clip has no row and its name again", async () => {
    const { c } = await clip([red], 1);
    c.pictures = [];
    await settled(); await frames(2);
    expect(c.shadowRoot!.querySelector(".pictures")).toBe(null);
    expect(getComputedStyle(c.shadowRoot!.querySelector(".bar")!).display).not.toBe("none");
  });
});
