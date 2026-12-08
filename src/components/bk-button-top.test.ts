import { afterEach, describe, expect, it } from "vitest";
import "./bk-button-top.js";
import type { BkButtonTop } from "./bk-button-top.js";

const frames = (n = 3) => new Promise<void>((r) => {
  const step = (k: number) => (k ? requestAnimationFrame(() => step(k - 1)) : r());
  step(n);
});
const button = (el: BkButtonTop) => el.shadowRoot!.querySelector<HTMLElement>("[part=button]")!;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mountContainer(threshold = 100) {
  const host = document.createElement("div");
  host.innerHTML = `<div id="log" style="height: 200px; overflow: auto"><a href="#x" id="first">First</a><div style="height: 2000px"></div></div>
    <bk-button-top for="log" style="--bk-button-top-threshold: ${threshold}px"></bk-button-top>`;
  document.body.append(host);
  const top = host.querySelector<BkButtonTop>("bk-button-top")!;
  await top.updateComplete;
  return { top, log: host.querySelector<HTMLElement>("#log")! };
}

describe("bk-button-top", () => {
  it("is hidden at the top, shows after the threshold and hides again", async () => {
    const { top, log } = await mountContainer();
    expect(top.shown).toBe(false);
    expect(getComputedStyle(top).visibility).toBe("hidden");
    log.scrollTop = 300;
    await frames();
    await top.updateComplete;
    expect(top.shown).toBe(true);
    top.getAnimations().forEach((a) => a.finish());
    expect(getComputedStyle(top).visibility).toBe("visible");
    log.scrollTop = 0;
    await frames();
    expect(top.shown).toBe(false);
  });

  it("a click scrolls the container to the top and moves focus to its first focusable element", async () => {
    const { top, log } = await mountContainer();
    log.scrollTop = 300;
    await frames();
    button(top).click();
    await new Promise((r) => setTimeout(r, 800));
    expect(log.scrollTop).toBe(0);
    expect(document.activeElement?.id).toBe("first");
  });

  it("is named by i18n and works on the document", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<div style="height: 3000px"></div><bk-button-top style="--bk-button-top-threshold: 200px" lang="de"></bk-button-top>`;
    document.body.append(host);
    const top = host.querySelector<BkButtonTop>("bk-button-top")!;
    await top.updateComplete;
    expect(button(top).getAttribute("label")).toBe("Nach oben");
    window.scrollTo(0, 500);
    await frames();
    expect(top.shown).toBe(true);
    window.scrollTo(0, 0);
  });
});
