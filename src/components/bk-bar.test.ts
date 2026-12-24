import { afterEach, describe, expect, it } from "vitest";
import "./bk-bar.js";
import type { BkBar } from "./bk-bar.js";
import { settled } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const box = (w: number) => `width:${w}px;height:20px;flex:none`;

async function mount(markup: string, width: number) {
  const host = document.createElement("div");
  host.style.cssText = `width:${width}px;display:flex;--bk-bar-gap:0px;--bk-bar-start-min:100px`;
  host.innerHTML = `<style>bk-bar span { display: inline-block } bk-bar [hidden] { display: none }</style>${markup}`;
  document.body.append(host);
  await settle();
  const bar = host.querySelector<BkBar>("bk-bar")!;
  await bar.updateComplete;
  await frame();
  return { host, bar };
}
const hidden = (host: HTMLElement) => [...host.querySelectorAll<HTMLElement>("[data-bar-priority]")].filter((el) => el.hidden).map((el) => el.id);
async function resize(host: HTMLElement, width: number) {
  host.style.width = `${width}px`;
  await frame();
}

const ROW = `<bk-bar>
  <span style="${box(100)}"></span><span id="words" data-bar-priority="2" style="${box(40)}"></span>
  <span slot="end" id="a" data-bar-priority style="${box(30)}"></span>
  <span slot="end" id="b" data-bar-priority style="${box(30)}"></span>
  <span slot="end" style="${box(30)}"></span>
</bk-bar>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-bar", () => {
  it("in a column taller than its content, the bar keeps the height of its content", async () => {
    const host = document.createElement("div");
    host.style.cssText = "display:flex;flex-direction:column;height:300px";
    host.innerHTML = `<bk-bar><span style="${box(40)}"></span></bk-bar>`;
    document.body.append(host);
    await settle();
    await frame();
    expect(host.querySelector("bk-bar")!.getBoundingClientRect().height).toBe(20);
  });

  it("shows everything while it fits on one line", async () => {
    const { host } = await mount(ROW, 400);
    expect(hidden(host)).toEqual([]);
  });

  it("priority: items give way lowest first (the last of equals first) before the end wraps, and come back", async () => {
    const { host } = await mount(ROW, 400);
    await resize(host, 210);
    expect(hidden(host)).toEqual(["b"]);
    await resize(host, 175);
    expect(hidden(host)).toEqual(["a", "b"]);
    await resize(host, 150);
    expect(hidden(host)).toEqual(["words", "a", "b"]);
    await resize(host, 400);
    expect(hidden(host)).toEqual([]);
  });

  it("priority: an item the app hid stays hidden, and items of an inner bar are not this bar's", async () => {
    const { host } = await mount(`<bk-bar>
      <span style="${box(100)}"></span>
      <span slot="end" id="own" data-bar-priority hidden style="${box(30)}"></span>
      <bk-bar slot="end" style="flex:none"><span id="inner" data-bar-priority style="${box(30)}"></span></bk-bar>
    </bk-bar>`, 400);
    await resize(host, 120);
    expect(host.querySelector<HTMLElement>("#own")!.hidden).toBe(true);
    await resize(host, 400);
    expect(host.querySelector<HTMLElement>("#own")!.hidden).toBe(true);
    expect(host.querySelector<HTMLElement>("#inner")!.hidden).toBe(false);
  });

  it("without room for anything the end wraps under the start", async () => {
    const { host, bar } = await mount(ROW, 120);
    expect(hidden(host)).toEqual(["words", "a", "b"]);
    const start = bar.shadowRoot!.querySelector("[part=start]")!.getBoundingClientRect();
    const end = bar.shadowRoot!.querySelector("[part=end]")!.getBoundingClientRect();
    expect(end.top).toBeGreaterThanOrEqual(start.bottom);
  });

  it("uncut: items give way while marked text is cut short, before the row has to wrap", async () => {
    const { host } = await mount(`<bk-bar style="--bk-bar-start-min:0px">
      <span style="display:flex;flex:1 1 auto;min-width:0;width:100%">
        <i id="name" data-bar-uncut style="flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap">a-project-name-that-is-long</i>
        <i id="extra" data-bar-priority style="display:inline-block;flex:none;width:60px"></i>
      </span>
      <span slot="end" style="${box(30)}"></span>
    </bk-bar>`, 600);
    const name = host.querySelector<HTMLElement>("#name")!;
    expect(hidden(host)).toEqual([]);
    await resize(host, name.scrollWidth + 60 + 30 - 20);
    expect(hidden(host)).toEqual(["extra"]);
    await resize(host, 600);
    expect(hidden(host)).toEqual([]);
  });

  it("uncut: fits again when the marked text gets cut while the bar keeps its size", async () => {
    const { host } = await mount(`<bk-bar style="--bk-bar-start-min:0px">
      <span style="display:flex;flex:1 1 auto;min-width:0">
        <i id="icon" style="display:inline-block;flex:none;width:0px"></i>
        <i id="name" data-bar-uncut style="flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap">a-project-name</i>
        <i id="extra" data-bar-priority style="display:inline-block;flex:none;width:60px"></i>
      </span>
    </bk-bar>`, 400);
    const name = host.querySelector<HTMLElement>("#name")!;
    const room = 400 - name.scrollWidth - 60;
    expect(hidden(host)).toEqual([]);
    host.querySelector<HTMLElement>("#icon")!.style.width = `${room + 20}px`;
    await frame();
    await frame();
    expect(hidden(host)).toEqual(["extra"]);
  });
});

describe("bk-bar start slot", () => {
  const START = (dir = "") => `<bk-bar ${dir}>
    <span slot="start" id="s" style="${box(30)}"></span>
    <span id="m" style="width:50px;height:20px"></span>
    <span slot="end" id="e" style="${box(30)}"></span>
  </bk-bar>`;
  const rect = (host: HTMLElement, id: string) => host.querySelector(`#${id}`)!.getBoundingClientRect();

  it("start keeps its width and the default content fills between start and end", async () => {
    const { host } = await mount(START(), 400);
    const [s, m, e] = ["s", "m", "e"].map((id) => rect(host, id));
    expect(s.width).toBe(30);
    expect(s.left).toBeLessThan(m.left);
    expect(m.width).toBeGreaterThan(50);
    expect(m.right).toBeCloseTo(e.left, 0);
    expect(e.width).toBe(30);
  });

  it("without start the default content keeps its width", async () => {
    const { host } = await mount(START().replace(' slot="start"', ""), 400);
    expect(rect(host, "m").width).toBe(50);
  });

  it("with dir=rtl the start is on the right", async () => {
    const { host } = await mount(START('dir="rtl"'), 400);
    const [s, m, e] = ["s", "m", "e"].map((id) => rect(host, id));
    expect(s.left).toBeGreaterThan(m.left);
    expect(e.left).toBeLessThan(m.left);
  });
});

