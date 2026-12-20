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

describe("bk-progress ring", () => {
  afterEach(() => (document.body.innerHTML = ""));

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
