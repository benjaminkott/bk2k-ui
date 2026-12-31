import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-audio-level.js";
import "./bk-audio-player.js";
import "./bk-audio-recorder.js";
import "./bk-audio-waveform.js";
import type { BkAudioLevel } from "./bk-audio-level.js";
import type { BkAudioPlayer } from "./bk-audio-player.js";
import type { BkAudioRecorder } from "./bk-audio-recorder.js";
import type { BkAudioWaveform } from "./bk-audio-waveform.js";
import { audioClock, toBars, toMeans } from "../internal/audio.js";
import { demoPeaks, demoSound } from "../stories/audio.js";
import { settled } from "../testing.js";

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
async function mount<T extends HTMLElement>(markup: string, set: (el: T) => void = () => {}): Promise<T> {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<T>("bk-audio-waveform, bk-audio-level, bk-audio-player, bk-audio-recorder")!;
  set(el);
  await settled(host);
  await frame();
  return el;
}
const $ = (el: Element, s: string) => el.shadowRoot!.querySelector<HTMLElement>(s)!;
const count = (el: Element, s: string) => ($(el, s).getAttribute("d") ?? "").split("M").length - 1;
const heights = (el: Element) => [...($(el, ".bars").getAttribute("d") ?? "").matchAll(/v([\d.]+)/g)].map((m) => +m[1]);
afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

describe("audio helpers", () => {
  it("a bar shows the loudest value of its part", () => {
    expect(toBars([0, 1, 0, 0, 0.5, 0], 3)).toEqual([1, 0, 0.5]);
    expect(toBars([0.2, 0.8], 4)).toEqual([0.2, 0.2, 0.8, 0.8]);
    expect(toBars([0.2, 0.8], 4, 4)).toEqual([0.2, 0.8]);
    expect(toBars([], 4)).toEqual([]);
  });
  it("a column of a wave shows the average of its part, never more than its peak", () => {
    expect(toMeans([1, 0, 0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], 2)).toEqual([1 / 6, 0.5]);
    const values = [0.1, 0.9, 0.2, 0.8, 0.3, 0.7], means = toMeans(values, 6);
    expect(means.every((v, i) => v <= values[i])).toBe(true);
    expect(toMeans([], 4)).toEqual([]);
  });
  it("a short sound has tenths of a second, a long one minutes", () => {
    expect(audioClock("en", 0.4, 1.4)).toBe("0.4 / 1.4s");
    expect(audioClock("de", 0.4, 1.4)).toContain("0,4 / 1,4");
    expect(audioClock("en", 12, 90)).toBe("0:12 / 1:30");
    expect(audioClock("en", 12, 3700)).toBe("0:12 / 1:01:40");
  });
});

