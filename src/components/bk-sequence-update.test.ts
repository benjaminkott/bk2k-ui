// A part of the tests of bk-sequence: an update touches only what the change needs.
import { afterEach, describe, expect, it, vi } from "vitest";
import { settled } from "../testing.js";
import { cell, clip, mountPart } from "../internal/sequence/test-utils.js";
import { BkSequenceClip } from "./bk-sequence-clip.js";
import "./bk-sequence-gap.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });

const ROWS = `
  <bk-sequence-track value="top" label="Top" pinned><bk-sequence-clip value="t" label="Title" start="0" end="4"></bk-sequence-clip></bk-sequence-track>
  <bk-sequence-track value="one" label="One" pinned>
    <bk-sequence-clip value="a" label="Bridge" start="0" end="4"></bk-sequence-clip>
    <bk-sequence-clip value="b" label="Desk" start="6" end="10"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two"><bk-sequence-clip value="c" label="Street" start="0" end="4"></bk-sequence-clip></bk-sequence-track>`;
const mount = async (attrs = "") => { const el = await mountPart(ROWS, `duration="25" step="0.5" ${attrs}`); await frames(); return el; };
const frames = async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); await settled(); };
const track = (el: Element, value: string) => el.querySelector<HTMLElement>(`bk-sequence-track[value="${value}"]`)!;
const top = (el: HTMLElement) => parseFloat(getComputedStyle(el).insetBlockStart);
/** The values of the clips that get their state. */
const synced = () => {
  const values: string[] = [], original = BkSequenceClip.prototype.setSequenceState;
  vi.spyOn(BkSequenceClip.prototype, "setSequenceState").mockImplementation(function (this: BkSequenceClip, state) { values.push(this.value); original.call(this, state); });
  return values;
};

describe("bk-sequence: updates", () => {
  it("a zoom gives no clip a state, and reads the scroll place only after a write", async () => {
    const el = await mount(), values = synced();
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get"), scroll = vi.spyOn(Element.prototype, "scrollLeft", "get");
    el.zoom = 1.1;
    await el.updateComplete;
    expect(values).toEqual([]);
    expect(height).not.toHaveBeenCalled();
    expect(scroll.mock.calls.length).toBeLessThanOrEqual(2);
  });

  it("a zoom that makes groups gives the clips of that row their state", async () => {
    const el = await mount("gather");
    el.zoom = 0.02;
    await settled();
    expect(cell(el, "a").classList.contains("group")).toBe(true);
    el.zoom = 1;
    await settled();
    expect(cell(el, "a").classList.contains("group")).toBe(false);
  });

  it("a clip that changes updates its own row", async () => {
    const el = await mount(), values = synced();
    clip(el, "b").end = 12;
    await settled();
    expect([...new Set(values)]).toEqual(["a", "b"]);
    expect(cell(el, "b").ariaLabel).toContain("12 seconds");
  });

  it("a clip that goes to another track updates both rows", async () => {
    const el = await mount();
    track(el, "two").toggleAttribute("locked", true);
    await settled();
    track(el, "two").append(clip(el, "b"));
    await settled();
    expect(cell(el, "b").getAttribute("aria-readonly")).toBe("true");
  });

  it("the tab stop moves to another row when its clip goes", async () => {
    const el = await mount();
    expect(cell(el, "t").tabIndex).toBe(0);
    clip(el, "t").remove();
    await settled();
    expect(cell(el, "a").tabIndex).toBe(0);
  });

  it("another format of the time changes the words of all clips", async () => {
    const el = await mount();
    el.format = (time) => `${time} beats`;
    await settled();
    expect(cell(el, "c").ariaLabel).toContain("4 beats");
  });

  it("a pinned track follows the height of the one above it", async () => {
    const el = await mount(), before = top(track(el, "one"));
    track(el, "top").style.setProperty("--bk-sequence-track-height", "100px");
    await frames();
    const taller = top(track(el, "one"));
    expect(taller).toBe(before + track(el, "top").offsetHeight - (before - top(track(el, "top"))));
    expect(taller).toBeGreaterThan(before);
    track(el, "top").removeAttribute("pinned");
    await frames();
    expect(top(track(el, "one"))).toBe(top0(el));
  });

  it("keeps the scroll place when the element leaves the page and comes back", async () => {
    const el = await mount("zoom=\"8\""), scroller = el.shadowRoot!.querySelector(".scroller")!;
    scroller.scrollLeft = 300;
    await frames();
    const parent = el.parentElement!;
    el.remove();
    parent.append(el);
    el.zoom = 8.001;
    await frames();
    expect(Math.abs(scroller.scrollLeft - 300)).toBeLessThan(3);
  });
});

describe("bk-sequence: clips far from the view", () => {
  const LONG = `<bk-sequence-track value="one" label="One">
    ${Array.from({ length: 40 }, (_, i) => `<bk-sequence-clip value="c${i}" label="Clip ${i}" start="${i * 10}" end="${i * 10 + 8}"></bk-sequence-clip><bk-sequence-gap start="${i * 10 + 8}" end="${i * 10 + 10}"></bk-sequence-gap>`).join("")}</bk-sequence-track>`;
  const long = async () => { const el = await mountPart(LONG, `duration="400" step="0.5"`); await frames(); return el; };
  const skips = (el: Element) => getComputedStyle(el).contentVisibility === "auto";

  it("the browser leaves out their content, and nothing cuts a clip in the view", async () => {
    const el = await long(), gaps = [...el.querySelectorAll("bk-sequence-gap")];
    expect([skips(clip(el, "c0")), skips(gaps[0]), skips(clip(el, "c39")), skips(gaps[39])]).toEqual([false, false, true, true]);
  });

  it("a scroll brings them back", async () => {
    const el = await long(), scroller = el.shadowRoot!.querySelector(".scroller")!;
    scroller.scrollLeft = scroller.scrollWidth;
    await frames();
    expect([skips(clip(el, "c0")), skips(clip(el, "c39"))]).toEqual([true, false]);
  });

  it("they have a name and take the focus", async () => {
    const el = await long(), far = cell(el, "c39");
    expect(far.ariaLabel).toContain("Clip 39");
    clip(el, "c39").focus();
    await frames();
    expect(clip(el, "c39").matches(":focus-within")).toBe(true);
    expect(skips(clip(el, "c39"))).toBe(false);
  });

  it("a clip that moves into the view from far away is whole", async () => {
    const el = await long(), far = clip(el, "c39");
    far.setSequencePreview({ start: 2, end: 10 });
    expect(skips(far)).toBe(false);
    far.setSequencePreview(undefined);
    expect(skips(far)).toBe(true);
  });
});

/** The place directly below the ruler. */
const top0 = (el: HTMLElement) => el.shadowRoot!.querySelector<HTMLElement>(".ruler")!.offsetHeight;
