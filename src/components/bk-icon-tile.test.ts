import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-icon-tile.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}

describe("bk-icon-tile hue", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("hue maps to the --bk-hue-N tokens and wins over tone", async () => {
    const host = await mount(`<bk-icon-tile id="a" hue="3" icon="folder"></bk-icon-tile><bk-icon-tile id="b" hue="3" tone="danger" icon="folder"></bk-icon-tile><bk-icon-tile id="c" hue="3" variant="solid" icon="folder"></bk-icon-tile><bk-icon-tile id="d" tone="danger" icon="folder"></bk-icon-tile>`);
    const probe = document.createElement("i");
    host.append(probe);
    const colour = (css: string) => { probe.style.cssText = css; return getComputedStyle(probe).backgroundColor; };
    const style = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    expect(style("a").backgroundColor).toBe(colour("background: var(--bk-hue-3-soft)"));
    expect(style("a").color).toBe(colour("background: var(--bk-hue-3-text)"));
    expect(style("b").backgroundColor).toBe(style("a").backgroundColor);
    expect(style("c").backgroundColor).toBe(colour("background: var(--bk-hue-3-solid)"));
    expect(style("c").color).toBe(colour("background: var(--bk-on-hue-3)"));
    expect(style("d").backgroundColor).not.toBe(style("a").backgroundColor);
  });
});

describe("bk-icon-tile outline", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("draws a hairline in --bk-line round a transparent tile, the icon in the colour of the tone", async () => {
    const host = await mount(`<bk-icon-tile id="o" tone="accent" variant="outline" icon="folder"></bk-icon-tile><bk-icon-tile id="s" tone="accent" icon="folder"></bk-icon-tile><bk-icon-tile id="n" variant="outline" icon="folder"></bk-icon-tile>`);
    const probe = document.createElement("i");
    host.append(probe);
    const colour = (css: string) => { probe.style.cssText = css; return getComputedStyle(probe).backgroundColor; };
    const style = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    expect(style("o").backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(style("o").borderTopColor).toBe(colour("background: var(--bk-line)"));
    expect(style("o").borderTopWidth).not.toBe("0px");
    expect(style("o").color).toBe(colour("background: var(--bk-accent-text)"));
    expect(style("o").color).toBe(style("s").color);
    expect(style("n").color).toBe(colour("background: var(--bk-text-muted)"));
    expect(host.querySelector("#o")!.getBoundingClientRect().width).toBe(host.querySelector("#s")!.getBoundingClientRect().width);
  });
});

describe("bk-icon-tile slot", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("whitespace in the light DOM keeps the icon", async () => {
    const host = await mount(`<bk-icon-tile icon="folder">
      </bk-icon-tile>`);
    await new Promise((r) => setTimeout(r, 0));
    const el = host.querySelector("bk-icon-tile")!;
    await el.updateComplete;
    // The browser does not paint the fallback of a slot that has nodes: one icon must show.
    const widths = [...el.shadowRoot!.querySelectorAll("bk-icon")].map((i) => i.getBoundingClientRect().width);
    expect(Math.max(0, ...widths)).toBeGreaterThan(0);
  });
});

describe("bk-icon-tile: the accent gradient", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("starts at the outer edge of the transparent border", async () => {
    const host = await mount(`<bk-icon-tile variant="solid" tone="accent" icon="star" style="--bk-gradient: 1; --bk-accent-2: #e8890c"></bk-icon-tile>`);
    const c = getComputedStyle(host.querySelector("bk-icon-tile")!);
    expect(c.backgroundImage).toContain("linear-gradient");
    expect(c.backgroundOrigin).toBe("border-box");
  });
});
