import { afterEach, describe, expect, it, vi } from "vitest";
import "../components/bk-badge.js";
import { reportUndefinedElements } from "./define.js";
import { LateLoad } from "./late.js";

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
    // The first element is in the console: a click on it shows it in the page.
    expect(warn.mock.calls.find((c) => String(c[0]).includes("<bk-fieldset>"))![1]).toBe(document.querySelector("bk-fieldset"));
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

  it("skips a part that a component loads late by itself, but not the same tag in the page", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    // A component that loads <bk-carousel> late (as bk-shell-app loads bk-drawer on a narrow screen). The load does not start.
    new LateLoad({ "bk-carousel": () => Promise.resolve() }, "bk-carousel");
    // With the condition bk-static the component has no loader: the check warns.
    new LateLoad({}, "bk-steps");
    document.body.innerHTML = `<bk-badge></bk-badge>`;
    const badge = document.querySelector("bk-badge")!;
    await (badge as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    badge.shadowRoot!.append(document.createElement("bk-carousel"), document.createElement("bk-steps"));
    reportUndefinedElements();
    expect(warnings(warn, "bk-carousel")).toEqual([]);
    expect(warnings(warn, "bk-steps")).toHaveLength(1);
    // The app puts the tag in its own markup without an import: the check warns.
    document.body.append(document.createElement("bk-carousel"));
    reportUndefinedElements();
    expect(warnings(warn, "bk-carousel")).toHaveLength(1);
  });
});
