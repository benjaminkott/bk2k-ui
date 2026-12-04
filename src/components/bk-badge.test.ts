import { afterEach, describe, expect, it } from "vitest";
import "./bk-badge.js";
import type { BkBadge } from "./bk-badge.js";
import "./bk-nav.js";
import "./bk-nav-item.js";
import "./bk-avatar.js";
import "./bk-status-dot.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.display = "flex";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const b = host.querySelector<BkBadge>("bk-badge")!;
  await b.updateComplete;
  return { host, b, plate: b.shadowRoot!.querySelector<HTMLElement>("[part=badge]")! };
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-badge", () => {
  it("puts the badge past the bottom end corner and keeps its room at the end", async () => {
    const { host, b, plate } = await mount(`<bk-badge><span style="display:block;width:40px;height:40px"></span><i slot="badge" style="display:block;width:12px;height:12px"></i></bk-badge><span class="next">x</span>`);
    const visual = b.querySelector("span")!.getBoundingClientRect();
    const badge = plate.getBoundingClientRect();
    expect(badge.right).toBeGreaterThan(visual.right);
    expect(badge.bottom).toBeGreaterThan(visual.bottom);
    expect(badge.top).toBeLessThan(visual.bottom);
    expect(host.querySelector(".next")!.getBoundingClientRect().left).toBeGreaterThanOrEqual(badge.right);
  });

  it("shows no plate without a badge, and one as soon as a badge comes", async () => {
    const { b, plate } = await mount(`<bk-badge><span>A</span></bk-badge>`);
    expect(plate.hidden).toBe(true);
    const icon = document.createElement("i");
    icon.slot = "badge";
    b.append(icon);
    await settle();
    await b.updateComplete;
    expect(plate.hidden).toBe(false);
  });
  it("in a nav row the plate and its ring take the colour under the row: the tint of current over the ground", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-nav><bk-nav-item href="#a" current><bk-badge slot="start"><bk-avatar name="A" size="xs"></bk-avatar><bk-status-dot slot="badge" tone="success" label="Online"></bk-status-dot></bk-badge>Current</bk-nav-item>
      <bk-nav-item href="#b"><bk-badge slot="start"><bk-avatar name="B" size="xs"></bk-avatar><bk-status-dot slot="badge" tone="success" label="Online"></bk-status-dot></bk-badge>Other</bk-nav-item></bk-nav>`;
    document.body.append(host);
    const [current, other] = [...host.querySelectorAll("bk-badge")] as BkBadge[];
    await Promise.all([current, other].map((b) => b.updateComplete));
    const plate = (b: BkBadge) => getComputedStyle(b.shadowRoot!.querySelector(".badge")!);
    // The tint of the current row lies over the plate and over the ring; a row at rest has a transparent tint.
    expect(plate(current).backgroundImage).toMatch(/linear-gradient/);
    expect(plate(current).boxShadow.split("rgba(0, 0, 0, 0)").length).toBe(1);
    expect(plate(other).boxShadow).toContain("rgba(0, 0, 0, 0)");
    host.remove();
  });
});
