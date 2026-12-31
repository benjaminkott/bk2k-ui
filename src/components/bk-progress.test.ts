import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-progress.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}

describe("bk-progress hide-label", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("keeps the label as the accessible name but does not show it", async () => {
    const host = await mount(`<bk-progress id="a" value="40" label="Rendering"></bk-progress><bk-progress id="b" value="40" label="Rendering" hide-label></bk-progress>`);
    const root = (id: string) => host.querySelector(`#${id}`)!.shadowRoot!;
    expect(root("a").querySelector("[part=label]")).not.toBeNull();
    expect(root("b").querySelector("[part=label]")).toBeNull();
    const track = root("b").querySelector("[role=progressbar]")!;
    expect(track.getAttribute("aria-label")).toBe("Rendering");
    expect(track.getAttribute("aria-valuenow")).toBe("40");
  });
});

describe("bk-progress: the first value", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("after an unknown length the bar starts at its value, and does not shrink from a full bar", async () => {
    const host = await mount(`<bk-progress label="Scene" running></bk-progress>`), el = host.querySelector("bk-progress")!;
    host.style.width = "400px";
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    el.value = 5;
    await el.updateComplete;
    const track = el.shadowRoot!.querySelector("[part=track]")!.getBoundingClientRect(), bar = el.shadowRoot!.querySelector("[part=indicator]")!;
    expect(bar.getBoundingClientRect().right - track.left).toBeCloseTo(20, 0);
    expect(bar.getAnimations()).toEqual([]);
  });
});

describe("bk-progress parts", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("each part is as wide as its work and has the look of its state; the whole is their sum", async () => {
    const host = await mount(`<bk-progress label="Film" show-value running></bk-progress>`);
    const el = host.querySelector("bk-progress")!, root = el.shadowRoot!;
    host.style.width = "400px";
    el.parts = [{ size: 50, value: 50, state: "done" }, { size: 100, value: 25, state: "failed" }, { size: 50, value: 5, state: "running" }, { size: 50, value: 0, state: "waiting" }];
    await el.updateComplete;
    const track = root.querySelector("[role=progressbar]")!, parts = [...root.querySelectorAll<HTMLElement>("[part=segment]")];
    expect([track.getAttribute("aria-valuenow"), track.getAttribute("aria-valuemax"), track.getAttribute("aria-valuetext")]).toEqual(["80", "250", "32%"]);
    expect(parts[1].offsetWidth / parts[0].offsetWidth).toBeCloseTo(2, 1);
    expect(parts.map((p) => [p.classList.contains("failed"), p.classList.contains("current")])).toEqual([[false, false], [true, false], [false, true], [false, false]]);
    expect(getComputedStyle(parts[1].firstElementChild!).backgroundColor).not.toBe(getComputedStyle(parts[0].firstElementChild!).backgroundColor);
    expect(getComputedStyle(parts[3].firstElementChild!).visibility).toBe("hidden");
  });

  it("the ring shows the whole of the parts", async () => {
    const host = await mount(`<bk-progress label="Film" variant="ring"></bk-progress>`), el = host.querySelector("bk-progress")!;
    el.parts = [{ size: 30, value: 30 }, { size: 90, value: 0 }];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[role=progressbar]")!.getAttribute("aria-valuetext")).toBe("25%");
  });
});

