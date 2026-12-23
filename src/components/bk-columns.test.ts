import { afterEach, describe, expect, it } from "vitest";
import "./bk-columns.js";
import "./bk-pane.js";
import "./bk-panel.js";
import type { BkColumns } from "./bk-columns.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string, width: number, height = 400): Promise<BkColumns> {
  const host = document.createElement("div");
  // The test sets the steps of the scales to round numbers.
  host.style.cssText = `width:${width}px;height:${height}px;--bk-width-lg:300px;--bk-breakpoint-lg:1000px;--bk-breakpoint-xl:1300px`;
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-columns")!;
  await el.updateComplete;
  await frame();
  await el.updateComplete;
  return el;
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
const tall = (label: string) => `<div style="height:1500px">${label}</div>`;
const three = (attrs = "") => `<bk-columns ${attrs}><div slot="start">${tall("s")}</div>${tall("m")}<div slot="end">${tall("e")}</div></bk-columns>`;

afterEach(() => {
  document.body.innerHTML = "";
  sessionStorage.clear();
});

describe("bk-columns", () => {
  it("picks split / stack / flow from its own width", async () => {
    expect((await mount(three(), 1200)).mode).toBe("split");
    expect((await mount(three(), 900)).mode).toBe("stack");
    expect((await mount(three(), 600)).mode).toBe("flow");
    expect((await mount(three(`split-above="xl" stack-above="lg"`), 1200)).mode).toBe("stack");
  });

  it("flows while a narrow shell sets narrow, and goes back to its width when it is cleared", async () => {
    const el = await mount(three(), 1200);
    el.narrow = true;
    await el.updateComplete;
    expect(el.mode).toBe("flow");
    el.narrow = false;
    await el.updateComplete;
    expect(el.mode).toBe("split");
  });

  it("lets every column scroll on its own in split mode", async () => {
    const el = await mount(three(`start-width="lg" end-width="xl"`), 1200);
    for (const name of ["start", "main", "end"]) {
      const col = part(el, name);
      expect(col.clientHeight).toBe(400);
      expect(col.scrollHeight).toBeGreaterThan(1000);
      expect(getComputedStyle(col).overflowY).toBe("auto");
    }
    expect(Math.round(part(el, "start").getBoundingClientRect().width)).toBe(300);
    expect(Math.round(part(el, "end").getBoundingClientRect().width)).toBe(400);
    expect(el.scroller).toBe(part(el, "main"));
  });

  it("stacks in one scroll area, then flows in the document", async () => {
    const stack = await mount(three(), 900);
    expect(stack.scroller).toBe(part(stack, "frame"));
    expect(part(stack, "frame").clientHeight).toBe(400);
    const flow = await mount(three(), 600);
    expect(flow.scroller).toBeNull();
    expect(flow.getBoundingClientRect().height).toBeGreaterThan(4000);
  });

  it("names and focuses overflowing columns so the keyboard can scroll them", async () => {
    const el = await mount(three(`end-label="Queue"`), 1200);
    await frame();
    await el.updateComplete;
    expect(part(el, "start").getAttribute("aria-label")).toBe("Options");
    expect(part(el, "main").getAttribute("aria-label")).toBe("Content");
    expect(part(el, "end").getAttribute("aria-label")).toBe("Queue");
    expect(part(el, "main").tabIndex).toBe(0);
    const short = await mount(`<bk-columns><div slot="start">s</div>m</bk-columns>`, 1200);
    expect(part(short, "start").hasAttribute("tabindex")).toBe(false);
    expect(part(short, "start").hasAttribute("aria-label")).toBe(false);
  });

  it("hides empty side columns", async () => {
    const el = await mount(`<bk-columns>${tall("m")}</bk-columns>`, 1200);
    expect(part(el, "start").hidden).toBe(true);
    expect(part(el, "end").hidden).toBe(true);
  });

  it("fits a side column to a collapsed panel", async () => {
    const el = await mount(`<bk-columns start-width="lg"><bk-panel slot="start" heading="F" collapsible>x</bk-panel>${tall("m")}</bk-columns>`, 1200);
    const panel = el.querySelector("bk-panel")!;
    expect(Math.round(part(el, "start").getBoundingClientRect().width)).toBe(300);
    expect(getComputedStyle(part(el, "start")).paddingTop).toBe("0px");
    panel.toggle(true);
    await panel.updateComplete;
    await settle();
    await el.updateComplete;
    // 44px strip + the 1px divider
    expect(Math.round(part(el, "start").getBoundingClientRect().width)).toBeLessThanOrEqual(46);
  });

  it("keeps scroll positions per scroll-key", async () => {
    const el = await mount(three(`scroll-key="a"`), 1200);
    const main = part(el, "main");
    window.dispatchEvent(new Event("wheel")); // user input ends the initial restore
    main.scrollTop = 300;
    main.dispatchEvent(new Event("scroll"));
    await frame();
    expect(JSON.parse(sessionStorage.getItem("bk:columns:a")!).main).toBe(300);
    el.scrollKey = "b";
    await el.updateComplete;
    await frame();
    expect(main.scrollTop).toBe(0);
    el.scrollKey = "a";
    await el.updateComplete;
    await frame();
    expect(main.scrollTop).toBe(300);
  });

  it("re-fires column scroll on the host", async () => {
    const el = await mount(three(), 1200);
    let fired = 0;
    el.addEventListener("scroll", () => fired++);
    part(el, "start").dispatchEvent(new Event("scroll"));
    expect(fired).toBe(1);
  });

  const pane = (slot = "", body = 1500) => `<bk-pane ${slot}><div slot="header">H</div><div style="height:${body}px">b</div><div slot="footer">F</div></bk-pane>`;

  it("a pane alone in a column has the height of the column, so its footer stays in view", async () => {
    const el = await mount(`<bk-columns>${pane(`slot="start"`)}${pane()}${pane(`slot="end"`)}</bk-columns>`, 1200);
    const bottom = el.getBoundingClientRect().bottom;
    for (const [i, name] of ["start", "main", "end"].entries()) {
      const col = part(el, name);
      expect(col.scrollHeight, name).toBe(col.clientHeight);
      const p = el.querySelectorAll("bk-pane")[i];
      // The column keeps its padding.
      expect(Math.round(p.getBoundingClientRect().bottom)).toBe(Math.round(bottom - Number.parseFloat(getComputedStyle(col).paddingBottom)));
      expect(p.querySelector("[slot=footer]")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom);
    }
  });

  it("a pane beside other content, and a pane in a stack, keep the height of their content", async () => {
    const beside = await mount(`<bk-columns>${pane()}<p>More</p></bk-columns>`, 1200);
    expect(part(beside, "main").scrollHeight).toBeGreaterThan(1400);
    beside.querySelector("p")!.remove();
    await settle();
    await beside.updateComplete;
    expect(part(beside, "main").scrollHeight).toBe(part(beside, "main").clientHeight);
    const stack = await mount(`<bk-columns>${pane()}</bk-columns>`, 900);
    expect(part(stack, "frame").scrollHeight).toBeGreaterThan(1400);
  });
});
