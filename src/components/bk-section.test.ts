import { afterEach, describe, expect, it } from "vitest";
import "./bk-section.js";
import type { BkSection } from "./bk-section.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "1600px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("bk-section")) await (el as BkSection).updateComplete;
  return host;
}
const inner = (el: Element) => el.shadowRoot!.querySelector(".inner")!.getBoundingClientRect();

describe("bk-section", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("runs edge to edge and holds its content in its width, padding on top of it", async () => {
    const host = await mount(`<bk-section style="--bk-section-width-default: 800px; --bk-section-padding-inline: 20px">x</bk-section>`);
    const s = host.querySelector("bk-section")!;
    expect(s.getBoundingClientRect().width).toBe(1600);
    expect(inner(s).width).toBe(840);
    expect(inner(s).left).toBe(380);
  });

  it("sections of the same width line up; full runs edge to edge", async () => {
    const host = await mount(`<bk-section width="wide" layer="sunken">a</bk-section><bk-section width="wide">b</bk-section><bk-section width="full">c</bk-section>`);
    const [a, b, c] = [...host.querySelectorAll("bk-section")];
    expect(inner(a).left).toBe(inner(b).left);
    expect(inner(c).width).toBe(1600);
    expect(getComputedStyle(a).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(b).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("sticky stays at the top below --bk-app-shell-sticky-top, on the sticky layer", async () => {
    const host = await mount(`<div style="--bk-app-shell-sticky-top: 40px"><bk-section sticky>tabs</bk-section><bk-section>content</bk-section></div>`);
    const [sticky, plain] = [...host.querySelectorAll("bk-section")];
    const css = getComputedStyle(sticky);
    expect(css.position).toBe("sticky");
    expect(css.top).toBe("40px");
    expect(css.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(parseFloat(css.borderBottomWidth)).toBeGreaterThan(0);
    expect(parseFloat(css.paddingTop)).toBeLessThan(parseFloat(getComputedStyle(plain).paddingTop));
    expect(getComputedStyle(plain).position).toBe("static");
  });
  it("has no head by itself; heading, description, eyebrow and actions make one over the content", async () => {
    const host = await mount(`<bk-section>plain</bk-section>
      <bk-section heading="Online in four steps." description="No build servers to set up." level="1">
        <span slot="eyebrow">How it works</span><a slot="actions" href="#">All steps</a><div id="content">content</div></bk-section>`);
    const [plain, full] = [...host.querySelectorAll("bk-section")];
    await new Promise((r) => requestAnimationFrame(r));
    await (full as BkSection).updateComplete;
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
});
