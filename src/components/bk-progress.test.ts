import { afterEach, describe, expect, it } from "vitest";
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
