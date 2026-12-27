// A part of the tests of bk-sequence: clips in another clip, moments and the anchor.
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { settled } from "../testing.js";
import type { BkSequence, SequenceMoveDetail } from "./bk-sequence.js";
import type { BkAudioWaveform } from "./bk-audio-waveform.js";
import "./bk-audio-waveform.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import { cell, clip, drag, dragEdge, drop, hear, keys, left, mountPart, moves, over, release, shiftedOf, spoken, stopLine, trim, trims } from "../internal/sequence/test-utils.js";
import { bendAt, fadeGain, fitFades, trimFades } from "../internal/sequence-fades.js";
import type { SequenceFadeDetail } from "./bk-sequence-clip.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";

afterEach(() => { document.body.replaceChildren(); document.documentElement.dir = ""; });

/** One second is 20 px. */
const MUSIC = `
  <bk-sequence-track value="one" label="One" accept="sound">
    <bk-sequence-clip value="p" within="m" label="Pause" start="4" end="6"></bk-sequence-clip>
    <bk-sequence-clip value="q" within="m" label="Break" start="8" end="9"></bk-sequence-clip>
    <bk-sequence-clip value="m" kind="sound" label="Music" start="2" end="12"></bk-sequence-clip>
    <bk-sequence-clip value="n" kind="sound" label="Next" start="15" end="18"></bk-sequence-clip>
  </bk-sequence-track>
  <bk-sequence-track value="two" label="Two" accept="sound"></bk-sequence-track>`;
const music = (attrs = "") => mountPart(MUSIC, `duration="25" step="0.5" snap="off" ${attrs}`);
const times = (el: BkSequence, ...values: string[]) => values.map((v) => [clip(el, v).start, clip(el, v).end]);