describe("bk-progress ring", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("waiting: a dashed ring without a fill, with the place in its centre", async () => {
    const host = await mount(`<bk-progress variant="ring" waiting show-value value="0" label="Dunes" hide-label><span slot="center">2</span></bk-progress>`);
    const el = host.querySelector("bk-progress")!, root = el.shadowRoot!, ring = root.querySelector("[role=progressbar]")!;
    expect(ring.getAttribute("aria-valuetext")).toBe("pending");
    expect(getComputedStyle(root.querySelector(".rtrack")!).strokeDasharray).not.toBe("none");
    expect(getComputedStyle(root.querySelector(".rfill")!).visibility).toBe("hidden");
    expect(ring.textContent).not.toContain("%");
    expect(host.querySelector("span")!.checkVisibility()).toBe(true);
    el.waiting = false;
    await el.updateComplete;
    expect(ring.getAttribute("aria-valuetext")).toBe("0%");
  });

  it("is a progressbar with the percentage as value text and a fill that follows the value", async () => {
    const host = await mount(`<bk-progress variant="ring" value="25" label="Upload" show-value></bk-progress>`);
    const root = host.querySelector("bk-progress")!.shadowRoot!;
    const bar = root.querySelector("[role=progressbar]")!;
    expect(bar.getAttribute("aria-valuenow")).toBe("25");
    expect(bar.getAttribute("aria-valuetext")).toBe("25%");
    expect(root.querySelector(".rvalue")!.textContent).toBe("25%");
    expect(getComputedStyle(root.querySelector(".rfill")!).strokeDasharray).toMatch(/^(calc\()?25(px)?\)?[, ]/);
  });

  it("is filled in the accent, also with a gradient: a stroke takes no gradient", async () => {
    const host = await mount(`<div data-bk-scope style="--bk-accent: #7297ff; --bk-accent-2: #ff7272; --bk-gradient: 1"><bk-progress variant="ring" value="42"></bk-progress><i style="color: var(--bk-accent-solid)"></i></div>`);
    const fill = getComputedStyle(host.querySelector("bk-progress")!.shadowRoot!.querySelector(".rfill")!).stroke;
    expect(fill).not.toBe("none");
    expect(fill).toBe(getComputedStyle(host.querySelector("i")!).color);
  });

  it("without a value it is indeterminate: no valuenow, spinning", async () => {
    const host = await mount(`<bk-progress variant="ring" label="Wait" hide-label></bk-progress>`);
    const root = host.querySelector("bk-progress")!.shadowRoot!;
    const bar = root.querySelector("[role=progressbar]")!;
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.getAttribute("aria-label")).toBe("Wait");
    expect(bar.classList.contains("indeterminate")).toBe(true);
  });

  it("size changes the diameter through --bk-progress-ring-size", async () => {
    const host = await mount(`<bk-progress variant="ring" value="10" size="sm"></bk-progress><bk-progress variant="ring" value="10" size="lg"></bk-progress>`);
    const [a, b] = [...host.querySelectorAll("bk-progress")].map((e) => e.shadowRoot!.querySelector(".ring")!.getBoundingClientRect().width);
    expect(b).toBeGreaterThan(a);
  });
});

describe("bk-progress unit", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.lang = "";
  });

  it("shows and announces the amount with its unit instead of the percentage", async () => {
    const host = await mount(`<bk-progress value="42" max="120" unit="megabyte" label="Export" show-value></bk-progress>`);
    const root = host.querySelector("bk-progress")!.shadowRoot!;
    const max = new Intl.NumberFormat("en", { style: "unit", unit: "megabyte", unitDisplay: "short" }).format(120);
    expect(root.querySelector("[role=progressbar]")!.getAttribute("aria-valuetext")).toBe(`42 of ${max}`);
    expect(root.textContent).toContain(`42 of ${max}`);
    expect(root.textContent).not.toContain("35%");
  });

  it("formats the amount in the locale", async () => {
    document.documentElement.lang = "de";
    const host = await mount(`<bk-progress value="1500" max="4000" unit="kilobyte" label="Upload" show-value></bk-progress>`);
    const bar = host.querySelector("bk-progress")!.shadowRoot!.querySelector("[role=progressbar]")!;
    const max = new Intl.NumberFormat("de", { style: "unit", unit: "kilobyte", unitDisplay: "short" }).format(4000);
    expect(bar.getAttribute("aria-valuetext")).toBe(`${new Intl.NumberFormat("de").format(1500)} von ${max}`);
  });

  it("the ring keeps the percentage in its centre and announces the amount; an unknown unit falls back to the percentage", async () => {
    const host = await mount(`<bk-progress id="r" variant="ring" value="30" max="60" unit="second" label="Wait" show-value></bk-progress>
      <bk-progress id="x" value="30" max="60" unit="files" label="Copy"></bk-progress>`);
    const ring = host.querySelector("#r")!.shadowRoot!;
    expect(ring.querySelector(".rvalue")!.textContent).toBe("50%");
    expect(ring.querySelector("[role=progressbar]")!.getAttribute("aria-valuetext")).toMatch(/^30 of 60/);
    expect(host.querySelector("#x")!.shadowRoot!.querySelector("[role=progressbar]")!.getAttribute("aria-valuetext")).toBe("50%");
  });
});

