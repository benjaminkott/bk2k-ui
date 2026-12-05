import { afterEach, describe, expect, it, vi } from "vitest";
import "../components/bk-badge.js";
import { reportUndefinedElements } from "./define.js";

const warnings = (warn: { mock: { calls: unknown[][] } }, tag: string) =>
  warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes(`<${tag}>`));

describe("the check for undefined elements of the library", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("shows one warning for an element of the library that no code defines", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = `<bk-fieldset></bk-fieldset><bk-fieldset></bk-fieldset>`;
    reportUndefinedElements();
    reportUndefinedElements();
    expect(warnings(warn, "bk-fieldset")).toEqual([
      '@bk2k/ui: <bk-fieldset> is in the page, but no code defines it. Add: import "@bk2k/ui/bk-fieldset.js";',
    ]);
  });

  it("shows no warning for a defined element or for a tag that is not of the library", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = `<bk-badge></bk-badge><bk-foo></bk-foo>`;
    reportUndefinedElements();
    expect(warnings(warn, "bk-badge")).toEqual([]);
    expect(warnings(warn, "bk-foo")).toEqual([]);
  });

  it("looks into the shadow root of a defined element of the library", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = `<bk-badge></bk-badge>`;
    const badge = document.querySelector("bk-badge")!;
    await (badge as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    // A part that the component renders, but that did not load.
    badge.shadowRoot!.append(document.createElement("bk-tooltip"));
    reportUndefinedElements();
    expect(warnings(warn, "bk-tooltip")).toHaveLength(1);
  });
});
