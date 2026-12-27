import { describe, expect, it } from "vitest";
import { guidesOf, inBox, moveBox, outerBox, resizeBox, turnBox, type TransformBox } from "./transform-box.js";

const box = (more: Partial<TransformBox> = {}): TransformBox => ({ x: 500, y: 300, width: 200, height: 100, rotation: 0, ...more });
const guides = guidesOf(1920, 1080, []);

describe("transform-box", () => {
  it("moves by whole pixels, and snaps the middle and the edges", () => {
    expect(moveBox(box(), 10.4, -3.6).box).toMatchObject({ x: 510, y: 296 });
    expect(moveBox(box(), 455, 0, guides, 8)).toMatchObject({ box: { x: 960 }, reached: { x: 960, y: undefined } });
    expect(moveBox(box(), -397, 0, guides, 8)).toMatchObject({ box: { x: 100 }, reached: { x: 0 } });
    // A quarter turn: the outer edges count.
    expect(moveBox(box({ rotation: 90 }), 0, -196, guides, 8)).toMatchObject({ box: { y: 100 }, reached: { y: 0 } });
    expect(moveBox(box(), 455, 0, guidesOf(1920, 1080, [box({ x: 957, y: 900 })]), 8).box.x).toBe(957);
  });

  it("resizes from each grip, and the opposite side stays", () => {
    expect(resizeBox(box(), 1, 1, 20, 10, false).box).toMatchObject({ x: 510, y: 305, width: 220, height: 110 });
    expect(resizeBox(box(), -1, 0, 20, 99, false).box).toMatchObject({ x: 510, y: 300, width: 180, height: 100 });
    const turned = resizeBox(box({ rotation: 90 }), 1, 0, 0, 40, false).box;
    expect(turned).toMatchObject({ x: 500, y: 320, width: 240, height: 100 });
  });

  it("keeps the ratio, also at a guide and at the smallest size", () => {
    expect(resizeBox(box(), 1, 1, 100, 50, true).box).toMatchObject({ width: 300, height: 150, x: 550, y: 325 });
    const { box: snapped, reached } = resizeBox(box({ x: 1700, y: 500 }), 1, 1, 117, 58, true, guides, 8);
    expect(reached.x).toBe(1920);
    expect(snapped).toMatchObject({ width: 320, height: 160 });
    const small = resizeBox(box(), 1, 1, -900, -900, true).box;
    expect([small.width, small.height]).toEqual([16, 8]);
    expect(resizeBox(box(), 1, 1, -900, -900, false).box).toMatchObject({ width: 8, height: 8, x: 404, y: 254 });
  });

  it("turns, snaps to an eighth of a turn and goes in steps", () => {
    expect(turnBox(box(), 12.4).rotation).toBe(12);
    expect(turnBox(box(), 43, 1, 3).rotation).toBe(45);
    expect(turnBox(box(), 50, 15, 3).rotation).toBe(45);
    expect(turnBox(box(), 270).rotation).toBe(-90);
  });

  it("knows the outer box and the points inside", () => {
    expect(outerBox(box({ rotation: 90 }))).toEqual({ left: 450, right: 550, top: 200, bottom: 400 });
    expect(inBox(box({ rotation: 90 }), 500, 390)).toBe(true);
    expect(inBox(box({ rotation: 90 }), 590, 300)).toBe(false);
  });
});