describe("bk-progress eta", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("estimates the time left from the speed since the first value; a value that goes back starts again", async () => {
    let now = 10_000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const host = await mount(`<bk-progress value="40" label="Upload" show-value eta></bk-progress>`);
    const el = host.querySelector("bk-progress")!;
    const root = el.shadowRoot!;
    const shown = () => root.querySelector(".value")?.textContent;
    // At the first value there is no speed yet.
    expect(shown()).toBe("40%");
    // 10 % in 10 seconds: 50 % takes 50 seconds more.
    now += 10_000;
    el.value = 50;
    await el.updateComplete;
    expect(shown()).toBe("50% · About 50 seconds left");
    expect(root.querySelector("[role=progressbar]")!.getAttribute("aria-valuetext")).toBe("50%, About 50 seconds left");
    // Minutes and hours.
    now += 50_000;
    el.value = 51;
    await el.updateComplete;
    expect(shown()).toBe("51% · About 4 minutes left");
    el.value = 10;
    await el.updateComplete;
    expect(shown()).toBe("10%");
    now += 1_000;
    el.value = 11;
    await el.updateComplete;
    expect(shown()).toBe("11% · About 1 minute left");
    el.value = 100;
    await el.updateComplete;
    expect(shown()).toBe("100%");
  });

  it("speaks German and shows in the ring", async () => {
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const host = await mount(`<bk-progress lang="de" variant="ring" value="0" max="10" label="Export" eta></bk-progress>`);
    const el = host.querySelector("bk-progress")!;
    now = 7_200_000;
    el.value = 4;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".reta")!.textContent).toBe("Noch etwa 3 Stunden");
  });
});

describe("bk-progress segments", () => {
  afterEach(() => (document.body.innerHTML = ""));

  // The fill keeps its size and moves: the part of it inside the track shows.
  const fills = (el: Element) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".part .bar")].map((bar) => {
    const fill = bar.getBoundingClientRect(), part = bar.parentElement!.getBoundingClientRect();
    return Math.round((Math.max(0, Math.min(fill.right, part.right) - Math.max(fill.left, part.left)) / part.width) * 100) / 100;
  });

  it("shows one part for each segment, and the value fills them from the start", async () => {
    const host = await mount(`<div style="width: 320px"><bk-progress label="Generating" value="1.5" max="3" segments="3"></bk-progress></div>`);
    const el = host.querySelector("bk-progress")!;
    const parts = [...el.shadowRoot!.querySelectorAll<HTMLElement>("[part=segment]")];
    expect(parts).toHaveLength(3);
    // No transition in the first paint of the test: read the end state.
    for (const bar of el.shadowRoot!.querySelectorAll<HTMLElement>(".bar")) bar.style.transition = "none";
    expect(fills(el)).toEqual([1, 0.5, 0]);
    // The parts have the same width and a gap between them.
    const boxes = parts.map((part) => part.getBoundingClientRect());
    expect(Math.abs(boxes[0].width - boxes[2].width)).toBeLessThan(1);
    expect(boxes[1].left - boxes[0].right).toBeGreaterThan(1);
    expect(boxes[1].left - boxes[0].right).toBeCloseTo(boxes[2].left - boxes[1].right, 0);
    // It stays one progressbar with the value of the whole task.
    const bar = el.shadowRoot!.querySelectorAll("[role=progressbar]");
    expect(bar).toHaveLength(1);
    expect(bar[0].getAttribute("aria-valuenow")).toBe("1.5");
    expect(bar[0].getAttribute("aria-valuemax")).toBe("3");
    expect(bar[0].getAttribute("aria-valuetext")).toBe("50%");
  });

  it("follows the value, also to the end and back to the start", async () => {
    const host = await mount(`<div style="width: 320px"><bk-progress value="0" max="4" segments="4"></bk-progress></div>`);
    const el = host.querySelector("bk-progress")!;
    const set = async (value: number) => {
      el.value = value;
      await el.updateComplete;
      for (const bar of el.shadowRoot!.querySelectorAll<HTMLElement>(".bar")) bar.style.transition = "none";
      return fills(el);
    };
    expect(await set(0)).toEqual([0, 0, 0, 0]);
    expect(await set(3.25)).toEqual([1, 1, 1, 0.25]);
    expect(await set(4)).toEqual([1, 1, 1, 1]);
    expect(await set(9)).toEqual([1, 1, 1, 1]);
    expect(await set(1)).toEqual([1, 0, 0, 0]);
  });

  it("fills from the right in a right-to-left page", async () => {
    const host = await mount(`<div dir="rtl" style="width: 320px"><bk-progress value="1" max="2" segments="2"></bk-progress></div>`);
    const el = host.querySelector("bk-progress")!;
    for (const bar of el.shadowRoot!.querySelectorAll<HTMLElement>(".bar")) bar.style.transition = "none";
    const parts = [...el.shadowRoot!.querySelectorAll<HTMLElement>("[part=segment]")].map((part) => part.getBoundingClientRect().left);
    expect(parts[0]).toBeGreaterThan(parts[1]);
    expect(fills(el)).toEqual([1, 0]);
  });

  it("has one track without a value, with fewer than two segments and as a ring", async () => {
    const host = await mount(`<bk-progress id="a" segments="3"></bk-progress><bk-progress id="b" value="40" segments="1"></bk-progress><bk-progress id="c" value="40" segments="3" variant="ring"></bk-progress>`);
    for (const id of ["a", "b", "c"]) expect(host.querySelector(`#${id}`)!.shadowRoot!.querySelector("[part=segment]"), id).toBeNull();
    expect(host.querySelector("#a")!.shadowRoot!.querySelector(".track")!.classList.contains("indeterminate")).toBe(true);
  });
});

