// A part of the tests of bk-sequence. They are in several files, which run at the same time.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequencePreview } from "./bk-sequence.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import { $, handle, scroller, press, clip, cell, mountEdit, hear, moves, left, drag, pull, release, spoken, trims, keys, edgeOf, dragEdge, trim } from "../internal/sequence/test-utils.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); document.documentElement.dir = ""; });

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
      const start = box.left + parseFloat(grip.left) + parseFloat(grip.marginLeft) - outer, name = clip(el, "a").shadowRoot!.querySelector(".label")!.getBoundingClientRect().left - outer;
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
    await expect.poll(() => items().some((i) => i.disabled)).toBe(false);
    await userEvent.click(items()[4]); await expect.poll(() => items()[0].checkVisibility()).toBe(false); await settled(); await frames(2);
    expect(trims(all)).toEqual([["end", ["a", 1, 5]]]);
    // At the position already, and the menu told the page no `select`.
    await open();
    await expect.poll(() => items()[4].disabled).toBe(true);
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
