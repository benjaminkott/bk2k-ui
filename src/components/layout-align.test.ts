import { expect, it } from "vitest";
import "./bk-cluster.js";
import "./bk-stack.js";
import { frames, settled } from "../test-utils.js";

it("the align attribute does not align text (legacy HTML presentational hint)", async () => {
  document.body.innerHTML = `<div style="text-align:left"><bk-cluster align="end"><span>x</span></bk-cluster><bk-stack align="center"><span>y</span></bk-stack></div>`;
  await settled();
  const [c, s] = [document.querySelector("bk-cluster")!, document.querySelector("bk-stack")!];
  expect(getComputedStyle(c).textAlign).toBe("left");
  expect(getComputedStyle(s).textAlign).toBe("left");
  // Compare with a reference: Chromium 159 serializes `flex-end` as `flow-end`.
  const ref = document.createElement("div");
  ref.style.cssText = "display:flex;align-items:flex-end";
  document.body.append(ref);
  expect(getComputedStyle(c).alignItems).toBe(getComputedStyle(ref).alignItems);
});

it("bk-columns keeps content in the wide track when the start column is empty", async () => {
  await import("./bk-columns.js");
  document.body.innerHTML = `<div style="width:1400px;height:600px"><bk-columns><div>content</div><div slot="end">details</div></bk-columns></div>`;
  const cols = document.querySelector("bk-columns")!;
  await settled();
  await frames(2);
  const main = cols.shadowRoot!.querySelector<HTMLElement>(".col.main")!;
  const end = cols.shadowRoot!.querySelector<HTMLElement>(".col.end")!;
  expect(cols.getAttribute("mode")).toBe("split");
  expect(main.getBoundingClientRect().width).toBeGreaterThan(800);
  expect(end.getBoundingClientRect().right).toBeLessThanOrEqual(1400 + 1);
});

it("bk-bar puts its content at the start and the end slot at the end", async () => {
  await import("./bk-bar.js");
  document.body.innerHTML = `<bk-bar style="width:600px"><span id="a">Title</span><button id="b" slot="end">Go</button></bk-bar>
    <bk-bar id="only-start" style="width:600px"><span>Only start</span></bk-bar>`;
  const bar = document.querySelector("bk-bar") as HTMLElement & { updateComplete: Promise<unknown> };
  await bar.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
  const box = bar.getBoundingClientRect();
  expect(document.getElementById("a")!.getBoundingClientRect().left).toBe(box.left);
  expect(Math.round(document.getElementById("b")!.getBoundingClientRect().right)).toBe(Math.round(box.right));
  const only = document.getElementById("only-start")!;
  expect(only.shadowRoot!.querySelector<HTMLElement>("[part=end]")!.hidden).toBe(true);
});

it("bk-card lays out its regions: actions at the end of the header, footer items at the end", async () => {
  await import("./bk-card.js");
  document.body.innerHTML = `<bk-card style="width:400px"><strong slot="header">Title</strong><button id="act" slot="actions">More</button>
    Body<button id="foot" slot="footer">Open</button></bk-card>`;
  const card = document.querySelector("bk-card") as HTMLElement & { updateComplete: Promise<unknown> };
  await card.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
  const inner = card.shadowRoot!.querySelector(".inner")!.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(card.shadowRoot!.querySelector(".inner")!).paddingRight);
  for (const id of ["act", "foot"]) expect(Math.round(document.getElementById(id)!.getBoundingClientRect().right)).toBe(Math.round(inner.right - pad));
});

it("bk-bar keeps a short start and a long end on one line while they fit", async () => {
  await import("./bk-bar.js");
  document.body.innerHTML = `<bk-bar style="width:260px"><span id="s" style="display:inline-block;width:60px">x</span>
    <span id="e" slot="end" style="display:inline-block;width:170px">y</span></bk-bar>`;
  const bar = document.querySelector("bk-bar") as HTMLElement & { updateComplete: Promise<unknown> };
  await bar.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
  expect(document.getElementById("e")!.getBoundingClientRect().top).toBe(document.getElementById("s")!.getBoundingClientRect().top);
});
