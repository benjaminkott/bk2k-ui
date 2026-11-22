import { afterEach, describe, expect, it } from "vitest";
import "./bk-stat-group.js";
import type { BkStatGroup } from "./bk-stat-group.js";
import { mount } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));
const cells = (n: number) => Array.from({ length: n }, (_, i) => `<div style="height:40px">${i}</div>`).join("");
const boxes = (el: BkStatGroup) => [...el.children].map((c) => c.getBoundingClientRect());

describe("bk-stat-group", () => {
  it("shares the row and wraps below the minimum width", async () => {
    const el = await mount<BkStatGroup>(`<bk-stat-group min="150px" style="width: 400px">${cells(4)}</bk-stat-group>`, "bk-stat-group");
    const b = boxes(el);
    expect(b[0].top).toBe(b[1].top);
    expect(b[2].top).toBeGreaterThan(b[0].top);
  });

  it("divided: the content lines up with the host edges and only inner lines show", async () => {
    const el = await mount<BkStatGroup>(`<bk-stat-group divided min="150px" style="width: 400px; --bk-stat-group-padding-inline: 16px; --bk-stat-group-padding-block: 12px">${cells(3)}</bk-stat-group>`, "bk-stat-group");
    const host = el.getBoundingClientRect();
    const first = el.children[0] as HTMLElement;
    const firstContent = first.getBoundingClientRect().left + 1 + 16; // line + padding
    expect(Math.round(firstContent)).toBe(Math.round(host.left));
    expect(getComputedStyle(el).overflow).toBe("clip");
    const style = getComputedStyle(first);
    expect(style.borderInlineStartWidth).toBe("1px");
    // The first cell starts outside the host: its start and top lines are clipped.
    expect(first.getBoundingClientRect().left).toBeLessThan(host.left);
    expect(first.getBoundingClientRect().top).toBeLessThan(host.top);
  });
});
