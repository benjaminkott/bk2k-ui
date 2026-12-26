import { afterEach, describe, expect, it } from "vitest";
import "./bk-panel.js";
import "./bk-pane.js";
import "./bk-stage.js";
import type { BkStage } from "./bk-stage.js";
import { settled } from "../testing.js";

async function mount(markup: string, box = "width:400px;height:300px") {
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:10px;top:20px;${box}`;
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const stage = host.querySelector<BkStage>("bk-stage")!;
  return { host, stage, frame: () => part(stage, "frame") };
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`)!.getBoundingClientRect();
const box = (r: DOMRect) => [r.x, r.y, r.width, r.height];
afterEach(() => { document.body.innerHTML = ""; });

describe("bk-stage", () => {
  it("the frame is as large as the space allows, in the middle", async () => {
    const { stage, frame } = await mount("<bk-stage></bk-stage>");
    expect(box(frame())).toEqual([10, 20 + 37, 400, 225]);
    stage.ratio = "9/16";
    await stage.updateComplete;
    // 300 high, 168.75 wide: rounded down to whole pixels, so the frame is never larger than the space.
    expect(frame().width).toBe(168);
    expect(frame().height).toBe(299);
    expect(frame().x).toBe(10 + 116);
  });

  it("the frame lies on whole pixels in a space with fractions", async () => {
    const { frame } = await mount('<bk-stage ratio="4/3"></bk-stage>', "width:333.4px;height:201.7px");
    for (const n of box(frame())) expect(Number.isInteger(n)).toBe(true);
    expect(frame().width / frame().height).toBeCloseTo(4 / 3, 1);
  });

  it("reads a number and a fraction; a text without a ratio gives 16/9", async () => {
    const { stage, frame } = await mount("<bk-stage></bk-stage>", "width:320px;height:320px");
    for (const [ratio, height] of [["2", 160], ["1080 / 1080", 320], ["wide", 180], ["0/9", 180], ["", 180], ["16/", 180]] as const) {
      stage.ratio = ratio;
      await stage.updateComplete;
      expect(frame().height, ratio).toBe(height);
    }
  });

  it("without a height of the container, the width gives the height", async () => {
    const { stage } = await mount('<bk-stage ratio="2/1"></bk-stage>', "width:400px");
    expect(stage.offsetHeight).toBe(200);
    expect(part(stage, "frame").height).toBe(200);
  });

  it("content and layers cover the frame; the frame cuts only the content", async () => {
    const { host, stage, frame } = await mount('<bk-stage><canvas width="10" height="10"></canvas><div id="a" slot="overlay"></div><div id="b" slot="overlay"></div></bk-stage>');
    for (const el of [host.querySelector("canvas")!, ...host.querySelectorAll("#a, #b")]) expect(box(el.getBoundingClientRect())).toEqual(box(frame()));
    expect(getComputedStyle(host.querySelector("canvas")!).objectFit).toBe("contain");
    expect(getComputedStyle(stage.shadowRoot!.querySelector(".frame")!).overflow).toBe("hidden");
    expect(getComputedStyle(stage.shadowRoot!.querySelector(".overlay")!).overflow).toBe("visible");
  });

  it("the top layer takes the pointer; without layers the content does", async () => {
    const { host } = await mount('<bk-stage><canvas></canvas><div id="a" slot="overlay"></div></bk-stage>');
    const at = () => document.elementFromPoint(200, 150)!.localName;
    expect(at()).toBe("div");
    host.querySelector("#a")!.remove();
    expect(at()).toBe("canvas");
  });

  it("pointAt gives fractions of the frame, from the left in each writing direction, and the nearest edge outside", async () => {
    const { host, stage, frame } = await mount("<bk-stage></bk-stage>");
    const f = frame();
    for (const dir of ["ltr", "rtl"]) {
      host.dir = dir;
      expect(box(frame())).toEqual(box(f));
      expect(stage.pointAt(f.x + 100, f.y + f.height / 2)).toEqual({ x: 0.25, y: 0.5 });
      expect(stage.pointAt(-50, 5000)).toEqual({ x: 0, y: 1 });
    }
  });

  it("pointAt is right on a stage that the app scales", async () => {
    const { host, stage, frame } = await mount("<bk-stage></bk-stage>");
    host.style.transform = "scale(0.5)";
    const f = frame();
    expect(f.width).toBe(200);
    expect(stage.pointAt(f.x + 50, f.y)).toEqual({ x: 0.25, y: 0 });
  });

  it("is a group with a name only with a label", async () => {
    const { stage } = await mount('<bk-stage label="Preview"></bk-stage>');
    const internals = (stage as unknown as { internals: ElementInternals }).internals;
    expect([internals.role, internals.ariaLabel]).toEqual(["group", "Preview"]);
    stage.label = "";
    await stage.updateComplete;
    expect(internals.role).toBe(null);
  });

  it("fills the free height of a panel and keeps its padding", async () => {
    const { host, stage, frame } = await mount('<bk-panel heading="Preview"><p>Text</p><bk-stage ratio="1"></bk-stage></bk-panel>');
    const panel = host.querySelector("bk-panel")!;
    const body = panel.shadowRoot!.querySelector(".body")!;
    expect(body.scrollHeight).toBe(body.clientHeight);
    expect(stage.getBoundingClientRect().bottom).toBeLessThanOrEqual(panel.getBoundingClientRect().bottom);
    expect(panel.getBoundingClientRect().bottom - frame().bottom).toBeGreaterThanOrEqual(8);
    expect(frame().height).toBeGreaterThan(100);
  });

  it("fills the free height of a pane", async () => {
    const { host, stage } = await mount('<bk-pane><p slot="header">Head</p><bk-stage></bk-stage></bk-pane>');
    const pane = host.querySelector("bk-pane")!.getBoundingClientRect();
    expect(stage.getBoundingClientRect().bottom).toBeCloseTo(pane.bottom, 0);
    expect(stage.offsetHeight).toBeGreaterThan(200);
  });
});
