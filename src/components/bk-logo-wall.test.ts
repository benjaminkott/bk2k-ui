import { afterEach, describe, expect, it } from "vitest";
import "./bk-logo-wall.js";
import "./bk-brand.js";
import { frames, settled } from "../test-utils.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-logo-wall", () => {
  it("wraps the logos and centres each row", async () => {
    document.body.innerHTML = `<div style="width:300px"><bk-logo-wall style="--bk-logo-wall-gap: 10px 20px">
      ${[1, 2, 3, 4, 5].map((i) => `<div style="width:80px; height:20px">${i}</div>`).join("")}</bk-logo-wall></div>`;
    await settled();
    await frames(2);
    const wall = document.querySelector("bk-logo-wall")!.getBoundingClientRect();
    const boxes = [...document.querySelectorAll("bk-logo-wall > div")].map((d) => d.getBoundingClientRect());
    // Three logos fit in a row of 300px: 3 × 80 + 2 × 20 = 280.
    const rows = new Map<number, DOMRect[]>();
    for (const b of boxes) rows.set(Math.round(b.top), [...(rows.get(Math.round(b.top)) ?? []), b]);
    expect([...rows.values()].map((r) => r.length)).toEqual([3, 2]);
    for (const row of rows.values()) {
      // The same space before the first logo and after the last one: the row stands in the centre.
      expect(row[0].left - wall.left).toBeCloseTo(wall.right - row[row.length - 1].right, 0);
      for (let i = 1; i < row.length; i++) expect(row[i].left - row[i - 1].right).toBeCloseTo(20, 0);
    }
    const [first, second] = [...rows.keys()];
    expect(second - first).toBeCloseTo(30, 0);
  });

  it("mutes the brands in it", async () => {
    document.body.innerHTML = `<p style="color: rgb(1 2 3)"><bk-logo-wall style="--bk-logo-wall-fg: rgb(10 20 30)"><bk-brand>Acme</bk-brand></bk-logo-wall></p>`;
    await settled();
    const brand = document.querySelector("bk-brand")!;
    expect(getComputedStyle(brand).getPropertyValue("--bk-brand-fg").trim()).toBe("rgb(10 20 30)");
    expect(getComputedStyle(brand).filter).toBe("grayscale(1)");
  });
});
