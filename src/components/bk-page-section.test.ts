import { afterEach, describe, expect, it } from "vitest";
import "./bk-page-section.js";
import type { BkPageSection } from "./bk-page-section.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "1600px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("bk-page-section")) await (el as BkPageSection).updateComplete;
  return host;
}
const inner = (el: Element) => el.shadowRoot!.querySelector(".inner")!.getBoundingClientRect();

describe("bk-page-section", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("runs edge to edge and holds its content in its width, padding on top of it", async () => {
    const host = await mount(`<bk-page-section style="--bk-page-section-width-default: 800px; --bk-page-section-padding-inline: 20px">x</bk-page-section>`);
    const s = host.querySelector("bk-page-section")!;
    expect(s.getBoundingClientRect().width).toBe(1600);
    expect(inner(s).width).toBe(840);
    expect(inner(s).left).toBe(380);
  });

  it("sections of the same width line up; full runs edge to edge", async () => {
    const host = await mount(`<bk-page-section width="wide" layer="sunken">a</bk-page-section><bk-page-section width="wide">b</bk-page-section><bk-page-section width="full">c</bk-page-section>`);
    const [a, b, c] = [...host.querySelectorAll("bk-page-section")];
    expect(inner(a).left).toBe(inner(b).left);
    expect(inner(c).width).toBe(1600);
    expect(getComputedStyle(a).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(b).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("sticky stays at the top below --bk-shell-app-sticky-top, on the sticky layer", async () => {
    const host = await mount(`<div style="--bk-shell-app-sticky-top: 40px"><bk-page-section sticky>tabs</bk-page-section><bk-page-section>content</bk-page-section></div>`);
    const [sticky, plain] = [...host.querySelectorAll("bk-page-section")];
    const css = getComputedStyle(sticky);
    expect(css.position).toBe("sticky");
    expect(css.top).toBe("40px");
    expect(css.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(parseFloat(css.borderBottomWidth)).toBeGreaterThan(0);
    expect(parseFloat(css.paddingTop)).toBeLessThan(parseFloat(getComputedStyle(plain).paddingTop));
    expect(getComputedStyle(plain).position).toBe("static");
  });
  it("has no head by itself; heading, description, eyebrow and actions make one over the content", async () => {
    const host = await mount(`<bk-page-section>plain</bk-page-section>
      <bk-page-section heading="Online in four steps." description="No build servers to set up." level="1">
        <span slot="eyebrow">How it works</span><a slot="actions" href="#">All steps</a><div id="content">content</div></bk-page-section>`);
    const [plain, full] = [...host.querySelectorAll("bk-page-section")];
    await new Promise((r) => requestAnimationFrame(r));
    await (full as BkPageSection).updateComplete;
    const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
    expect(part(plain, "head").hidden).toBe(true);
    expect(part(full, "head").hidden).toBe(false);
    const heading = part(full, "heading");
    expect(heading.getAttribute("role")).toBe("heading");
    expect(heading.getAttribute("aria-level")).toBe("1");
    expect(heading.textContent).toContain("Online in four steps.");
    expect(part(full, "description").textContent).toContain("No build servers");
    // The head stands over the content, the actions at the end of its row.
    const content = full.querySelector("#content")!.getBoundingClientRect();
    expect(part(full, "head").getBoundingClientRect().bottom).toBeLessThan(content.top);
    expect(Math.round(part(full, "actions").getBoundingClientRect().right)).toBe(Math.round(content.right));
  });

  it("puts an aside beside the content, keeps the content width, and stacks it where it does not fit", async () => {
    const host = await mount(`<bk-page-section width="narrow" style="--bk-width-narrow: 600px; --bk-page-section-aside-width: 200px; --bk-page-section-aside-gap: 40px">
      <nav slot="aside">Parts</nav><p style="height: 2000px">Text</p></bk-page-section>`);
    const el = host.querySelector("bk-page-section")!;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const aside = el.shadowRoot!.querySelector<HTMLElement>("[part='aside']")!;
    const text = host.querySelector("p")!.getBoundingClientRect();
    expect(aside.hidden).toBe(false);
    expect(Math.round(text.width)).toBe(600);
    expect(aside.getBoundingClientRect().right).toBeLessThanOrEqual(text.left);
    expect(getComputedStyle(el.shadowRoot!.querySelector("slot[name='aside']")!).position).toBe("sticky");
    host.style.width = "500px";
    expect(host.querySelector("nav")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(host.querySelector("p")!.getBoundingClientRect().top);
  });

  it("has no aside column without an aside", async () => {
    const host = await mount(`<bk-page-section><p>Text</p></bk-page-section>`);
    expect(host.querySelector("bk-page-section")!.shadowRoot!.querySelector<HTMLElement>("[part='aside']")!.hidden).toBe(true);
  });
});
