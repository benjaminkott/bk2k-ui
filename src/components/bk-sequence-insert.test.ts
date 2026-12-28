// The clips with pictures, and new clips from outside. They are in a file of their own: the files run at the same time.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../testing.js";
import type { BkSequence, SequenceInsertDetail, SequenceMoveDetail, SequenceNewItem, SequenceReplaceDetail } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); });

/** 640 px wide; one second is 40 px at zoom 1. */
async function mount(attrs: string, content = "") {
  document.body.innerHTML = `<div style="width: 640px; --bk-sequence-second: 40px"><bk-sequence label="Song" ${attrs}>${content}</bk-sequence></div>`;
  const el = document.querySelector("bk-sequence")!;
  await settled();
  await frames();
  return el;
}
const $ = <T extends HTMLElement>(el: BkSequence, selector: string) => el.shadowRoot!.querySelector<T>(selector)!;
const scroller = (el: BkSequence) => $(el, ".scroller");
/** The middle of the line of the position, from the start edge of the view. */
const lineAt = (el: BkSequence) => { const r = $(el, ".position").getBoundingClientRect(), s = scroller(el).getBoundingClientRect(); return (r.left + r.right) / 2 - s.left; };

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

describe("bk-sequence: new clips from outside", () => {
  const TRACKS = `<bk-sequence-track value="words" label="Words" accept="words"><bk-sequence-clip value="w" label="Hello" kind="words" start="0" end="2"></bk-sequence-clip></bk-sequence-track>
    <bk-sequence-track value="film" label="Film" accept="picture"><bk-sequence-clip value="a" label="Bridge" kind="picture" start="0" end="3"></bk-sequence-clip><bk-sequence-clip value="b" label="Harbour" kind="picture" start="5" end="8"></bk-sequence-clip></bk-sequence-track>
    <bk-sequence-track value="sound" label="Sound" accept="sound"></bk-sequence-track>`;
  let items: SequenceNewItem[] = [];
  async function film(attrs = "", brought: SequenceNewItem[] = [{ kind: "picture", length: 2, label: "Pool" }], tracks = TRACKS) {
    const el = await mount(`duration="12" current-time="10" ${attrs}`, tracks), inserts: SequenceInsertDetail[] = [];
    items = brought;
    el.incoming = () => items;
    el.addEventListener("insert", (e) => inserts.push((e as CustomEvent<SequenceInsertDetail>).detail));
    return { el, inserts };
  }
  const track = (el: BkSequence, value: string) => el.querySelector<HTMLElement>(`bk-sequence-track[value=${value}]`)!;
  /** The x of a time, and the y of a track (`part` from its top to its bottom). */
  const at = (el: BkSequence, time: number, value: string, part = 0.5) => { const r = track(el, value).getBoundingClientRect(); return { clientX: scroller(el).getBoundingClientRect().left + lineAt(el) + (time - el.currentTime) * 40, clientY: r.top + r.height * part }; };
  const drag = async (el: BkSequence, type: string, point: { clientX: number; clientY: number }, init: DragEventInit = {}) => {
    const dataTransfer = init.dataTransfer ?? new DataTransfer(), e = new DragEvent(type, { ...point, bubbles: true, composed: true, cancelable: true, ...init, dataTransfer });
    scroller(el).dispatchEvent(e);
    await frames(2); await settled();
    return e;
  };
  const place = (el: BkSequence, value: string) => [...track(el, value).shadowRoot!.querySelectorAll<HTMLElement>(".place")];
  const spots = (d: SequenceInsertDetail) => d.items.map((p) => [p.item.label, p.start, p.end, p.track?.value]);

  it("a drag shows where it lands, and the drop fires one event with the places", async () => {
    const { el, inserts } = await film(), point = at(el, 3.5, "film");
    const over = await drag(el, "dragover", point);
    expect(over.defaultPrevented).toBe(true);
    const box = place(el, "film")[0].getBoundingClientRect(), bridge = el.querySelector("[value=a]")!.getBoundingClientRect();
    // It fits between the clips only at 3.
    expect(Math.abs(box.left - bridge.right)).toBeLessThanOrEqual(1);
    expect(Math.round(box.width)).toBe(80);
    const transfer = new DataTransfer();
    await drag(el, "drop", point, { dataTransfer: transfer });
    expect(inserts.map(spots)).toEqual([[["Pool", 3, 5, "film"]]]);
    expect(inserts[0].time).toBe(3.5);
    expect(inserts[0].transfer).toBe(transfer);
    expect(inserts[0].newTrack).toBe(undefined);
    expect(place(el, "film")).toEqual([]);
  });

  it("goes to the nearest free place that is long enough, also after the end", async () => {
    const { el, inserts } = await film("", [{ kind: "picture", length: 6 }]);
    await drag(el, "dragover", at(el, 4, "film"));
    await drag(el, "drop", at(el, 4, "film"));
    expect(inserts[0].items[0]).toMatchObject({ start: 8, end: 14 });
    expect(inserts[0].time).toBe(4);
  });

  it("goes to the track that takes the kind. Without one, the drag is refused", async () => {
    const { el, inserts } = await film("", [{ kind: "sound", length: 2, label: "Waves" }]);
    await drag(el, "dragover", at(el, 1, "words"));
    expect(place(el, "sound").length).toBe(1);
    await drag(el, "drop", at(el, 1, "words"));
    expect(spots(inserts[0])).toEqual([["Waves", 1, 3, "sound"]]);
    items = [{ kind: "model" }];
    const over = await drag(el, "dragover", at(el, 1, "words"));
    expect(over.dataTransfer!.dropEffect).toBe("none");
    await drag(el, "drop", at(el, 1, "words"));
    expect(inserts.length).toBe(1);
  });

  it("several items follow each other on their tracks, and an item without a length has no end", async () => {
    const { el, inserts } = await film("", [{ kind: "picture", length: 1, label: "A" }, { kind: "sound", length: 4, label: "S" }, { kind: "picture", label: "B" }]);
    await drag(el, "dragover", at(el, 8.05, "film"));
    expect(place(el, "film").length).toBe(2);
    await drag(el, "drop", at(el, 8.05, "film"));
    // It snaps to the end of the clip.
    expect(spots(inserts[0])).toEqual([["A", 8, 9, "film"], ["S", 8, 12, "sound"], ["B", 9, undefined, "film"]]);
  });

  it("an item with an `anchor` snaps with it, by drag and by keyboard", async () => {
    const { el, inserts } = await film(`step="0.1"`, [{ kind: "sound", length: 2, label: "Clack", anchor: 0.5 }]);
    el.querySelector<BkSequenceClip>("[value=a]")!.moments = [{ at: 1.5, label: "Lid closes" }];
    await settled();
    // The anchor is at 1.6, near the moment at 1.5. Alt switches the snapping off.
    await drag(el, "dragover", at(el, 1.1, "sound"));
    await drag(el, "drop", at(el, 1.1, "sound"));
    await drag(el, "dragover", at(el, 1.1, "sound"), { altKey: true });
    await drag(el, "drop", at(el, 1.1, "sound"), { altKey: true });
    el.pickUpItems(items);
    await userEvent.keyboard("{Control>}{ArrowLeft}{/Control}{Enter}");
    // From the position at 10, the anchor goes back to it from 10.5.
    expect(inserts.map((d) => d.items[0].start)).toEqual([1, 1.1, 9.5]);
  });

  it("an empty answer or no `incoming` leaves the drag to the page", async () => {
    const { el } = await film("", []);
    expect((await drag(el, "dragover", at(el, 4, "film"))).defaultPrevented).toBe(false);
    el.incoming = undefined;
    expect((await drag(el, "dragover", at(el, 4, "film"))).defaultPrevented).toBe(false);
  });

  it("the place goes away when the drag leaves, or sends nothing more", async () => {
    const { el } = await film(), point = at(el, 9, "film");
    await drag(el, "dragover", point);
    expect(place(el, "film").length).toBe(1);
    await drag(el, "dragleave", { clientX: 2000, clientY: point.clientY });
    expect(place(el, "film").length).toBe(0);
    await drag(el, "dragover", point);
    await expect.poll(() => place(el, "film").length, { timeout: 3000 }).toBe(0);
  });

  it("with `new-tracks`, the gaps ask for a new track, and a line shows it", async () => {
    const { el, inserts } = await film("new-tracks");
    const line = $(el, ".new-track");
    for (const [value, part, before] of [["words", 0.98, "film"], ["film", 0.02, "film"], ["words", 0.02, "words"], ["sound", 0.98, null]] as const) {
      const point = at(el, 1, value, part);
      await drag(el, "dragover", point);
      expect(getComputedStyle(line).display).not.toBe("none");
      expect(Math.abs(line.getBoundingClientRect().top - point.clientY)).toBeLessThan(4);
      await drag(el, "drop", point);
      const last = inserts.at(-1)!;
      expect(last.newTrack!.before?.value ?? null).toBe(before);
      expect(last.items[0]).toMatchObject({ start: 1, end: 3, track: undefined });
      expect(getComputedStyle(line).display).toBe("none");
    }
    // The middle of a track is the track.
    await drag(el, "dragover", at(el, 9, "film"));
    await drag(el, "drop", at(el, 9, "film"));
    expect(inserts.at(-1)!.newTrack).toBe(undefined);
  });

  it("with `new-tracks`, an item without a track gets one, also in a sequence without tracks", async () => {
    const { el, inserts } = await film("new-tracks", [{ kind: "model", length: 1 }], "");
    const box = scroller(el).getBoundingClientRect(), point = { clientX: box.left + 100, clientY: box.top + 60 };
    await drag(el, "dragover", point);
    await drag(el, "drop", point);
    expect(inserts[0].newTrack).toEqual({ before: null });
  });

  it("a clip that moves into a gap asks for a new track too", async () => {
    const { el } = await film("new-tracks"), moves: SequenceMoveDetail[] = [];
    el.addEventListener("move", (e) => moves.push((e as CustomEvent<SequenceMoveDetail>).detail));
    const clip = el.querySelector<HTMLElement>("[value=a]")!, r = clip.getBoundingClientRect(), y = r.top + r.height / 2, x = r.left + 60, to = track(el, "sound").getBoundingClientRect().bottom - 1;
    const send = (type: string, clientX: number, clientY: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 5, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
    send("pointerdown", x, y, clip.shadowRoot!.querySelector(".clip")!);
    send("pointermove", x + 10, y); send("pointermove", x + 40, to);
    await frames(3); await settled();
    expect(getComputedStyle($(el, ".new-track")).display).not.toBe("none");
    send("pointerup", x + 40, to);
    await frames(3);
    expect(moves.length).toBe(1);
    expect(moves[0].newTrack).toEqual({ before: null });
    expect(moves[0].clips[0]).toMatchObject({ start: 1, end: 4, track: track(el, "film") });
    // The keyboard: the gap above its own track.
    clip.focus();
    await userEvent.keyboard("{Enter}{ArrowUp}{Enter}");
    await frames(3);
    expect(moves[1].newTrack!.before!.value).toBe("film");
  });

  it("the keyboard picks up new items, leaves out taken places and gives the focus back", async () => {
    const { el, inserts } = await film(`step="1"`);
    document.body.insertAdjacentHTML("beforeend", `<button>Add</button>`);
    const button = document.querySelector<HTMLElement>("body > button")!;
    button.focus();
    expect(el.pickUpItems([{ kind: "picture", length: 2, label: "Pool" }])).toBe(true);
    expect($(el, ".holder").getAttribute("aria-label")).toBe("Place for Pool");
    expect(el.shadowRoot!.activeElement).toBe($(el, ".holder"));
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(place(el, "film")[0].classList.contains("held")).toBe(true);
    await userEvent.keyboard("{Enter}");
    await settled();
    // From 10 to 8, and then over the clip to 3.
    expect(spots(inserts[0])).toEqual([["Pool", 3, 5, "film"]]);
    expect(document.activeElement).toBe(button);
    el.pickUpItems([{ kind: "picture", length: 2 }]);
    await userEvent.keyboard("{Escape}");
    await settled();
    expect(inserts.length).toBe(1);
    expect(place(el, "film")).toEqual([]);
    expect(document.activeElement).toBe(button);
    expect(el.pickUpItems([{ kind: "model" }])).toBe(false);
  });

  it("picked-up items go to a new track with the arrow keys, or to the place of a click", async () => {
    const { el, inserts } = await film(`new-tracks step="1"`);
    el.pickUpItems([{ kind: "picture", length: 2 }]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await settled();
    expect(inserts[0].newTrack!.before!.value).toBe("sound");
    el.pickUpItems([{ kind: "picture", length: 2 }]);
    const { clientX, clientY } = at(el, 9, "film"), lane = track(el, "film").shadowRoot!.querySelector(".lane")!, box = lane.getBoundingClientRect();
    await userEvent.click(lane, { position: { x: clientX - box.left, y: clientY - box.top } });
    await settled();
    expect(spots(inserts[1])).toEqual([[undefined, 9, 11, "film"]]);
  });

  describe("onto a clip", () => {
    const OPEN = TRACKS.replaceAll(`kind="picture"`, `kind="picture" replaceable`);
    async function open(attrs = "", brought?: SequenceNewItem[], tracks = OPEN) {
      const { el, inserts } = await film(attrs, brought, tracks), replaced: SequenceReplaceDetail[] = [];
      el.addEventListener("replace", (e) => replaced.push((e as CustomEvent<SequenceReplaceDetail>).detail));
      return { el, inserts, replaced };
    }
    const mark = (el: BkSequence, value: string) => el.querySelector(`bk-sequence-clip[value=${value}]`)!.shadowRoot!.querySelector(".replace");

    it("the middle of a clip marks the clip, and the drop fires `replace`", async () => {
      const { el, inserts, replaced } = await open(), transfer = new DataTransfer();
      await drag(el, "dragover", at(el, 6.5, "film"));
      expect(mark(el, "b")!.textContent).toContain("Pool");
      expect(place(el, "film")).toEqual([]);
      await drag(el, "drop", at(el, 6.5, "film"), { dataTransfer: transfer });
      expect(replaced.map((d) => [d.item.label, d.clip.value, d.transfer === transfer])).toEqual([["Pool", "b", true]]);
      expect(inserts).toEqual([]);
      expect(mark(el, "b")).toBe(null);
    });

    it("near its ends and beside it, the item goes to a place, and a drag that leaves takes the mark away", async () => {
      const { el, inserts, replaced } = await open();
      await drag(el, "dragover", at(el, 6.5, "film"));
      await drag(el, "dragover", at(el, 5.2, "film"));
      expect(mark(el, "b")).toBe(null);
      expect(place(el, "film").length).toBe(1);
      await drag(el, "drop", at(el, 5.2, "film"));
      expect(spots(inserts[0])).toEqual([["Pool", 3, 5, "film"]]);
      await drag(el, "dragover", at(el, 6.5, "film"));
      await drag(el, "dragleave", { clientX: 0, clientY: 0 });
      expect(mark(el, "b")).toBe(null);
      expect(replaced).toEqual([]);
    });

    it("only one item of the kind of the clip replaces it, on a track that is not locked", async () => {
      const { el, inserts, replaced } = await open();
      const drop = async (time: number, value: string) => { await drag(el, "dragover", at(el, time, value)); await drag(el, "drop", at(el, time, value)); };
      items = [{ kind: "picture", length: 1 }, { kind: "picture", length: 1 }];
      await drop(6.5, "film");
      items = [{ kind: "sound", length: 1 }];
      await drop(6.5, "film");
      // Not `replaceable`.
      items = [{ kind: "words", length: 1 }];
      await drop(1, "words");
      expect(inserts.length).toBe(3);
      el.querySelector("bk-sequence-track[value=film]")!.toggleAttribute("locked", true);
      await settled();
      items = [{ kind: "picture", length: 1 }];
      await drop(6.5, "film");
      expect(replaced).toEqual([]);
    });

    it("a clip without a `kind` takes what its track accepts, and `cancel` refuses the item", async () => {
      const { el, replaced } = await open("", undefined, OPEN.replaceAll(`kind="picture"`, ""));
      el.addEventListener("replace", (e) => e.preventDefault());
      await drag(el, "dragover", at(el, 1.5, "film"));
      await drag(el, "drop", at(el, 1.5, "film"));
      expect(replaced.map((d) => d.clip.value)).toEqual(["a"]);
      expect(mark(el, "a")).toBe(null);
    });

    it("the keyboard goes to the clips with Shift and the arrow keys, and back to a place without it", async () => {
      const { el, inserts, replaced } = await open(`step="1"`);
      const item = { kind: "picture", length: 2, label: "Pool" };
      el.pickUpItems([item]);
      await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
      expect(mark(el, "b")!.classList.contains("held")).toBe(true);
      await userEvent.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}");
      expect([mark(el, "a") !== null, mark(el, "b")]).toEqual([true, null]);
      await userEvent.keyboard("{Enter}");
      expect(replaced.map((d) => [d.clip.value, d.transfer])).toEqual([["a", undefined]]);
      el.pickUpItems([item]);
      await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}{ArrowLeft}{Enter}");
      expect(inserts.map(spots)).toEqual([[["Pool", 3, 5, "film"]]]);
      expect(mark(el, "b")).toBe(null);
    });

    it("after a pick-up, a tap on the clip replaces it", async () => {
      const { el, inserts, replaced } = await open(`step="1"`);
      el.pickUpItems([{ kind: "picture", length: 2 }]);
      await userEvent.click(el.querySelector("bk-sequence-clip[value=b]")!);
      expect(replaced.map((d) => d.clip.value)).toEqual(["b"]);
      expect(inserts).toEqual([]);
    });
  });

  it("`insertItems()` inserts at the position, at a time, on a track or on a new one", async () => {
    const { el, inserts } = await film("new-tracks");
    const item = { kind: "picture", length: 1 };
    expect(el.insertItems([item])).toBe(true);
    el.insertItems([item], { to: 3.5, track: "film" });
    el.insertItems([item], { to: 1, before: "words" });
    expect(inserts.map((d) => [d.items[0].start, d.items[0].track?.value, d.newTrack?.before?.value])).toEqual([[10, "film", undefined], [3.5, "film", undefined], [1, undefined, "words"]]);
    expect(el.insertItems([item], { track: "none" })).toBe(false);
    el.addEventListener("insert", (e) => e.preventDefault());
    expect(el.insertItems([item])).toBe(false);
  });
});
