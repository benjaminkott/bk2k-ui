import { describe, expect, it, vi } from "vitest";
import "../components/bk-icon.js";
import { lateIcons } from "../components/bk-icon.js";
import { getIcon } from "./registry.js";

// This file imports no icon: the core set loads when an element names an icon.
describe("icons that load when a page names them", () => {
  it("an icon of the core set without an import loads and draws", async () => {
    expect(getIcon("chair")).toBeUndefined();
    const el = document.createElement("bk-icon");
    el.name = "chair";
    document.body.append(el);
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector("svg")).not.toBeNull());
    expect(getIcon("chair")).toBeDefined();
    lateIcons.clear();
    el.remove();
  });

  it("a name outside the core set warns once and draws nothing", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const els = [1, 2].map(() => Object.assign(document.createElement("bk-icon"), { name: "no-such-icon" }));
    document.body.append(...els);
    const warnings = () => warn.mock.calls.filter((c) => String(c[0]).includes('"no-such-icon"'));
    // The list of the core set loads late, so the warning comes after it.
    await vi.waitFor(() => expect(warnings()).not.toHaveLength(0));
    await new Promise((done) => requestAnimationFrame(done));
    expect(warnings()).toHaveLength(1);
    expect((warn.mock.calls.find((c) => String(c[0]).includes('"no-such-icon"'))![1] as Element).localName).toBe("bk-icon");
    expect(els[0].shadowRoot!.querySelector("svg")).toBeNull();
    warn.mockRestore();
    els.forEach((e) => e.remove());
  });
});
