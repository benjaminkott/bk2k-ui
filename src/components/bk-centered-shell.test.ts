import { afterEach, describe, expect, it } from "vitest";
import "./bk-centered-shell.js";
import type { BkCenteredShell } from "./bk-centered-shell.js";

async function mount(width: string, inner: string): Promise<BkCenteredShell> {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = `<bk-centered-shell style="--bk-app-viewport-height: 600px">${inner}</bk-centered-shell>`;
  document.body.append(host);
  const shell = host.querySelector("bk-centered-shell")!;
  await shell.updateComplete;
  // SlotController flips after the first render.
  await shell.updateComplete;
  return shell;
}
const $ = (s: BkCenteredShell, sel: string) => s.shadowRoot!.querySelector<HTMLElement>(sel)!;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-centered-shell", () => {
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
    expect(getComputedStyle($(s, ".media")).display).toBe("block");
    expect($(s, ".media").getBoundingClientRect().width).toBe(600);
    document.body.innerHTML = "";
    s = await mount("600px", media);
    expect(getComputedStyle($(s, ".media")).display).toBe("none");
    expect($(s, ".column").getBoundingClientRect().width).toBe(600);
  });
});
