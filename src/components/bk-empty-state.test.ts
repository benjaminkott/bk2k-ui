import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-empty-state.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => (document.body.innerHTML = ""));

describe("bk-empty-state", () => {
  it("sits in the middle of a flex column that is taller than it", async () => {
    const host = document.createElement("div");
    host.style.cssText = "display: flex; flex-direction: column; height: 600px; width: 500px";
    host.innerHTML = `<bk-empty-state icon="folder" heading="No projects yet">Nothing here.</bk-empty-state>`;
    document.body.append(host);
    await settle();
    const box = host.getBoundingClientRect();
    const el = host.firstElementChild!.getBoundingClientRect();
    expect(el.height).toBeLessThan(600);
    expect(Math.abs((el.top - box.top) - (box.bottom - el.bottom))).toBeLessThanOrEqual(1);
  });

  it("takes no extra space in normal flow", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<p style="margin: 0">Before</p><bk-empty-state heading="No projects yet"></bk-empty-state>`;
    document.body.append(host);
    await settle();
    const [p, el] = [...host.children].map((c) => c.getBoundingClientRect());
    expect(el.top).toBe(p.bottom);
  });
});