describe("bk-progress running", () => {
  let now = 0;
  const time = (el: Element) => getComputedStyle(el).transitionDuration.split(",")[0], wait = (el: Element) => getComputedStyle(el).transitionDelay.split(",")[0];
  const band = (el: Element) => getComputedStyle(el, "::after").animationName;
  const start = async (markup: string) => {
    now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const el = (await mount(markup)).querySelector("bk-progress")!;
    const root = el.shadowRoot!;
    return { el, root, set: async (value: number, after = 2000) => { now += after; el.value = value; await el.updateComplete; } };
  };
  afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

  it("moves to a new value in the time between the values; a value that goes back and the end do not wait", async () => {
    const { root, set } = await start(`<bk-progress value="10" label="Render" running></bk-progress>`), bar = root.querySelector(".bar")!;
    const usual = time(bar);
    await set(20);
    expect(time(bar)).toBe("2.2s");
    expect(getComputedStyle(bar).transitionTimingFunction).toMatch(/^linear/);
    // A long pause: at most ten seconds, together with the usual gap.
    await set(30, 60_000);
    expect(time(bar)).toBe("6.6s");
    await set(5);
    expect(time(bar)).toBe(usual);
    await set(50);
    expect(time(bar)).toBe("2.2s");
    await set(100);
    expect(time(bar)).toBe(usual);
  });

  it("the parts move one after the other", async () => {
    const { root, set } = await start(`<bk-progress value="0.5" max="3" segments="3" label="Import" running></bk-progress>`);
    await set(1.5);
    const bars = [...root.querySelectorAll(".bar")];
    expect(bars.slice(0, 2).map((b) => [time(b), wait(b)])).toEqual([["1.1s", "0s"], ["1.1s", "1.1s"]]);
    expect(time(bars[2])).toBe("0s");
    expect([...root.querySelectorAll(".part")].map((p) => band(p))).toEqual(["none", "band", "none"]);
  });

  it("the band shows only while the task runs and has a value below the end", async () => {
    const { el, root, set } = await start(`<bk-progress value="0" label="Render" running></bk-progress>`), track = () => root.querySelector(".track")!;
    expect(band(track())).toBe("band");
    await set(100);
    expect(band(track())).toBe("none");
    await set(40);
    el.running = false;
    await el.updateComplete;
    expect(band(track())).toBe("none");
    expect(time(root.querySelector(".bar")!)).not.toBe("2.2s");
    el.variant = "ring"; el.running = true;
    await el.updateComplete;
    expect(getComputedStyle(root.querySelector(".ring svg")!).animationName).toBe("work");
    // The band of the bar does not lie over the ring.
    expect(band(root.querySelector(".ring")!)).toBe("none");
  });
});
