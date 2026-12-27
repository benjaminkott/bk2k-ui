// Groups of narrow clips. They are in a file of their own: the files run at the same time.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceMoveDetail } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); });

const clips = (id: string, from: number, count: number, length: number) => Array.from({ length: count }, (_, i) => `<bk-sequence-clip value="${id}${i}" label="${id} ${i}" kind="p" start="${from + i * length}" end="${from + (i + 1) * length}"></bk-sequence-clip>`).join("");
/** 640 px wide; one second is 40 px at zoom 1. Clips of 0.25 s are 10 px wide. */
async function mount(attrs = "gather") {
  document.body.innerHTML = `<div style="width: 640px; --bk-sequence-second: 40px; --bk-sequence-gather: 24px"><bk-sequence label="Film" duration="14" step="0.01" ${attrs}>
    <bk-sequence-track value="one" label="One">${clips("a", 0, 8, 0.25)}${clips("long", 2, 1, 3)}${clips("b", 5, 4, 0.25)}${clips("alone", 8, 1, 0.25)}</bk-sequence-track>
    <bk-sequence-track value="two" label="Two">${clips("c", 1, 1, 2)}</bk-sequence-track></bk-sequence></div>`;
  const el = document.querySelector("bk-sequence")!;
  await settled(); await frames(3); await settled();
  return el;
}
const clip = (el: BkSequence, value: string) => el.querySelector<BkSequenceClip>(`[value=${value}]`)!;
const shown = (el: BkSequence) => [...el.querySelectorAll<BkSequenceClip>("bk-sequence-clip")].filter((c) => c.checkVisibility()).map((c) => c.value);
const cell = (c: BkSequenceClip) => c.shadowRoot!.querySelector<HTMLElement>("[role=gridcell]")!;
const wait = async () => { await settled(); await frames(3); await settled(); };

describe("bk-sequence: groups of narrow clips", () => {
  it("narrow clips side by side show as one group with their number, only with `gather`", async () => {
    const el = await mount();
    expect(shown(el)).toEqual(["a0", "long0", "b0", "alone0", "c0"]);
    const group = clip(el, "a0"), box = group.getBoundingClientRect();
    expect(Math.round(box.width)).toBe(79);
    expect(cell(group).getAttribute("aria-label")).toMatch(/^8 clips, 0 seconds to 2 seconds/);
    expect(group.shadowRoot!.querySelector(".count")!.textContent).toBe("8");
    expect(group.shadowRoot!.querySelector("[part=edge]")).toBe(null);
    // The group of 40 px has no room for its name: it shows the number.
    expect(getComputedStyle(clip(el, "b0").shadowRoot!.querySelector(".count")!).display).toBe("block");
    el.gather = false;
    await wait();
    expect(shown(el).length).toBe(15);
    expect(cell(group).getAttribute("aria-label")).toContain("a 0");
  });

  it("a click selects the whole group, and a click with Ctrl removes it", async () => {
    const el = await mount();
    await userEvent.click(cell(clip(el, "b0")));
    expect(el.selection).toEqual(["b0", "b1", "b2", "b3"]);
    await settled();
    expect(cell(clip(el, "b0")).getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{Control>}");
    await userEvent.click(cell(clip(el, "c0")));
    await userEvent.click(cell(clip(el, "b0")));
    await userEvent.keyboard("{/Control}");
    expect(el.selection).toEqual(["c0"]);
    el.selection = ["b2"];
    await settled();
    expect(cell(clip(el, "b0")).className).toContain("partly");
    expect(cell(clip(el, "b0")).getAttribute("aria-selected")).toBe("false");
  });

  it("a double click or Enter zooms in until the clips are single", async () => {
    const el = await mount();
    await userEvent.dblClick(cell(clip(el, "b0")));
    await wait();
    expect(shown(el)).toContain("b3");
    expect(clip(el, "b0").getBoundingClientRect().width).toBeGreaterThanOrEqual(23);
    const view = el.getBoundingClientRect(), first = clip(el, "b0").getBoundingClientRect();
    expect(first.left).toBeGreaterThan(view.left);
    expect(first.right).toBeLessThan(view.right);
    el.fit();
    await wait();
    expect(shown(el)).not.toContain("b3");
    clip(el, "a0").focus();
    await userEvent.keyboard("{Enter}");
    await wait();
    expect(shown(el)).toContain("a7");
    expect(document.activeElement).toBe(clip(el, "a0"));
  });

  it("the arrow keys go from group to clip, and the focus goes into the group on a smaller zoom", async () => {
    const el = await mount();
    clip(el, "a0").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(clip(el, "long0"));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(clip(el, "b0"));
    expect(el.selection.length).toBe(4);
    el.zoom = 4;
    await wait();
    clip(el, "b2").focus();
    el.zoom = 1;
    await wait();
    expect(document.activeElement).toBe(clip(el, "b0"));
  });

  it("a drag moves the whole group", async () => {
    const el = await mount(), moves: SequenceMoveDetail[] = [];
    el.addEventListener("move", (e) => moves.push((e as CustomEvent<SequenceMoveDetail>).detail));
    const group = clip(el, "b0"), r = group.getBoundingClientRect(), y = r.top + 10;
    const send = (type: string, x: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 5, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
    send("pointerdown", r.left + 10, cell(group)); send("pointermove", r.left + 20); send("pointermove", r.left + 50);
    await frames(3); await settled();
    const now = group.getBoundingClientRect();
    expect(Math.round(now.left - r.left)).toBe(40);
    expect(Math.round(now.width)).toBe(Math.round(r.width));
    send("pointerup", r.left + 50);
    expect(moves[0].clips.map((c) => [c.clip.value, c.start])).toEqual([["b0", 6], ["b1", 6.25], ["b2", 6.5], ["b3", 6.75]]);
  });

  it("the rows of a group show the pictures of its clips", async () => {
    const el = await mount(), dot = (c: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="10" height="20"><rect width="10" height="20" fill="${c}"/></svg>`)}`;
    ["red", "blue"].forEach((c, i) => { for (const n of [0, 1]) clip(el, `b${i * 2 + n}`).pictures = [dot(c)]; });
    await expect.poll(async () => { await wait(); return [...clip(el, "b0").shadowRoot!.querySelectorAll<HTMLElement>(".run")].map((r) => /fill%3D%22(\w+)/.exec(getComputedStyle(r).backgroundImage)?.[1]); }).toEqual(expect.arrayContaining(["red", "blue"]));
  });
});