describe("bk-bar dynamic composition", () => {
  it("refits edited text at a fixed width and height, then restores optional content", async () => {
    const { host, bar } = await mount(`<bk-bar style="height:20px;--bk-bar-start-min:0px">
      <span style="display:flex;flex:1 1 auto;min-width:0">
        <i id="name" data-bar-uncut style="flex:1;min-width:0;overflow:hidden;white-space:nowrap">Draft</i>
        <i id="extra" data-bar-priority style="flex:none;width:60px"></i>
      </span>
    </bk-bar>`, 200);
    const name = host.querySelector<HTMLElement>("#name")!;
    const initial = bar.getBoundingClientRect();
    const text = name.firstChild as Text;
    text.replaceData(0, text.length, "Review the changes with the entire project team");
    await expect.poll(() => hidden(host)).toEqual(["extra"]);
    expect(bar.getBoundingClientRect().width).toBe(initial.width);
    expect(bar.getBoundingClientRect().height).toBe(initial.height);
    text.replaceData(0, text.length, "Draft");
    await expect.poll(() => hidden(host)).toEqual([]);
  });

  it("reacts to changed priorities without a resize", async () => {
    const { host, bar } = await mount(ROW, 210);
    await expect.poll(() => hidden(host)).toEqual(["b"]);
    host.querySelector<HTMLElement>("#b")!.dataset.barPriority = "3";
    await settled();
    await bar.updateComplete;
    expect(hidden(host)).toEqual(["a"]);
  });

  it("keeps an app-hidden item hidden after the bar previously hid it", async () => {
    const { host } = await mount(ROW, 210);
    await expect.poll(() => hidden(host)).toEqual(["b"]);
    const item = host.querySelector<HTMLElement>("#b")!;
    item.hidden = true;
    await settled();
    await resize(host, 400);
    await settled();
    expect(hidden(host)).toEqual(["b"]);
  });

  it("cleans up a pending fit on disconnect and refits on reconnect", async () => {
    const { host, bar } = await mount(ROW, 210);
    await expect.poll(() => hidden(host)).toEqual(["b"]);
    host.querySelector<HTMLElement>("#b")!.dataset.barPriority = "3";
    bar.remove();
    await bar.updateComplete;
    expect(hidden(host)).toEqual([]);
    host.append(bar);
    await settled();
    await expect.poll(() => hidden(host)).toEqual(["a"]);
  });

  it("bars of one frame read the layout together before one of them hides an item", async () => {
    const { host } = await mount(`<div style="inline-size: 100%">${ROW}${ROW}</div>`, 400);
    const log: string[] = [];
    const bars = [...host.querySelectorAll<BkBar>("bk-bar")];
    bars.forEach((bar, n) => {
      const first = bar.querySelector<HTMLElement>("span")!;
      const read = first.getBoundingClientRect.bind(first);
      first.getBoundingClientRect = () => (log.push(`read ${n}`), read());
      const item = bar.querySelector<HTMLElement>("#b")!;
      Object.defineProperty(item, "hidden", {
        configurable: true,
        get: () => item.hasAttribute("hidden"),
        set: (on: boolean) => { if (on) log.push(`hide ${n}`); item.toggleAttribute("hidden", on); },
      });
    });
    await resize(host, 210);
    await settled();
    expect(log.slice(0, 4)).toEqual(["read 0", "read 1", "hide 0", "hide 1"]);
    for (const bar of bars) expect([...bar.querySelectorAll<HTMLElement>("[data-bar-priority]")].filter((el) => el.hidden).map((el) => el.id)).toEqual(["b"]);
  });
});
