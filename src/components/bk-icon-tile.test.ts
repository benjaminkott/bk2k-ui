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
