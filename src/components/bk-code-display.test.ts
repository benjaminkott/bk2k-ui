import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-code-display.js";
import type { BkCodeDisplay } from "./bk-code-display.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkCodeDisplay> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector<BkCodeDisplay>("bk-code-display")!;
  await el.updateComplete;
  return el;
}
const groups = (el: BkCodeDisplay) => [...el.shadowRoot!.querySelectorAll("[part=group]")].map((g) => g.textContent!.replace(/\s/g, ""));
const internals = (el: BkCodeDisplay) => (el as unknown as { internals: ElementInternals }).internals;

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bk-code-display", () => {
  it("shows the code in groups of three by default; group sets the size, 0 shows no groups", async () => {
    const el = await mount(`<bk-code-display value="123456"></bk-code-display>`);
    expect(groups(el)).toEqual(["123", "456"]);
    el.group = 4;
    el.value = "WDJB MJHT X";
    await el.updateComplete;
    expect(groups(el)).toEqual(["WDJB", "MJHT", "X"]);
    el.group = 0;
    await el.updateComplete;
    expect(groups(el)).toEqual(["WDJBMJHTX"]);
  });

  it("the gap between groups is not a character: the text of the code has no space", async () => {
    const el = await mount(`<bk-code-display value="123456"></bk-code-display>`);
    const code = el.shadowRoot!.querySelector<HTMLElement>("[part=code]")!;
    expect(code.textContent!.replace(/\s/g, "")).toBe("123456");
    const [first, second] = el.shadowRoot!.querySelectorAll<HTMLElement>("[part=group]");
    // the groups stand apart by the group gap
    expect(second.getBoundingClientRect().left - first.getBoundingClientRect().right).toBeGreaterThan(4);
    // the screen reader text is not part of a selection
    expect(getComputedStyle(el.shadowRoot!.querySelector(".sr-only")!).userSelect).toBe("none");
  });

  it("screen readers read the code character by character; label makes a named group", async () => {
    const el = await mount(`<bk-code-display value="123456"></bk-code-display>`);
    expect(el.shadowRoot!.querySelector("[part=code]")!.getAttribute("aria-hidden")).toBe("true");
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("1 2 3 4 5 6");
    expect(internals(el).role).toBeNull();
    el.label = "Pairing code";
    await el.updateComplete;
    expect(internals(el).role).toBe("group");
    expect(internals(el).ariaLabel).toBe("Pairing code");
  });

  it("reads from left to right in a right to left page", async () => {
    const el = await mount(`<div dir="rtl"><bk-code-display value="123456"></bk-code-display></div>`);
    const [first, second] = el.shadowRoot!.querySelectorAll<HTMLElement>("[part=group]");
    expect(first.getBoundingClientRect().left).toBeLessThan(second.getBoundingClientRect().left);
  });

  it("boxes shows one box of the control size for each character", async () => {
    const el = await mount(`<bk-code-display value="1234" variant="boxes" size="lg"></bk-code-display>`);
    const chars = [...el.shadowRoot!.querySelectorAll<HTMLElement>("[part=char]")];
    expect(chars).toHaveLength(4);
    const probe = document.createElement("div");
    probe.style.width = "var(--bk-control-lg)";
    document.body.append(probe);
    const box = chars[0].getBoundingClientRect();
    expect(box.width).toBe(probe.getBoundingClientRect().width);
    expect(box.height).toBe(box.width);
    expect(getComputedStyle(chars[0]).borderTopStyle).toBe("solid");
  });

  it("the sizes grow the text", async () => {
    const sm = await mount(`<bk-code-display value="1" size="sm"></bk-code-display>`);
    const md = await mount(`<bk-code-display value="1"></bk-code-display>`);
    const lg = await mount(`<bk-code-display value="1" size="lg"></bk-code-display>`);
    const fs = (el: BkCodeDisplay) => parseFloat(getComputedStyle(el.shadowRoot!.querySelector("[part=code]")!).fontSize);
    expect(fs(sm)).toBeLessThan(fs(md));
    expect(fs(md)).toBeLessThan(fs(lg));
  });

  it("copyable adds a copy button that copies the code without gaps and names the code", async () => {
    const el = await mount(`<bk-code-display value="123 456" label="Pairing code"></bk-code-display>`);
    expect(el.shadowRoot!.querySelector("bk-button-copy")).toBeNull();
    el.copyable = true;
    await el.updateComplete;
    const copy = el.shadowRoot!.querySelector("bk-button-copy")!;
    expect(customElements.get("bk-button-copy")).toBeDefined();
    expect(copy.getAttribute("value")).toBe("123456");
    expect(copy.getAttribute("label")).toBe("Copy Pairing code");
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await (copy as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    copy.shadowRoot!.querySelector<HTMLElement>("bk-button")!.click();
    await settle();
    expect(write).toHaveBeenCalledWith("123456");
  });
});
