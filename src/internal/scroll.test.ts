import { afterEach, describe, expect, it } from "vitest";
import { revealInside } from "./scroll.js";

afterEach(() => (document.body.innerHTML = ""));

describe("revealInside", () => {
  it("scrolls the list of the component to the row, never the page", () => {
    document.body.innerHTML = `<div style="height: 3000px"></div>
      <div id="host"><div id="list" style="height: 60px; overflow: auto">${Array.from({ length: 20 }, (_, i) => `<div style="height: 20px" id="r${i}">${i}</div>`).join("")}</div></div>
      <div style="height: 3000px"></div>`;
    window.scrollTo(0, 0);
    const list = document.getElementById("list")!;
    revealInside(document.getElementById("r10"), document.getElementById("host")!);
    expect(window.scrollY).toBe(0);
    // Nearest: the row ends at the bottom of the list.
    expect(list.scrollTop).toBe(10 * 20 + 20 - 60);
    revealInside(document.getElementById("r2"), document.getElementById("host")!);
    expect(list.scrollTop).toBe(2 * 20);
  });

  it("moves nothing when the list does not scroll", () => {
    document.body.innerHTML = `<div style="height: 3000px"></div><div id="host"><div id="r">row</div></div>`;
    window.scrollTo(0, 0);
    revealInside(document.getElementById("r"), document.getElementById("host")!);
    expect(window.scrollY).toBe(0);
  });
});
