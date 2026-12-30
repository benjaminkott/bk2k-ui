// The gaps between clips, and the tracks where a trim shifts the clips after it.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequencePreview, SequenceTrimDetail } from "./bk-sequence.js";
import { $, clip, dragEdge, hear, keys, left, middle, middleY, mountPart, moves, pull, release, shiftedOf, spoken, stopLine, to, trim, trims } from "../internal/sequence/test-utils.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-gap.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(async () => { document.body.replaceChildren(); document.documentElement.dir = ""; await userEvent.unhover(document.body); });

/** One second is 20 px. */
const GAPS = `<bk-sequence-track value="film" label="Film">
  <bk-sequence-clip value="a" label="Bridge" start="0" end="4"></bk-sequence-clip>
  <bk-sequence-gap start="4" end="9"><button>Close</button></bk-sequence-gap>
  <bk-sequence-clip value="b" label="Desk" start="9" end="12"></bk-sequence-clip>
  <bk-sequence-gap start="12" end="13"><button>Narrow</button></bk-sequence-gap>
  <bk-sequence-clip value="c" label="Lamp" start="13" end="16"></bk-sequence-clip>
</bk-sequence-track>`;
const ATTRS = `duration="24" step="0.5" snap="off"`;
const gapAt = (el: BkSequence, i = 0) => el.querySelectorAll("bk-sequence-gap")[i];
const opacity = (el: BkSequence) => getComputedStyle(gapAt(el).shadowRoot!.querySelector(".content")!).opacity;
const press = (target: Element, type: string, x: number) => target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));

describe("bk-sequence-gap", () => {
  it("is between the two clips, with the button in its middle, in both directions", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountPart(GAPS, ATTRS), box = gapAt(el).getBoundingClientRect(), a = clip(el, "a").getBoundingClientRect(), b = clip(el, "b").getBoundingClientRect();
      const [before, after] = dir === "ltr" ? [box.left - a.right, b.left - box.right] : [a.left - box.right, box.left - b.right];
      expect([before, after]).toEqual([1, 1]); // the hairline between two clips
      expect(box.height).toBe(gapAt(el).parentElement!.shadowRoot!.querySelector(".lane")!.clientHeight);
      expect(Math.abs(middle(gapAt(el).querySelector("button")!) - middle(gapAt(el)))).toBeLessThanOrEqual(0.5);
    }
  });

  it("a low track does not cut the button, and the background has the height of the clips", async () => {
    const el = await mountPart(GAPS, ATTRS), gap = gapAt(el), button = gap.querySelector("button")!;
    gap.parentElement!.style.setProperty("--bk-sequence-track-height", "28px");
    button.style.cssText = "box-sizing: border-box; block-size: 24px"; await frames(2);
    const box = button.getBoundingClientRect(), outer = gap.getBoundingClientRect(), one = clip(el, "a").getBoundingClientRect();
    expect([box.height, one.height]).toEqual([24, 19]);
    expect(box.top).toBeGreaterThanOrEqual(outer.top);
    expect(box.bottom).toBeLessThanOrEqual(outer.bottom);
    const style = getComputedStyle(gap);
    expect([style.backgroundClip, outer.top + parseFloat(style.paddingTop), outer.bottom - parseFloat(style.paddingBottom)]).toEqual(["content-box", one.top, one.bottom]);
  });

  it("the button shows under the pointer, with the focus, and always when marked", async () => {
    const el = await mountPart(GAPS, ATTRS), button = gapAt(el).querySelector("button")!;
    expect(opacity(el)).toBe("0");
    await userEvent.hover(gapAt(el));
    expect(opacity(el)).toBe("1");
    await userEvent.hover(clip(el, "a"));
    expect(opacity(el)).toBe("0");
    button.focus();
    expect(opacity(el)).toBe("1");
    button.blur();
    gapAt(el).marked = true; await settled();
    expect(opacity(el)).toBe("1");
  });

  it("a gap narrower than the button has none, until the user zooms in", async () => {
    const el = await mountPart(GAPS, ATTRS), button = gapAt(el, 1).querySelector("button")!;
    expect(button.checkVisibility()).toBe(false);
    el.zoom = 3; await settled(); await frames(2);
    expect(button.checkVisibility()).toBe(true);
  });

  it("beside the button the gap is an empty place of the lane, and the button keeps its press", async () => {
    const el = await mountPart(GAPS, ATTRS), button = gapAt(el).querySelector("button")!, x = middle(gapAt(el));
    let clicks = 0;
    button.addEventListener("click", () => clicks++);
    el.selection = ["a"]; await settled();
    await userEvent.click(button);
    expect([clicks, el.selection]).toEqual([1, ["a"]]);
    press(button, "pointerdown", x); await pull(x + 80);
    expect($(el, ".frame").classList.contains("shown")).toBe(false);
    await release(x + 80);
    const y = middleY(gapAt(el));
    gapAt(el).dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
    await to(x + 10, y); await to(x + 80, y);
    expect($(el, ".frame").classList.contains("shown")).toBe(true);
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: x + 80, clientY: y, pointerId: 77 })); await frames(2); await settled();
    expect(el.selection).toEqual(["b"]);
    await new Promise((done) => setTimeout(done, 20));
    gapAt(el).click();
    expect(el.selection).toEqual([]);
  });

  it("the edges of the selected clips beside a gap leave its button free", async () => {
    const el = await mountPart(GAPS, ATTRS), gap = gapAt(el), button = gap.querySelector("button")!;
    button.style.cssText = "inline-size: 28px; block-size: 28px; padding: 0; overflow: hidden";
    clip(el, "a").end = gap.start = 7; await settled(); // 40 px
    for (const selection of [["a"], ["b"], ["a", "b"]]) {
      el.selection = selection; await settled(); await frames();
      const box = button.getBoundingClientRect();
      expect(box.width).toBe(28);
      for (const x of [box.left + 1, box.right - 1]) expect(document.elementFromPoint(x, middleY(button)), selection.join()).toBe(button);
    }
  });

  it("hides the button while clips move", async () => {
    const el = await mountPart(GAPS, ATTRS);
    gapAt(el).marked = true; await settled();
    const x = await dragEdge(el, "a", "end", 20); await settled();
    expect(opacity(el)).toBe("0");
    await release(x + 20); await frames(2); await settled();
    expect(opacity(el)).toBe("1");
  });
});