describe("bk-audio-waveform", () => {
  it("a wave has at least one column for each px and shows a gap in the sound as a thin line", async () => {
    // Ten seconds with 100 values each. The sixth second is silent.
    const peaks = Array.from({ length: 1000 }, (_, i) => (i >= 500 && i < 600 ? 0 : i % 50 < 10 ? 1 : 0.4));
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform variant="wave" duration="10"></bk-audio-waveform>`, (w) => { w.peaks = peaks; });
    // The columns go in powers of two. The positions here are px of the 400 px.
    const tops = (s: string) => [...$(el, s).getAttribute("d")!.matchAll(/L([\d.]+) (-[\d.]+)/g)].map((m) => [(+m[1] * 400) / 512, -m[2]]);
    const peak = tops(".peak").slice(0, 512), body = tops(".bars").slice(0, 512);
    expect(peak).toHaveLength(512);
    expect(peak.filter(([x]) => x > 201 && x < 239).every(([, y]) => y === 0.01)).toBe(true);
    expect(peak.filter(([x]) => x < 199).every(([, y]) => y > 0.4)).toBe(true);
    expect(body.every(([, y], i) => y <= peak[i][1])).toBe(true);
    // The shape has the size of the plot, and nothing draws a stroke at its scale.
    const box = $(el, ".peak").getBoundingClientRect(), plot = $(el, ".plot").getBoundingClientRect();
    expect(box.width).toBeCloseTo(plot.width, 0);
    expect(box.height).toBeCloseTo(plot.height, 0);
    // A zoom changes the width on each frame: it writes nothing.
    let writes = 0;
    const observer = new MutationObserver((records) => { writes += records.length; });
    observer.observe(el.shadowRoot!, { attributes: true, childList: true, subtree: true });
    for (const width of [410, 440, 500]) { el.parentElement!.style.width = `${width}px`; await frame(); }
    observer.disconnect();
    expect(writes).toBe(0);
    expect($(el, ".peak").getBoundingClientRect().width).toBeCloseTo(500, 0);
    el.seekable = true;
    await settled(el.parentElement!);
    expect(getComputedStyle($(el, ".bars")).stroke).toBe("none");
    expect($(el, ".bars").getAttribute("d")).toBeTruthy();
  });

  it("a wave wider than its values only scales, and new values draw it again", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform variant="wave" duration="1"></bk-audio-waveform>`, (w) => { w.peaks = [0.2, 1, 0.5]; });
    const before = $(el, ".peak").getAttribute("d");
    el.parentElement!.style.width = "800px";
    await frame(); await frame();
    expect($(el, ".peak").getAttribute("d")).toBe(before);
    expect($(el, ".peak").getBoundingClientRect().width).toBeCloseTo(800, 0);
    el.peaks = [1, 0, 0];
    await settled(el.parentElement!);
    expect($(el, ".peak").getAttribute("d")).not.toBe(before);
    el.variant = "bars";
    await settled(el.parentElement!);
    expect(count(el, ".bars")).toBeGreaterThan(50);
  });

  it("draws bars from peaks, also from pairs, and dots without peaks", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform label="Take" duration="2"></bk-audio-waveform>`);
    expect(count(el, ".bars")).toBe(0);
    expect(count(el, ".dots")).toBeGreaterThan(50);
    expect($(el, "[role=img]").getAttribute("aria-label")).toBe("Take. No sound");
    el.peaks = [0, [-1, 0.5]];
    await el.updateComplete;
    expect(count(el, ".dots")).toBe(0);
    const h = heights(el);
    expect(h[0]).toBe(0);
    expect(h.at(-1)).toBeGreaterThan(20);
    expect($(el, "[role=img]").getAttribute("aria-label")).toBe("Take. 2 seconds");
    el.peaks = undefined;
    await el.updateComplete;
    expect(count(el, ".bars")).toBe(0);
  });

  it("live: push() draws in the next frame and does not render", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform live></bk-audio-waveform>`);
    const render = vi.spyOn(el as unknown as { render(): unknown }, "render");
    // With 30 values in a second, three values are one bar.
    for (let i = 0; i < 30; i++) el.push(0.5);
    await frame();
    expect(count(el, ".bars")).toBe(10);
    expect(render).not.toHaveBeenCalled();
    expect(el.samples.length).toBe(30);
    el.clear();
    await el.updateComplete;
    expect(el.samples.length).toBe(0);
    expect(count(el, ".bars")).toBe(0);
  });

  it("live: with a duration the picture fills from the start", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform live duration="2" rate="10"></bk-audio-waveform>`);
    el.push(...Array(10).fill(0.5));
    await frame();
    const bars = count(el, ".bars"), dots = count(el, ".dots");
    expect(Math.abs(bars - dots)).toBeLessThanOrEqual(1);
    expect($(el, ".bars").getAttribute("d")!.startsWith("M1 ") || parseFloat($(el, ".bars").getAttribute("d")!.slice(1)) < 5).toBe(true);
  });

  it("seekable: a slider with keys, in both writing directions", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform seekable duration="2" label="Take"></bk-audio-waveform>`, (e) => { e.peaks = demoPeaks(); });
    const slider = $(el, "[role=slider]");
    const events: string[] = [];
    for (const t of ["input", "change"]) el.addEventListener(t, () => events.push(t));
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(el.currentTime).toBeCloseTo(0.1);
    expect(events).toEqual(["input", "change"]);
    expect(slider.getAttribute("aria-valuetext")).toBe("0.1 seconds of 2 seconds");
    await userEvent.keyboard("{End}");
    expect(el.currentTime).toBe(2);
    el.parentElement!.dir = "rtl";
    await userEvent.keyboard("{ArrowRight}");
    expect(el.currentTime).toBeCloseTo(1.9);
    await userEvent.keyboard("{Home}");
    expect(el.currentTime).toBe(0);
  });

  it("seekable: the pointer sets the position, and Escape brings it back", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform seekable duration="2"></bk-audio-waveform>`, (e) => { e.currentTime = 0.5; });
    const slider = $(el, "[role=slider]"), box = slider.getBoundingClientRect();
    const at = (type: string, share: number) => new PointerEvent(type, { bubbles: true, composed: true, button: 0, pointerId: 77, clientX: box.left + box.width * share });
    slider.dispatchEvent(at("pointerdown", 0.5));
    expect(el.currentTime).toBeCloseTo(1);
    expect(el.seeking).toBe(true);
    window.dispatchEvent(at("pointermove", 0.75));
    expect(el.currentTime).toBeCloseTo(1.5);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(el.currentTime).toBe(0.5);
    expect(el.seeking).toBe(false);
  });

  it("currentTime moves the position without a render and stays in the sound", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform duration="2" current-time="0.5"></bk-audio-waveform>`);
    expect(el.currentTime).toBe(0.5);
    const render = vi.spyOn(el as unknown as { render(): unknown }, "render");
    el.currentTime = 1;
    await frame();
    expect($(el, ".plot").style.getPropertyValue("--_bk-audio-waveform-p")).toBe("50%");
    expect(render).not.toHaveBeenCalled();
    el.currentTime = 9;
    expect(el.currentTime).toBe(2);
  });

  it("the labels of marks never cover each other and stay inside", async () => {
    const el = await mount<BkAudioWaveform>(`<bk-audio-waveform duration="2" label="Take"></bk-audio-waveform>`, (e) => {
      e.marks = [{ from: 1.9, label: "Cut off here" }, { from: 0.4, to: 1.1, label: "A long label of a word" }, { from: 0.5, label: "Another long label" }];
    });
    const boxes = [...el.shadowRoot!.querySelectorAll(".mark-label")].map((l) => l.getBoundingClientRect());
    const host = el.getBoundingClientRect();
    for (const b of boxes) { expect(b.right).toBeLessThanOrEqual(host.right + 0.5); expect(b.bottom).toBeLessThanOrEqual(host.bottom + 0.5); }
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true)));
    expect($(el, "[role=img]").getAttribute("aria-label")).toContain("A long label of a word: 0.4 seconds to 1.1 seconds");
  });
});

