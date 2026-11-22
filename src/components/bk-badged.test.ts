import { afterEach, describe, expect, it } from "vitest";
import "./bk-badged.js";
import type { BkBadged } from "./bk-badged.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.display = "flex";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const b = host.querySelector<BkBadged>("bk-badged")!;
  await b.updateComplete;
  return { host, b, plate: b.shadowRoot!.querySelector<HTMLElement>("[part=badge]")! };
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-badged", () => {
  it("puts the badge past the bottom end corner and keeps its room at the end", async () => {
    const { host, b, plate } = await mount(`<bk-badged><span style="display:block;width:40px;height:40px"></span><i slot="badge" style="display:block;width:12px;height:12px"></i></bk-badged><span class="next">x</span>`);
    const visual = b.querySelector("span")!.getBoundingClientRect();
    const badge = plate.getBoundingClientRect();
    expect(badge.right).toBeGreaterThan(visual.right);
    expect(badge.bottom).toBeGreaterThan(visual.bottom);
    expect(badge.top).toBeLessThan(visual.bottom);
    expect(host.querySelector(".next")!.getBoundingClientRect().left).toBeGreaterThanOrEqual(badge.right);
  });

  it("shows no plate without a badge, and one as soon as a badge comes", async () => {
    const { b, plate } = await mount(`<bk-badged><span>A</span></bk-badged>`);
    expect(plate.hidden).toBe(true);
    const icon = document.createElement("i");
    icon.slot = "badge";
    b.append(icon);
    await settle();
    await b.updateComplete;
    expect(plate.hidden).toBe(false);
  });
});
