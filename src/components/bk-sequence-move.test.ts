// A part of the tests of bk-sequence. They are in several files, which run at the same time.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceMoveDetail, SequencePreview, SequenceSelectDetail } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import { $, scroller, views, clip, cell, mountEdit, hear, moves, middle, left, drag, pull, release, spoken, trims, keys, edgeOf, trim, mountRows, track, middleY, to, lift, drop, dropAt, over, places } from "../internal/sequence/test-utils.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); document.documentElement.dir = ""; });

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
    const y = middleY(track(el, end[1]));
    dropAt(y);
    await to(x + 5, y);
    await to(at(el, end[0]), y);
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

  /** What a press takes there: the clip, and its edge. */
  const at = (el: BkSequence, x: number) => {
    const y = middleY(clip(el, "a")), found = document.elementFromPoint(x, y) as HTMLElement | null;
    return [found?.getAttribute("value") ?? found?.localName, found?.shadowRoot?.elementFromPoint(x, y)?.getAttribute("data-edge") ?? ""];
  };

  it("each side of a cut takes the edge of its own clip, whichever clip is selected, also right to left", async () => {
    for (const dir of ["ltr", "rtl"]) for (const selection of [["a"], ["b"], ["a", "b"], []]) {
      document.documentElement.dir = dir;
      const el = await mountEdit(), way = dir === "ltr" ? 1 : -1;
      Object.assign(clip(el, "b"), { start: 3, end: 5 }); el.selection = selection; await settled(); await frames();
      // The pixel 0 is the first one of the clip "b". The pixel -1 is the hairline between the two clips.
      const box = clip(el, "b").getBoundingClientRect(), pixel = (n: number) => (way > 0 ? box.left + n : box.right - 1 - n), name = `${dir} ${selection}`;
      for (const n of [0, 3, 7]) expect(at(el, pixel(n)), `${name}, pixel ${n}`).toEqual(["b", "start"]);
      for (const n of [-2, -5, -8]) expect(at(el, pixel(n)), `${name}, pixel ${n}`).toEqual(["a", "end"]);
      if (selection.length) expect(at(el, pixel(-1))[1], `${name}, the hairline`).not.toBe("");
    }
  });

  it("an edge of a selected clip takes the free time, and the missing part from its own inside", async () => {
    const el = await mountEdit();
    const size = async (start: number, end: number) => {
      Object.assign(clip(el, "b"), { start, end }); await settled();
      const edge = edgeOf(el, "a", "end").getBoundingClientRect(), right = clip(el, "a").getBoundingClientRect().right;
      return [Math.round(edge.right - right), Math.round(right - edge.left)];
    };
    el.selection = ["a"]; await settled();
    // One second is 40 px, and the hairline between two clips is one px of the free time.
    expect(await size(6, 8)).toEqual([16, 8]);
    expect(await size(3, 5)).toEqual([1, 23]);
    expect(await size(3, 3.4)).toEqual([1, 23]);
    expect(await size(3.1, 3.5)).toEqual([5, 19]);
    expect(await size(3.4, 5)).toEqual([16, 8]);
    el.selection = ["a", "b"]; await settled();
    expect(await size(3, 5)).toEqual([1, 23]);
    expect(await size(3.4, 5)).toEqual([9, 15]);
    // A short clip between two others: a third for each edge, and a third to move it.
    el.selection = ["a"]; Object.assign(clip(el, "a"), { start: 2.25, end: 3 }); await settled();
    expect(await size(3, 5)).toEqual([1, 10]);
  });

  it("on touch the edge reaches over a neighbour, which has no edge there, and leaves it its own target", async () => {
    const el = await mountEdit();
    el.selection = ["a"]; Object.assign(clip(el, "b"), { start: 3, end: 5 }); await settled();
    const rules = clip(el, "a").shadowRoot!.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules]).filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText.includes("coarse"));
    expect(rules.length).toBeGreaterThan(0);
    const media = rules.map((rule) => rule.media.mediaText);
    for (const rule of rules) rule.media.mediaText = "all";
    try {
      const size = () => { const edge = edgeOf(el, "a", "end").getBoundingClientRect(), right = clip(el, "a").getBoundingClientRect().right; return [Math.round(edge.right - right), Math.round(right - edge.left)]; };
      expect(getComputedStyle(edgeOf(el, "b", "start")).display).toBe("none");
      expect(size()).toEqual([16, 8]);
      clip(el, "b").end = 3.8; await settled();
      expect(size()).toEqual([9, 15]);
    } finally { rules.forEach((rule, i) => { rule.media.mediaText = media[i]; }); }
  });

  it("the grip of an edge keeps its place at a cut", async () => {
    const el = await mountEdit(), grip = () => { const edge = edgeOf(el, "a", "end"), box = edge.getBoundingClientRect(); return clip(el, "a").getBoundingClientRect().right - box.left - parseFloat(getComputedStyle(edge, "::after").left) - parseFloat(getComputedStyle(edge, "::after").marginLeft); };
    el.selection = ["a"]; await settled();
    const before = grip();
    Object.assign(clip(el, "b"), { start: 3, end: 5 }); await settled();
    expect(before).toBe(4);
    expect(grip()).toBe(4);
  });
});