describe("bk-sequence: clips in a clip", () => {
  it("a part moves in its clip, and stops at its edge and at another part", async () => {
    const el = await music(), all = hear(el);
    await release((await drag(el, "p", 20)) + 20);
    await release((await drag(el, "p", 200)) + 200);
    await release((await drag(el, "p", -200)) - 200);
    expect(moves(all)).toEqual([[["p", 5, 7, 4, 6]], [["p", 6, 8, 4, 6]], [["p", 2, 4, 4, 6]]]);
  });

  it("the edges of a part stop at the outer clip and at another part", async () => {
    const el = await music(), all = hear(el);
    await trim(el, "p", "start", -200);
    await trim(el, "p", "end", 200);
    expect(trims(all)).toEqual([["start", ["p", 2, 6]], ["end", ["p", 4, 8]]]);
  });

  it("the outer clip takes its parts with it, and they do not stop it", async () => {
    const el = await music("uncontrolled"), all = hear(el);
    await release((await drag(el, "m", 200)) + 200);
    expect(moves(all)).toEqual([[["m", 5, 15, 2, 12], ["p", 7, 9, 4, 6], ["q", 11, 12, 8, 9]]]);
    expect(times(el, "m", "p", "q", "n")).toEqual([[5, 15], [7, 9], [11, 12], [15, 18]]);
    expect(await spoken()).toBe("Music moved to 5 seconds.");
  });

  it("a fixed part goes with its clip too", async () => {
    const el = await music("uncontrolled");
    clip(el, "p").fixed = true;
    await settled();
    await release((await drag(el, "m", 20)) + 20);
    expect(times(el, "m", "p")).toEqual([[3, 13], [5, 7]]);
  });

  it("goes to another track only with its clip", async () => {
    const el = await music("uncontrolled"), all = hear(el);
    await drop(await over(el, "p", "two", 0));
    expect(moves(all)).toEqual([]);
    await drop(await over(el, "m", "two", 0));
    const { clips } = all.find((e) => e.type === "move")!.detail as SequenceMoveDetail;
    expect(clips.map((c) => [c.clip.value, c.track.value])).toEqual([["m", "two"], ["p", "two"], ["q", "two"]]);
    expect(clip(el, "p").parentElement).toBe(clip(el, "m").parentElement);
  });

  it("the edges of the outer clip stop at its parts, and the parts stay", async () => {
    const el = await music("uncontrolled"), all = hear(el);
    await trim(el, "m", "end", -200);
    await trim(el, "m", "start", 200);
    expect(trims(all)).toEqual([["end", ["m", 2, 9]], ["start", ["m", 4, 9]]]);
    expect(times(el, "p", "q")).toEqual([[4, 6], [8, 9]]);
  });

  it("with the clip and a part selected, a move counts each part once and a trim changes one of them", async () => {
    const el = await music(`uncontrolled`), all = hear(el);
    el.selection = ["m", "p"];
    await settled();
    expect(el.moveSelection({ by: 1 })).toBe(true);
    expect(moves(all)).toEqual([[["p", 5, 7, 4, 6], ["m", 3, 13, 2, 12], ["q", 9, 10, 8, 9]].sort((a, b) => ["m", "p", "q"].indexOf(a[0] as string) - ["m", "p", "q"].indexOf(b[0] as string))]);
    await release((await dragEdge(el, "p", "end", 20)) + 20);
    expect(trims(all)).toEqual([["end", ["p", 5, 8]]]);
  });

  it("the keyboard moves and trims a part, and says what stops it", async () => {
    const el = await music(), all = hear(el);
    expect(cell(el, "p").getAttribute("aria-label")).toBe("Pause, in Music, 4 seconds to 6 seconds, length 2 seconds");
    await keys(el, "p", "{Enter}{PageDown}{PageDown}{PageDown}");
    expect(await spoken()).toBe("Stops at Music.");
    await userEvent.keyboard("{Enter}");
    await keys(el, "p", "{Enter}{Shift>}{ArrowRight}{/Shift}{Enter}");
    expect(moves(all)).toEqual([[["p", 2, 4, 4, 6]]]);
    expect(trims(all)).toEqual([["end", ["p", 4, 6.5]]]);
  });

  it("a trim by keyboard of the outer clip leaves the parts", async () => {
    const el = await music("uncontrolled"), all = hear(el), at = left(el, "p");
    await keys(el, "m", "{Enter}{Shift>}{ArrowRight}{/Shift}");
    expect(left(el, "p")).toBe(at);
    await userEvent.keyboard("{Enter}");
    expect(trims(all)).toEqual([["end", ["m", 2, 12.5]]]);
  });

  it("on a ripple track, a part moves, and the end of its clip shifts only the clips after it", async () => {
    const el = await music(), all = hear(el);
    (clip(el, "m").parentElement as HTMLElement).setAttribute("ripple", "");
    await settled();
    await release((await drag(el, "p", 20)) + 20);
    expect(moves(all)).toEqual([[["p", 5, 7, 4, 6]]]);
    await trim(el, "m", "end", 20);
    expect(shiftedOf(all, "trim")).toEqual([[["n", 16, 19, 15]]]);
  });

  it("a part of an unknown clip is a usual clip", async () => {
    const el = await music(), all = hear(el);
    clip(el, "p").within = "x";
    clip(el, "m").remove();
    await settled();
    await release((await drag(el, "p", -100)) - 100);
    expect(moves(all)).toEqual([[["p", 0, 2, 4, 6]]]);
  });

  it("lies on its clip, also when the clip is selected", async () => {
    const el = await music();
    el.selection = ["m"];
    await settled();
    const box = clip(el, "p").getBoundingClientRect(), outer = clip(el, "m").getBoundingClientRect();
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(clip(el, "p"));
    expect([box.top - outer.top, outer.bottom - box.bottom]).toEqual([1, 1]);
  });

  it("shows as a fade down and up in the colour of its clip, without a box and a text", async () => {
    const el = await music(), pause = clip(el, "p"), path = () => pause.shadowRoot!.querySelector(".curve path")!.getAttribute("d");
    expect(path()).toBe("M0 0L0 100H100L100 0");
    Object.assign(pause, { fadeIn: 0.5, fadeOut: 1 });
    clip(el, "m").tone = "info";
    await settled();
    expect(path()).toBe("M0 0L25 100H50L100 0");
    const base = getComputedStyle(cell(el, "p")), curve = getComputedStyle(pause.shadowRoot!.querySelector(".curve")!);
    expect([base.borderTopWidth, base.backgroundColor, getComputedStyle(pause).backgroundColor]).toEqual(["0px", "rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"]);
    expect(pause.shadowRoot!.querySelector(".label")!.checkVisibility()).toBe(false);
    expect(cell(el, "p").title).toBe("Pause");
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = "var(--bk-info-solid)";
    expect(curve.stroke).toBe(getComputedStyle(probe).color);
  });

  it("goes into the group of its clip", async () => {
    const el = await mountPart(`<bk-sequence-track label="One">
      <bk-sequence-clip value="a" label="A" start="0" end="1"></bk-sequence-clip><bk-sequence-clip value="b" label="B" start="1" end="2"></bk-sequence-clip>
      <bk-sequence-clip value="p" within="a" label="Pause" start="0.2" end="0.6"></bk-sequence-clip></bk-sequence-track>`, `duration="25" gather`);
    expect(cell(el, "a").getAttribute("aria-label")).toContain("2 clips");
    expect(clip(el, "p").getBoundingClientRect().width).toBe(0);
  });
});

