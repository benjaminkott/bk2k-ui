import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { isEditableEvent } from "../shortcuts.js";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceSelectDetail } from "./bk-sequence.js";
import type { BkSequenceTrack } from "./bk-sequence-track.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import { mount, $, handle, scroller, labels, lineAt, log, views, point, wheel, press, mountFilm, clip, cell, mountEdit, hear, moves, left, drag, pull, release, spoken, trims, keys, edgeOf, dragEdge, trim, places, LIMITS, SHOTS, mountPart, stopLine, shiftedOf } from "../internal/sequence/test-utils.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); document.documentElement.dir = ""; });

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

  it("only the names at the start of the view can slide: each one is a layer of the browser", async () => {
    const el = await mountFilm();
    const sticky = () => [...el.querySelectorAll("bk-sequence-clip")].filter((c) => getComputedStyle(c.shadowRoot!.querySelector(".bar")!).position === "sticky");
    const view = scroller(el).getBoundingClientRect(), edge = view.left + 112;
    for (const left of [0, 400, 1200]) {
      scroller(el).scrollLeft = left;
      await frames(2);
      const slides = sticky();
      for (const c of el.querySelectorAll("bk-sequence-clip")) {
        const box = c.getBoundingClientRect();
        if (box.left < edge && box.right > edge) expect(slides, c.value).toContain(c);
        if (box.left > edge + view.width / 2 || box.right < edge - view.width / 2) expect(slides, c.value).not.toContain(c);
      }
    }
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

  it("the label names the head of a track, also when it shows only an icon", async () => {
    const el = await mount(`duration="20"`, `
      <bk-sequence-track label="Pictures" locked><b slot="start">i</b><span slot="heading"></span></bk-sequence-track>
      <bk-sequence-track label="Sound"><b slot="heading">Rename</b></bk-sequence-track>
      <bk-sequence-track label="Words"></bk-sequence-track>
      <bk-sequence-track><b slot="heading">Marks</b></bk-sequence-track>`);
    const heads = [...el.querySelectorAll("bk-sequence-track")].map((track) => track.shadowRoot!.querySelector("[role=rowheader]")!);
    // Without aria-label, the content is the name.
    expect(heads.map((head) => head.getAttribute("aria-label"))).toEqual(["Pictures, locked", "Sound", null, null]);
    expect(heads[2].textContent).toContain("Words");
    el.querySelector("bk-sequence-track")!.muted = true; await settled();
    expect(heads[0].getAttribute("aria-label")).toBe("Pictures, locked, muted");
  });

  it("a hidden track says hidden, not muted, and shows its clips weak", async () => {
    const el = await mountFilm(), track = el.querySelector<BkSequenceTrack>(`[value="words"]`)!, name = () => track.shadowRoot!.querySelector("[role=rowheader]")!.textContent!.trim();
    track.muted = false; track.locked = false; await settled();
    expect(cell(el, "d").classList.contains("muted")).toBe(false);
    track.invisible = true; await settled();
    expect(name()).toBe("Words, hidden");
    expect(cell(el, "d").classList.contains("muted")).toBe(true);
    track.muted = true; await settled();
    expect(name()).toBe("Words, muted, hidden");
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
    // Shift+Space selects a clip. The position is a slider, and a slider does not use Space.
    expect(seen).toEqual([false, true, true, false, false, true]);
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