describe("bk-audio-level", () => {
  const meter = (el: Element) => $(el, "[role=meter]");
  it("says the zone, and a new level in the same zone does not render", async () => {
    const el = await mount<BkAudioLevel>(`<bk-audio-level label="Mic" low="0.2" high="0.9"></bk-audio-level>`);
    expect(el.zone).toBeUndefined();
    el.level = 0.1; await el.updateComplete;
    expect(meter(el).getAttribute("aria-valuetext")).toBe("Too quiet");
    el.level = 0.5; await el.updateComplete;
    expect(el.zone).toBe("good");
    const render = vi.spyOn(el as unknown as { render(): unknown }, "render");
    el.level = 0.6; el.level = 0.4;
    await vi.waitFor(() => {
      expect(meter(el).style.getPropertyValue("--_bk-audio-level-p")).toBe("40%");
      expect(meter(el).style.getPropertyValue("--_bk-audio-level-top")).toBe("60%");
    }, { timeout: 3000 });
    expect(render).not.toHaveBeenCalled();
    el.level = 0.95; await el.updateComplete;
    expect($(el, ".zone").textContent).toBe("Too loud");
    el.level = undefined; await el.updateComplete;
    expect(el.zone).toBeUndefined();
  });

  it("falls slowly: values that jump do not make the bar jump", async () => {
    const el = await mount<BkAudioLevel>(`<bk-audio-level level="0.8"></bk-audio-level>`);
    const bar = () => parseFloat(meter(el).style.getPropertyValue("--_bk-audio-level-p"));
    expect(bar()).toBe(80);
    el.level = 0;
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(r));
    expect(bar()).toBeGreaterThan(50);
    expect(bar()).toBeLessThan(80);
    await vi.waitFor(() => expect(bar()).toBe(0), { timeout: 4000 });
  });

  it("keeps the zone in a short pause and leaves it after the hold", async () => {
    const el = await mount<BkAudioLevel>(`<bk-audio-level low="0.2" high="0.9" hold="80"></bk-audio-level>`);
    el.level = 0.5;
    el.level = 0.05;
    expect(el.zone).toBe("good");
    await vi.waitFor(() => expect(el.zone).toBe("quiet"), { timeout: 2000 });
  });

  it("takes decibels", async () => {
    const el = await mount<BkAudioLevel>(`<bk-audio-level min="-60" max="0" low="-40" high="-3" level="-30"></bk-audio-level>`);
    expect(el.zone).toBe("good");
    expect(meter(el).style.getPropertyValue("--_bk-audio-level-p")).toBe("50%");
  });
});