describe("bk-sequence: moments and the anchor", () => {
  const FILM = `
    <bk-sequence-track value="shots" label="Shots"><bk-sequence-clip value="s" label="Box" start="2" end="12"></bk-sequence-clip></bk-sequence-track>
    <bk-sequence-track value="sounds" label="Sounds"><bk-sequence-clip value="c" label="Clack" start="15" end="18" anchor="1"></bk-sequence-clip></bk-sequence-track>`;
  const film = async (snap = "on") => {
    const el = await mountPart(FILM, `duration="25" step="0.1" snap="${snap}"`);
    clip(el, "s").moments = [{ at: 4.5, label: "Lid closes" }, { at: 8, weak: true }, { at: 30, label: "Outside" }];
    await settled();
    return el;
  };
  const lines = (el: BkSequence, value = "s") => [...clip(el, value).shadowRoot!.querySelectorAll<HTMLElement>(".moment")];
  const at = (el: BkSequence, line: HTMLElement) => { const r = line.getBoundingClientRect(); return (r.left + r.right) / 2 - left(el, "s"); };

  it("shows the moments in the clip at their times, with their names", async () => {
    const el = await film();
    expect(lines(el).map((l) => [at(el, l), l.title, l.classList.contains("weak")])).toEqual([[90, "Lid closes", false], [160, "", true]]);
    expect(cell(el, "s").getAttribute("aria-description")).toBe("Press Enter to move or trim. Moments: Lid closes (6.5 seconds).");
  });

  it("the moments end below the name, at each height of a track", async () => {
    const el = await film(), track = clip(el, "s").parentElement!, name = clip(el, "s").shadowRoot!.querySelector(".label")!;
    for (const size of ["sm", "md"]) {
      track.setAttribute("size", size);
      await settled();
      const [line] = lines(el), text = document.createRange();
      text.selectNodeContents(name);
      expect(line.getBoundingClientRect().bottom - parseFloat(getComputedStyle(line, "::after").height)).toBeGreaterThanOrEqual(Math.floor(text.getBoundingClientRect().bottom) - 1);
    }
  });

  it("a clip with an anchor snaps with it, and the moment shows larger", async () => {
    const el = await film(), all = hear(el);
    // The anchor goes from 16 s to 6.6 s, near the moment at 6.5 s.
    const x = await drag(el, "c", -188);
    expect(lines(el).map((l) => l.classList.contains("hit"))).toEqual([true, false]);
    expect(stopLine(el)).toBe(130);
    await release(x - 188);
    expect(moves(all)).toEqual([[["c", 5.5, 8.5, 15, 18]]]);
    expect(lines(el).some((l) => l.classList.contains("hit"))).toBe(false);
  });

  it("without an anchor, the ends snap to the moment. With snapping off, nothing does", async () => {
    const el = await film(), all = hear(el);
    clip(el, "c").anchor = undefined;
    await settled();
    await release((await drag(el, "c", -168)) - 168);
    el.snap = "off";
    await release((await drag(el, "c", -168)) - 168);
    expect(moves(all)).toEqual([[["c", 6.5, 9.5, 15, 18]], [["c", 6.6, 9.6, 15, 18]]]);
  });

  it("the keyboard goes to the moment with Ctrl and says its name", async () => {
    const el = await film(), all = hear(el);
    await keys(el, "c", "{Enter}{Control>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Control}");
    expect(await spoken()).toBe("5.5 seconds to 8.5 seconds. At Lid closes.");
    await userEvent.keyboard("{Enter}");
    expect(moves(all)).toEqual([[["c", 5.5, 8.5, 15, 18]]]);
  });

  it("the moments keep their times while the user trims the start", async () => {
    const el = await film("off"), [line] = lines(el), before = line.getBoundingClientRect().left;
    const x = await dragEdge(el, "s", "start", 40);
    expect(lines(el)[0].getBoundingClientRect().left).toBe(before);
    await release(x + 40);
  });

  it("a press on a moment drags its clip", async () => {
    const el = await film("off"), all = hear(el), [line] = lines(el), x = line.getBoundingClientRect().left;
    line.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 5, pointerId: 77, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: x + 5, clientY: 5, pointerId: 77 }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: x + 20, clientY: 5, pointerId: 77 }));
    await release(x + 20);
    expect(moves(all)).toEqual([[["s", 3, 13, 2, 12]]]);
  });
});

