import { afterEach, describe, expect, it } from "vitest";
import "./bk-shell-centered.js";
import type { BkShellCentered } from "./bk-shell-centered.js";

async function mount(width: string, inner: string): Promise<BkShellCentered> {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = `<bk-shell-centered style="--bk-app-viewport-height: 600px">${inner}</bk-shell-centered>`;
  document.body.append(host);
  const shell = host.querySelector("bk-shell-centered")!;
  await shell.updateComplete;
  // SlotController flips after the first render.
  await shell.updateComplete;
  return shell;
}
const $ = (s: BkShellCentered, sel: string) => s.shadowRoot!.querySelector<HTMLElement>(sel)!;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-shell-centered", () => {
  it("centres the content in a narrow column and has banner, main and contentinfo landmarks", async () => {
    const s = await mount("1200px", `<span slot="header">Brand</span><p id="c">Form</p><span slot="footer">Imprint</span>`);
    const main = $(s, "main").getBoundingClientRect();
    expect(main.width).toBe(400);
    expect(Math.round(main.left + main.width / 2)).toBe(Math.round(s.getBoundingClientRect().left + 600));
    expect($(s, "header").getAttribute("role")).toBe("banner");
    expect($(s, ".footer").getAttribute("role")).toBe("contentinfo");
    expect(s.getBoundingClientRect().height).toBe(600);
  });

  it("empty header and footer take no space", async () => {
    const s = await mount("1200px", `<p>Form</p>`);
    expect($(s, "header").hidden).toBe(true);
    expect($(s, ".footer").hidden).toBe(true);
  });

  it("the media area sits beside the column when wide and goes away when narrow", async () => {
    const media = `<div slot="media">Claim</div><p>Form</p>`;
    let s = await mount("1200px", media);
    expect(getComputedStyle($(s, ".media")).display).toBe("grid");
    expect($(s, ".media").getBoundingClientRect().width).toBe(600);
    document.body.innerHTML = "";
    s = await mount("600px", media);
    expect(getComputedStyle($(s, ".media")).display).toBe("none");
    expect($(s, ".column").getBoundingClientRect().width).toBe(600);
  });

  it("the media area centres a claim in the measure of a lead text; a picture fills the area", async () => {
    const s = await mount("1200px", `<div slot="media" id="claim">Claim</div><p>Form</p>`);
    const area = $(s, ".media").getBoundingClientRect();
    const claim = s.querySelector("#claim")!.getBoundingClientRect();
    expect(claim.width).toBeGreaterThan(0);
    expect(claim.width).toBeLessThan(area.width);
    expect(Math.abs((claim.left - area.left) - (area.right - claim.right))).toBeLessThan(1);
    expect(Math.abs((claim.top - area.top) - (area.bottom - claim.bottom))).toBeLessThan(1);
    document.body.innerHTML = "";
    const p = await mount("1200px", `<img slot="media" id="pic" alt=""><p>Form</p>`);
    const picArea = $(p, ".media").getBoundingClientRect();
    const pic = p.querySelector("#pic")!.getBoundingClientRect();
    expect([pic.left, pic.top, pic.width, pic.height]).toEqual([picArea.left, picArea.top, picArea.width, picArea.height]);
  });
});