describe("bk-audio-player", () => {
  const src = demoSound(demoPeaks(), 1);
  const button = (el: Element) => $(el, "bk-button").shadowRoot!.querySelector("button")!;

  it("plays and pauses, and only one player plays", async () => {
    const a = await mount<BkAudioPlayer>(`<bk-audio-player src="${src}" label="A" duration="1"></bk-audio-player>`);
    const b = await mount<BkAudioPlayer>(`<bk-audio-player src="${src}" label="B" duration="1"></bk-audio-player>`);
    expect(button(a).getAttribute("aria-label")).toBe("Play: A");
    const parent = vi.fn();
    document.body.addEventListener("play", parent);
    await userEvent.click(button(a));
    await vi.waitFor(() => expect(a.paused).toBe(false));
    await vi.waitFor(() => expect(a.currentTime).toBeGreaterThan(0));
    await userEvent.click(button(b));
    await vi.waitFor(() => { expect(b.paused).toBe(false); expect(a.paused).toBe(true); });
    expect(parent).not.toHaveBeenCalled();
    document.body.removeEventListener("play", parent);
    b.pause();
    await vi.waitFor(() => expect(b.paused).toBe(true));
  });

  it("goes back to the start at the end, and stops when it leaves the page", async () => {
    const el = await mount<BkAudioPlayer>(`<bk-audio-player src="${src}" duration="1"></bk-audio-player>`);
    el.currentTime = 0.9;
    const ended = new Promise((r) => el.addEventListener("ended", r));
    await userEvent.click(button(el));
    await ended;
    expect(el.currentTime).toBe(0);
    expect(el.paused).toBe(true);
    await userEvent.click(button(el));
    await vi.waitFor(() => expect(el.paused).toBe(false));
    el.remove();
    expect(el.paused).toBe(true);
  });

  it("says when the browser cannot play the file, and recovers with another file", async () => {
    const el = await mount<BkAudioPlayer>(`<bk-audio-player src="data:audio/wav;base64,AAAA" duration="1"></bk-audio-player>`);
    const failed = vi.fn();
    el.addEventListener("error", failed);
    await userEvent.click(button(el));
    await vi.waitFor(() => expect($(el, "[role=alert]").textContent).toBe("Cannot play the sound."));
    expect(failed).toHaveBeenCalled();
    el.src = src;
    await el.updateComplete;
    expect($(el, "[role=alert]")).toBeNull();
  });

  it("the waveform moves the position", async () => {
    const el = await mount<BkAudioPlayer>(`<bk-audio-player src="${src}" duration="1"></bk-audio-player>`);
    $($(el, "bk-audio-waveform"), "[role=slider]").focus();
    await userEvent.keyboard("{PageUp}");
    await el.updateComplete;
    expect(el.currentTime).toBeCloseTo(0.1);
    expect($(el, ".time > span").textContent).toBe("0.1 / 1.0s");
  });
});