describe("bk-sequence: a sound in a clip", () => {
  it("the wave fills the clip behind the name, and shows through a pause", async () => {
    const el = await music(), song = clip(el, "m"), wave = document.createElement("bk-audio-waveform") as BkAudioWaveform;
    Object.assign(wave, { slot: "media", variant: "wave", duration: 10, peaks: Array.from({ length: 1000 }, (_, i) => (i % 50 < 10 ? 1 : 0.3)) });
    song.append(wave);
    await settled(el);
    const box = song.shadowRoot!.querySelector(".clip")!, plot = wave.shadowRoot!.querySelector(".plot")!.getBoundingClientRect();
    expect(plot.height).toBe(box.clientHeight);
    expect(plot.width).toBe(box.clientWidth);
    const label = song.shadowRoot!.querySelector(".label")!.getBoundingClientRect();
    expect(song.shadowRoot!.elementFromPoint(label.x + 2, label.y + label.height / 2)?.closest(".bar")).toBeTruthy();
    const silence = getComputedStyle(clip(el, "p").shadowRoot!.querySelector(".silence")!).fill;
    expect(silence).toMatch(/\/ 0\.\d+\)$/);
  });

  const sound = async (el: BkSequence, value: string) => {
    const wave = Object.assign(document.createElement("bk-audio-waveform") as BkAudioWaveform, { slot: "media", variant: "wave", duration: 3, peaks: Array.from({ length: 300 }, (_, i) => (i > 40 && i < 80 ? 1 : 0.1)) });
    clip(el, value).append(wave);
    await settled(el);
    return () => { const r = wave.getBoundingClientRect(); return [r.left, r.right].map((x) => Math.round(x * 10) / 10); };
  };

  it("the wave keeps its scale and its time while the user trims an edge", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      const el = await music(), box = await sound(el, "n"), before = box();
      for (const edge of ["start", "end"] as const) for (const dx of [20, -20]) {
        const x = await dragEdge(el, "n", edge, dx);
        expect(cell(el, "n").getBoundingClientRect().width).not.toBe(before[1] - before[0]);
        expect(box().map((v, i) => Math.abs(v - before[i]) <= 0.2)).toEqual([true, true]);
        window.dispatchEvent(new PointerEvent("pointercancel", { clientX: x + dx, clientY: 5, pointerId: 77 }));
        await settled();
      }
    }
  });

  it("a short sound shows its whole wave and no name, and a name lets the wave through", async () => {
    const el = await music(), box = await sound(el, "n"), song = clip(el, "n"), bar = () => song.shadowRoot!.querySelector<HTMLElement>(".bar")!;
    expect(getComputedStyle(bar()).display).toBe("flex");
    // The name is readable over the full wave, in each tone and theme.
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const paint = (colour: string) => { canvas.fillStyle = colour; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const light = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      for (const tone of ["neutral", "accent", "info", "success", "warning", "danger", "attention"] as const) {
        song.tone = tone;
        await settled(el);
        const colour = (name: string) => { const i = document.createElement("i"); i.style.color = `var(--_bk-sequence-${name})`; bar().append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
        const wave = light(paint(colour("clip-solid"))), { backgroundColor, backgroundImage } = getComputedStyle(bar());
        paint(backgroundColor);
        const plate = light(paint(backgroundImage.match(/(color|rgba?|oklch)\([^)]+\)/)![0]));
        // The place of the wave is visible in the plate.
        paint(colour("track-surface"));
        expect(Math.abs(plate - light(paint(colour("clip-soft")))), `${theme} ${tone}: ${wave}`).toBeGreaterThan(0.005);
        const [low, high] = [plate, light(paint(colour("clip-text")))].sort((a, b) => a - b);
        expect((high + 0.05) / (low + 0.05), `${theme} ${tone}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    delete document.documentElement.dataset.theme;
    song.end = 16;
    await settled(el);
    await expect.poll(() => getComputedStyle(bar()).display).toBe("none");
    expect(box()[1] - box()[0]).toBe(cell(el, "n").clientWidth);
    expect(cell(el, "n").getAttribute("aria-label")).toContain("Next");
  });
});

describe("bk-sequence: fades", () => {
  const grip = (el: BkSequence, value: string, name: string) => clip(el, value).shadowRoot!.querySelector<HTMLElement>(`[data-fade=${name}]`)!;
  /** The middle of the dot of a grip, from the start of its clip. */
  const dot = (el: BkSequence, value: string, name: string) => {
    const g = grip(el, value, name), r = g.getBoundingClientRect(), at = parseFloat(getComputedStyle(g, "::after").insetInlineStart), size = parseFloat(getComputedStyle(g, "::after").inlineSize);
    return r.left + at + size / 2 - left(el, value);
  };
  const pull = async (el: HTMLElement, dx: number, dy = 0, end = "pointerup") => {
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const fire = (type: string, target: EventTarget, px: number, py: number) => target.dispatchEvent(new PointerEvent(type, { clientX: px, clientY: py, pointerId: 77, button: 0, bubbles: true, composed: true, cancelable: true }));
    fire("pointerdown", el, x, y);
    fire("pointermove", window, x + dx, y + dy);
    await settled();
    if (end) fire(end, window, x + dx, y + dy);
    await settled();
  };
  const hearFades = (el: BkSequence) => { const all: SequenceFadeDetail[] = []; el.addEventListener("fade", (e) => all.push((e as CustomEvent<SequenceFadeDetail>).detail)); return all; };
  const chosen = async (value: string, attrs = "uncontrolled") => {
    const el = await music(attrs);
    Object.assign(clip(el, "p"), { fadeIn: 0.5, fadeOut: 0.5 });
    el.selection = [value];
    await settled();
    return el;
  };
  const path = (el: BkSequence, value = "p") => clip(el, value).shadowRoot!.querySelector(".curve path")!.getAttribute("d");

  it("a bend is louder or quieter in the middle, and the grip finds it again", () => {
    expect([fadeGain(0), fadeGain(0.3), fadeGain(1)]).toEqual([0, 0.3, 1]);
    expect(fadeGain(0.5, 1)).toBeGreaterThan(0.8);
    expect(fadeGain(0.5, -1)).toBeLessThan(0.1);
    for (const bend of [-1, -0.4, 0, 0.25, 1]) expect(bendAt(fadeGain(0.5, bend))).toBeCloseTo(bend, 5);
  });

  it("two fades that are too long meet and never cross", async () => {
    const none = { fadeInBend: 0, fadeOutBend: 0 };
    expect(fitFades({ fadeIn: 3, fadeOut: 1, ...none }, 2)).toMatchObject({ fadeIn: 1.5, fadeOut: 0.5 });
    const el = await chosen("p");
    Object.assign(clip(el, "p"), { fadeIn: 3, fadeOut: 1 });
    await settled();
    expect(path(el)).toBe("M0 0L75 100H75L100 0");
  });

  it("a trim of a pause leaves its silence, until the end takes it along", async () => {
    const fades = { fadeIn: 1, fadeOut: 1, fadeInBend: 0, fadeOutBend: 0 }, old = { start: 4, end: 8 };
    expect(trimFades(fades, old, { start: 4, end: 7.5 })).toMatchObject({ fadeIn: 1, fadeOut: 0.5 });
    expect(trimFades(fades, old, { start: 4, end: 6 })).toMatchObject({ fadeIn: 1, fadeOut: 0 });
    expect(trimFades(fades, old, { start: 4, end: 4.5 })).toMatchObject({ fadeIn: 0.5, fadeOut: 0 });
    expect(trimFades(fades, old, { start: 2, end: 8 })).toMatchObject({ fadeIn: 3, fadeOut: 1 });
    const el = await chosen("p"), details: { fadeIn?: number; fadeOut?: number }[] = [];
    el.addEventListener("trim", (e) => details.push(...(e as CustomEvent<{ clips: { fadeIn?: number; fadeOut?: number }[] }>).detail.clips));
    await trim(el, "p", "end", 20);
    const pause = clip(el, "p");
    expect([pause.start, pause.end, pause.fadeIn, pause.fadeOut]).toEqual([4, 7, 0.5, 1.5]);
    expect(details).toMatchObject([{ fadeIn: 0.5, fadeOut: 1.5 }]);
  });

  it("the lower ends set the silence, each one alone", async () => {
    const el = await chosen("p"), all = hearFades(el), pause = clip(el, "p");
    // The clip is one hairline shorter than its time.
    expect(Math.abs(dot(el, "p", "fadeIn") - 10)).toBeLessThanOrEqual(1);
    expect(Math.abs(dot(el, "p", "fadeOut") - 30)).toBeLessThanOrEqual(1);
    await pull(grip(el, "p", "fadeIn"), 10);
    expect([pause.start, pause.end, pause.fadeIn, pause.fadeOut]).toEqual([4, 6, 1, 0.5]);
    // It stops at the other end of the silence.
    await pull(grip(el, "p", "fadeIn"), 200);
    expect([pause.fadeIn, pause.fadeOut]).toEqual([1.5, 0.5]);
    await pull(grip(el, "p", "fadeOut"), 100);
    expect(pause.fadeOut).toBe(0);
    expect(all.map((d) => [d.fadeIn, d.fadeOut])).toEqual([[1, 0.5], [1.5, 0.5], [1.5, 0]]);
    expect(all[0].clip).toBe(pause);
  });

  it("the middle of a line bends it to a curve", async () => {
    const el = await music("uncontrolled"), pause = clip(el, "p");
    Object.assign(pause, { start: 4, end: 7.5, fadeIn: 2 });
    el.selection = ["p"];
    await settled();
    const ring = grip(el, "p", "fadeInBend"), height = cell(el, "p").clientHeight;
    expect(ring.checkVisibility()).toBe(true);
    await pull(ring, 0, height * 0.3);
    expect(pause.fadeInBend).toBeLessThan(-0.4);
    expect(path(el)!.split("L").length).toBeGreaterThan(20);
    await pull(grip(el, "p", "fadeInBend"), 0, -height);
    expect(pause.fadeInBend).toBe(1);
    // The way up bends in both directions too, also a short one.
    Object.assign(pause, { fadeOut: 1.1 });
    await settled();
    const up = () => grip(el, "p", "fadeOutBend");
    expect(up().checkVisibility()).toBe(true);
    await pull(up(), 0, height * 0.3);
    expect(pause.fadeOutBend).toBeLessThan(-0.4);
    await pull(up(), 0, -height * 0.6);
    expect(pause.fadeOutBend).toBeGreaterThan(0.4);
    // A line without the room has no ring.
    pause.fadeIn = 0.5;
    await settled();
    expect(grip(el, "p", "fadeInBend").checkVisibility()).toBe(false);
  });

  it("Escape, or an app that cancels, keeps the fades", async () => {
    const el = await chosen("p"), all = hearFades(el), before = path(el);
    await pull(grip(el, "p", "fadeIn"), 10, 0, "");
    expect(path(el)).not.toBe(before);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    await settled();
    expect([path(el), all.length]).toEqual([before, 0]);
    el.addEventListener("fade", (e) => e.preventDefault());
    await pull(grip(el, "p", "fadeIn"), 10);
    expect([path(el), clip(el, "p").fadeIn]).toEqual([before, 0.5]);
  });

  it("a controlled app sets the fades itself", async () => {
    const el = await chosen("p", ""), all = hearFades(el);
    await pull(grip(el, "p", "fadeOut"), -5);
    expect(all).toHaveLength(1);
    expect(clip(el, "p").fadeOut).toBe(0.5);
  });

  it("the keys change a grip, and the clip and the sequence do not take them", async () => {
    const el = await chosen("p"), pause = clip(el, "p"), moved = hear(el), end = grip(el, "p", "fadeOut");
    end.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(pause.fadeOut).toBe(0);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(pause.fadeOut).toBe(1);
    await userEvent.keyboard("{End}");
    expect([pause.fadeOut, end.getAttribute("aria-valuenow"), end.getAttribute("aria-label")]).toEqual([1.5, "1.5", "Fade from silence"]);
    expect(end.getAttribute("aria-valuetext")).toContain("1.5");
    expect(clip(el, "p").shadowRoot!.activeElement).toBe(end);
    expect([moves(moved), trims(moved)]).toEqual([[], []]);
  });

  it("another clip has grips only with fadeable, while it is selected and free", async () => {
    const el = await chosen("m"), song = clip(el, "m"), shown = () => song.shadowRoot!.querySelectorAll("[role=slider]").length;
    expect(shown()).toBe(0);
    song.fadeable = true;
    await settled();
    expect(shown()).toBe(2);
    await pull(grip(el, "m", "fadeIn"), 40);
    expect([song.start, song.fadeIn]).toEqual([2, 2]);
    expect(shown()).toBe(3);
    expect(path(el, "m")).toBe("M0 100L20 0H100L100 100");
    song.fixed = true;
    await settled();
    expect(shown()).toBe(0);
    song.fixed = false;
    el.selection = [];
    await settled();
    expect(shown()).toBe(0);
  });
});