/** A gap after "a". "p" is a pause in "b". */
const SHIFT = `<bk-sequence-track value="film" label="Film" accept="words" shifting>
  <bk-sequence-clip value="a" label="Bridge" kind="words" start="1" end="4"></bk-sequence-clip>
  <bk-sequence-clip value="b" label="Desk" kind="words" start="6" end="12"></bk-sequence-clip>
  <bk-sequence-clip value="p" label="Pause" within="b" start="8" end="10"></bk-sequence-clip>
  <bk-sequence-clip value="c" label="Lamp" kind="words" start="12" end="16"></bk-sequence-clip>
</bk-sequence-track>
<bk-sequence-track value="words" label="Words" accept="words"><bk-sequence-clip value="w" label="Hello" kind="words" start="1" end="6"></bk-sequence-clip></bk-sequence-track>`;
const times = (el: BkSequence) => ["a", "b", "p", "c"].map((v) => [clip(el, v).start, clip(el, v).end]);

describe("bk-sequence: a shifting track", () => {
  it("a shorter and a longer end shift the clips after it, during the drag and in trim", async () => {
    const el = await mountPart(SHIFT, ATTRS), all = hear(el), before = ["a", "b", "p", "c", "w"].map((v) => left(el, v));
    let x = await dragEdge(el, "a", "end", -40); await settled();
    expect(["a", "b", "p", "c", "w"].map((v, i) => left(el, v) - before[i])).toEqual([0, -40, -40, -40, 0]);
    expect(clip(el, "a").shadowRoot!.querySelector(".origin")).toBe(null);
    await release(x - 40);
    // Longer than the gap after it: it does not stop at the next clip.
    x = await dragEdge(el, "a", "end", 100);
    expect(shiftedOf(all, "preview").at(-1)).toEqual([["b", 11, 17, 6], ["p", 13, 15, 8], ["c", 17, 21, 12]]);
    await release(x + 100);
    expect(trims(all)).toEqual([["end", ["a", 1, 2]], ["end", ["a", 1, 9]]]);
    expect(shiftedOf(all, "trim")).toEqual([[["b", 4, 10, 6], ["p", 6, 8, 8], ["c", 10, 14, 12]], [["b", 11, 17, 6], ["p", 13, 15, 8], ["c", 17, 21, 12]]]);
  });

  it("a trim of the start keeps the clip in its place, and its parts go with the content", async () => {
    const el = await mountPart(SHIFT, `${ATTRS} uncontrolled`), all = hear(el);
    clip(el, "b").roomBefore = 3; await settled();
    await trim(el, "b", "start", 20);
    expect(trims(all)).toEqual([["start", ["b", 6, 11]]]);
    expect(times(el)).toEqual([[1, 4], [6, 11], [7, 9], [11, 15]]);
    // Longer: the clip before it does not stop it, the material does.
    await trim(el, "b", "start", -200);
    expect(times(el)).toEqual([[1, 4], [6, 14], [10, 12], [14, 18]]);
  });

  it("the pointer pulls a start at the time 0 back over the head, and on at the side of the window", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await mountPart(SHIFT, ATTRS), all = hear(el), way = dir === "ltr" ? -1 : 1, side = dir === "ltr" ? 2 : window.innerWidth - 2;
      Object.assign(clip(el, "a"), { start: 0, roomBefore: 30 }); await settled();
      if (dir === "rtl") el.parentElement!.style.marginInlineStart = "0";
      let x = await dragEdge(el, "a", "start", 60 * way); // the lane has no room there
      await release(x + 60 * way);
      expect(trims(all)).toEqual([["start", ["a", 0, 7]]]);
      x = await dragEdge(el, "a", "start", 60 * way);
      for (let i = 0; i < 60; i++) await pull(side);
      await release(side);
      // All the material, much more than the way of the pointer.
      expect(trims(all)[1]).toEqual(["start", ["a", 0, 34]]);
    }
  });

  it("the sound and the pictures of the clip go with its start", async () => {
    const el = await mountPart(SHIFT, ATTRS), one = clip(el, "c");
    one.innerHTML = `<div slot="media"></div>`; one.moments = [{ at: 1 }, { at: 3 }]; await settled();
    const media = one.shadowRoot!.querySelector<HTMLElement>("slot[name=media]")!, at = (name: string) => Number(media.style.getPropertyValue(`--_bk-sequence-clip-media-${name}`));
    const x = await dragEdge(el, "c", "start", 40); await settled();
    // 2 of 4 seconds are cut: the content starts one shown length before the clip.
    expect([at("at"), at("span")]).toEqual([-1, 2]);
    expect(one.shadowRoot!.querySelectorAll(".moment").length).toBe(1);
    await release(x + 40);
  });

  it("the start stops at the shortest length, at latest, and Escape puts all clips back", async () => {
    const el = await mountPart(SHIFT, ATTRS), all = hear(el), before = left(el, "c");
    await trim(el, "a", "start", 300);
    clip(el, "a").latest = 5; await settled();
    await dragEdge(el, "a", "start", -100);
    expect(stopLine(el)).toBe(100);
    await release(left(el, "a") - 100);
    expect(trims(all)).toEqual([["start", ["a", 1, 1.5]], ["start", ["a", 1, 5]]]);
    await dragEdge(el, "a", "end", -20);
    await userEvent.keyboard("{Escape}"); await frames(2); await settled();
    expect(left(el, "c")).toBe(before);
    expect(trims(all).length).toBe(2);
  });

  it("the clips still move, and a move shifts nothing", async () => {
    const el = await mountPart(SHIFT, ATTRS), all = hear(el);
    el.selection = ["a"]; await settled();
    expect(el.moveSelection({ by: 9 })).toBe(true);
    expect(moves(all)).toEqual([[["a", 3, 6, 1, 4]]]); // it stops at the next clip
    expect(shiftedOf(all, "move")).toEqual([undefined]);
  });

  it("trimSelection changes one clip of the track, and a clip of another track with it", async () => {
    const el = await mountPart(SHIFT, `${ATTRS} uncontrolled`), all = hear(el);
    el.selection = ["a", "b", "w"]; await settled();
    expect(el.trimSelection("end", { by: -1 })).toBe(true);
    expect(trims(all)).toEqual([["end", ["a", 1, 3], ["w", 1, 5]]]);
    expect(times(el)).toEqual([[1, 3], [5, 11], [7, 9], [11, 15]]);
    el.selection = ["c"]; await settled();
    el.trimSelection("end", { by: 20 });
    expect([clip(el, "c").end, el.duration]).toEqual([35, 35]);
    // The start to a time: all before it goes.
    el.trimSelection("start", { to: 13 });
    expect([clip(el, "c").start, clip(el, "c").end]).toEqual([11, 33]);
  });

  it("the keyboard moves, or trims both edges and shifts", async () => {
    const el = await mountPart(SHIFT, ATTRS), all = hear(el), before = left(el, "b");
    await keys(el, "a", "{Enter}{Shift>}{ArrowRight}{/Shift}");
    expect(await spoken()).toBe("1 second to 4.5 seconds.");
    expect(left(el, "b") - before).toBe(10);
    await userEvent.keyboard("{Enter}"); await frames(2); await settled();
    await keys(el, "a", "{Enter}{Alt>}{ArrowRight}{/Alt}{Enter}"); await frames(2); await settled();
    await keys(el, "a", "{Enter}{ArrowRight}{Enter}");
    expect(trims(all)).toEqual([["end", ["a", 1, 4.5]], ["start", ["a", 1, 3.5]]]);
    expect(shiftedOf(all, "trim").map((s) => s!.map((c) => c[1]))).toEqual([[6.5, 8.5, 12.5], [5.5, 7.5, 11.5]]);
    expect(moves(all)).toEqual([[["a", 1.5, 4.5, 1, 4]]]);
  });

  it("preview names the edge, for the pointer and the keyboard, and none for a move", async () => {
    const el = await mountPart(SHIFT, ATTRS), all = hear(el);
    const last = () => { const { type, edge } = all.filter((e) => e.type === "preview" && e.detail).at(-1)!.detail as SequencePreview; return [type, edge]; };
    for (const [edge, by] of [["start", 20], ["end", -20]] as const) {
      const x = await dragEdge(el, "b", edge, by);
      expect(last()).toEqual(["trim", edge]);
      await release(x + by);
    }
    for (const [key, edge] of [["Alt", "start"], ["Shift", "end"]]) {
      await keys(el, "a", `{Enter}{${key}>}{ArrowRight}{/${key}}`); await frames(2);
      expect(last()).toEqual(["trim", edge]);
      await userEvent.keyboard("{Escape}"); await frames(2);
    }
    await keys(el, "a", "{Enter}{ArrowRight}"); await frames(2);
    expect(last()).toEqual(["move", undefined]);
    await userEvent.keyboard("{Escape}");
  });

  it("a trim of a pause shifts nothing", async () => {
    const el = await mountPart(SHIFT, ATTRS), all: SequenceTrimDetail[] = [];
    el.addEventListener("trim", (e) => all.push((e as CustomEvent<SequenceTrimDetail>).detail));
    el.selection = ["p"]; await settled();
    expect(el.trimSelection("end", { by: 1 })).toBe(true);
    expect(all.map((d) => [d.clips[0].start, d.clips[0].end, d.shifted])).toEqual([[8, 11, undefined]]);
  });

  it("the edge snaps to clips that stay, not to the clips that shift", async () => {
    const el = await mountPart(SHIFT, `duration="24" step="0.5"`);
    const x = await dragEdge(el, "a", "end", 38); // 5.9: near "w" (6), and near the old start of "b"
    expect(stopLine(el)).toBe(120);
    await pull(x + 158); // 11.9: the old end of "b"
    expect(stopLine(el)).toBe(undefined);
    await release(x);
  });
});