describe("bk-audio-recorder", () => {
  const listen = (el: Element) => { const all: string[] = []; for (const t of ["start", "stop", "cancel"]) el.addEventListener(t, () => all.push(t)); return all; };
  const main = (el: Element) => $(el, ".main bk-button").shadowRoot!.querySelector("button")!;

  it("one button starts and stops, and keeps the focus", async () => {
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder take="7" takes="20" duration="2">Say it</bk-audio-recorder>`);
    const events = listen(el);
    await userEvent.click(main(el));
    el.state = "recording"; await settled(el);
    expect($(el, ".take").textContent).toContain("Take 7 of 20");
    expect(main(el).getAttribute("aria-label")).toBe("Stop");
    expect(el.shadowRoot!.activeElement).toBe($(el, ".main bk-button"));
    await userEvent.keyboard("{Enter}");
    expect(events).toEqual(["start", "stop"]);
    el.state = "checking"; await settled(el);
    await userEvent.keyboard("{Enter}");
    expect(events).toEqual(["start", "stop"]);
  });

  it("Escape cancels only while the countdown or the recording runs", async () => {
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder></bk-audio-recorder>`);
    const events = listen(el);
    main(el).focus();
    await userEvent.keyboard("{Escape}");
    expect(events).toEqual([]);
    el.state = "countdown"; await settled(el);
    await userEvent.keyboard("{Escape}");
    expect(events).toEqual(["cancel"]);
  });

  it("the shortcut works on the page, not in a field, and not twice on a button", async () => {
    const el = await mount<BkAudioRecorder>(`<div><input><button>Other</button><bk-audio-recorder shortcut="Space"></bk-audio-recorder></div>`);
    const events = listen(el);
    (document.activeElement as HTMLElement)?.blur();
    await userEvent.keyboard(" ");
    expect(events).toEqual(["start"]);
    document.querySelector("input")!.focus();
    await userEvent.keyboard(" ");
    document.querySelector<HTMLElement>("button")!.focus();
    await userEvent.keyboard(" ");
    expect(events).toEqual(["start"]);
    main(el).focus();
    await userEvent.keyboard(" ");
    expect(events).toEqual(["start", "start"]);
    el.disabled = true; await settled(el);
    (document.activeElement as HTMLElement)?.blur();
    await userEvent.keyboard(" ");
    expect(events.length).toBe(2);
  });

  it("push() goes to the level and, while it records, to the picture; a new recording starts empty", async () => {
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder low="0.2" high="0.9"></bk-audio-recorder>`);
    el.push(0.5);
    expect($(el, "bk-audio-level") as BkAudioLevel).toHaveProperty("level", 0.5);
    expect(el.samples.length).toBe(0);
    el.state = "recording"; await settled(el);
    el.push(0.4, 0.5);
    expect(el.samples).toEqual([0.4, 0.5]);
    el.state = "accepted"; await settled(el);
    expect(el.samples).toEqual([0.4, 0.5]);
    expect(($(el, "bk-audio-level") as BkAudioLevel).level).toBeUndefined();
    el.state = "recording"; await settled(el);
    expect(el.samples.length).toBe(0);
  });

  it("recorded shows the length of the take and its reason, and the button records again", async () => {
    const now = vi.spyOn(performance, "now");
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder>Say it<bk-button slot="actions">Save</bk-button></bk-audio-recorder>`);
    const events = listen(el);
    now.mockReturnValue(10_000);
    el.state = "recording"; await settled(el);
    el.push(0.4, 0.5);
    // The take ends 3.26 s later, between two ticks of the clock.
    now.mockReturnValue(13_260);
    el.reason = "Listen to the take."; el.state = "recorded"; await settled(el);
    expect($(el, ".status").textContent).toContain("Recorded");
    expect($(el, ".time").textContent).toBe("3.3s");
    expect($(el, ".reason").textContent).toBe("Listen to the take.");
    expect(el.samples).toEqual([0.4, 0.5]);
    expect(main(el).getAttribute("aria-label")).toBe("Record again");
    expect($(el, ".main bk-button").getAttribute("tone")).toBe("neutral");
    expect($(el, ".before bk-button")).toBeNull();
    await vi.waitFor(() => expect(document.querySelector("[data-bk-announcer]")?.textContent).toContain("Recorded. Listen to the take."));
    // Escape cancels nothing: no sound runs.
    main(el).focus();
    await userEvent.keyboard("{Escape}{Enter}");
    expect(events).toEqual(["start"]);
    // A known length limits the time, and `peaks` replaces the picture of the recording.
    el.duration = 2; await settled(el);
    expect($(el, ".time").textContent).toBe("2.0s");
    el.peaks = [0.2, 0.8]; await settled(el);
    expect(($(el, "bk-audio-waveform") as BkAudioWaveform).peaks).toEqual([0.2, 0.8]);
  });

  it("no state moves the button or changes the height", async () => {
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder take="7" takes="20" duration="2" low="0.2" high="0.9" shortcut="Space">Say it</bk-audio-recorder>`);
    const place = () => { const b = $(el, ".main").getBoundingClientRect(), h = el.getBoundingClientRect(); return [b.left, b.top, b.width, h.height].map(Math.round).join(); };
    const first = place();
    for (const state of ["starting", "countdown", "recording", "recorded", "checking", "accepted", "rejected", "refused", "idle"] as const) {
      el.reason = state === "accepted" ? "The word is clear." : state === "rejected" ? "The end of the word is cut off." : state === "recorded" ? "Listen to the take." : "";
      el.state = state;
      await settled(el);
      expect(`${state} ${place()}`).toBe(`${state} ${first}`);
      if (state === "recording") { el.push(0.97); await settled(el); expect($(el, ".reason").textContent).toBe("Too loud"); expect(place()).toBe(first); }
    }
  });

  describe("the room beside the button", () => {
    const STATES = ["idle", "starting", "countdown", "recording", "recorded", "checking", "accepted", "rejected", "refused"] as const;
    const sized = async (width: number, attrs: string, labels: string[]) => {
      const el = await mount<BkAudioRecorder>(`<bk-audio-recorder ${attrs}>Say it${labels.map((l) => `<bk-button slot="actions">${l}</bk-button>`).join("")}</bk-audio-recorder>`,
        (r) => { r.parentElement!.style.width = `${width}px`; });
      await ready(el);
      return el;
    };
    const ready = async (el: Element) => { await settled(el); await frame(); await settled(el); };
    const box = (el: Element) => el.getBoundingClientRect();
    const parts = (el: Element) => [...el.shadowRoot!.querySelectorAll(".main, .before bk-button, bk-kbd"), ...el.querySelectorAll("[slot=actions]")];
    const below = (el: Element) => [...el.querySelectorAll("[slot=actions]")].every((a) => box(a).top >= box($(el, ".main")).bottom);

    for (const [lang, one, long, skip] of [["en", "Record a series", "Record a series of twenty", "Skip"], ["de", "Serie aufnehmen", "Serie von zwanzig aufnehmen", "Überspringen"]]) {
      for (const labels of [[one], [long], [one, skip]]) {
        for (const width of [246, 316]) {
          it(`shows all in each state: ${lang}, ${labels.join(" + ")}, ${width}px`, async () => {
            const el = await sized(width, `lang="${lang}" shortcut="Space"`, labels);
            const height = box(el).height;
            for (const state of STATES) {
              el.state = state;
              await ready(el);
              const host = box(el);
              for (const part of parts(el)) {
                expect(box(part).left, `${state} ${part.localName}`).toBeGreaterThanOrEqual(host.left - 0.5);
                expect(box(part).right, `${state} ${part.localName}`).toBeLessThanOrEqual(host.right + 0.5);
              }
              expect(below(el)).toBe(true);
              expect(host.height).toBe(height);
              expect(Math.abs(box($(el, ".main")).left - host.left - (host.right - box($(el, ".main")).right))).toBeLessThanOrEqual(1);
            }
          });
        }
      }
    }

    it("the actions are beside the button when there is room, and follow a change of the width and of the actions", async () => {
      const el = await sized(700, `shortcut="Space"`, ["Skip"]);
      expect(below(el)).toBe(false);
      el.parentElement!.style.width = "300px";
      await ready(el);
      expect(below(el)).toBe(true);
      el.parentElement!.style.width = "700px";
      await ready(el);
      expect(below(el)).toBe(false);
      const more = document.createElement("bk-button");
      more.slot = "actions";
      more.textContent = "Record a series of twenty recordings";
      el.append(more);
      await ready(el);
      expect(below(el)).toBe(true);
      more.remove();
      await ready(el);
      expect(below(el)).toBe(false);
    });

    it("a block button wraps a label that is longer than the line", async () => {
      const el = await sized(246, "", []);
      el.insertAdjacentHTML("beforeend", `<bk-button slot="actions" block>Eine Serie von zwanzig Aufnahmen starten</bk-button>`);
      await ready(el);
      const button = el.querySelector("bk-button")!, control = button.shadowRoot!.querySelector("button")!;
      expect(box(button).right).toBeLessThanOrEqual(box(el).right + 0.5);
      expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
    });

    it("a long key goes below the button too", async () => {
      const el = await sized(246, `lang="de" shortcut="Mod+Shift+Space"`, ["Serie aufnehmen"]);
      expect(box($(el, "bk-kbd")).top).toBeGreaterThanOrEqual(box($(el, ".main")).bottom);
      expect(box(el.querySelector("bk-button")!).top).toBeGreaterThanOrEqual(box($(el, "bk-kbd")).bottom);
    });

    it("the button to cancel shows its icon without room for its text, and the text again with room", async () => {
      const el = await sized(246, `lang="de" state="recording"`, []);
      const cancel = $(el, ".before bk-button");
      expect(cancel.getAttribute("label")).toBe("Abbrechen");
      expect(cancel.textContent!.trim()).toBe("");
      el.parentElement!.style.width = "500px";
      await ready(el);
      expect(cancel.hasAttribute("label")).toBe(false);
      expect(cancel.textContent!.trim()).toBe("Abbrechen");
      el.parentElement!.style.width = "246px";
      await ready(el);
      const events = listen(el);
      cancel.click();
      expect(events).toEqual(["cancel"]);
    });
  });

  it("says why, and how to allow the microphone", async () => {
    const el = await mount<BkAudioRecorder>(`<bk-audio-recorder state="refused"></bk-audio-recorder>`);
    expect($(el, ".reason").textContent).toContain("Allow the microphone");
    el.reason = "Too short"; el.state = "rejected"; await settled(el);
    expect($(el, ".reason").textContent).toBe("Too short");
    await vi.waitFor(() => expect(document.querySelector("[data-bk-announcer]")?.textContent).toContain("Too short"));
  });
});
