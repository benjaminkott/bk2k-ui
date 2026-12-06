import { afterEach, describe, expect, it } from "vitest";
import "./bk-stat-group.js";
import "./bk-stat.js";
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

  it("a large value keeps inside its stat: the stat takes the width of its value and wraps to the next row", async () => {
    const stat = (v: string) => `<bk-stat size="lg" lang="de" label="Ziel" value="${v}"></bk-stat>`;
    const el = await mount<BkStatGroup>(`<bk-stat-group divided min="11rem" style="width: 540px">${stat("8500")}${stat("8650")}${stat("7700")}</bk-stat-group>`, "bk-stat-group");
    for (const s of el.children) (s as HTMLElement & { valueFormat: Intl.NumberFormatOptions }).valueFormat = { style: "currency", currency: "EUR", maximumFractionDigits: 0 };
    await Promise.all([...el.children].map((c) => (c as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete));
    for (const s of el.children) {
      const cell = s.getBoundingClientRect();
      const value = s.shadowRoot!.querySelector(".value")!.getBoundingClientRect();
      expect(value.right).toBeLessThanOrEqual(cell.right + 0.5);
    }
  });

  it("divided: the content lines up with the host edges and only inner lines show", async () => {
    const el = await mount<BkStatGroup>(`<bk-stat-group divided min="150px" style="width: 400px; --bk-stat-group-padding-inline: 16px; --bk-stat-group-padding-block: 12px">${cells(3)}</bk-stat-group>`, "bk-stat-group");
    const host = el.getBoundingClientRect();
    const first = el.children[0] as HTMLElement;
    const firstContent = first.getBoundingClientRect().left + 1 + 16; // line + padding
    expect(Math.round(firstContent)).toBe(Math.round(host.left));
    expect(getComputedStyle(el.shadowRoot!.querySelector(".clip")!).overflow).toBe("clip");
    const style = getComputedStyle(first);
    expect(style.borderInlineStartWidth).toBe("1px");
    // The first cell starts outside the host: its start and top lines are clipped.
    expect(first.getBoundingClientRect().left).toBeLessThan(host.left);
    expect(first.getBoundingClientRect().top).toBeLessThan(host.top);
  });

  it("divided: a taller host that centres its content still hides the top line of the first row", async () => {
    const el = await mount<BkStatGroup>(`<bk-stat-group divided style="width: 400px; height: 200px; display: grid; align-content: center">${cells(2)}</bk-stat-group>`, "bk-stat-group");
    const clip = el.shadowRoot!.querySelector(".clip")!.getBoundingClientRect();
    const first = el.children[0].getBoundingClientRect();
    // The top line of the first row lies above the clipping box.
    expect(first.top).toBeLessThan(clip.top);
    expect(clip.height).toBeLessThan(200);
  });
});
