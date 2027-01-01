import { expect, it } from "vitest";
import "./bk-instruction.js";

it("a screen reader hears a new instruction, not each change of the value", async () => {
  document.body.innerHTML = `<bk-instruction value="6 cm">Lower</bk-instruction>`;
  const el = document.querySelector("bk-instruction")!;
  await el.updateComplete;
  const line = el.shadowRoot!.querySelector("[role=status]")!;
  expect(line.contains(el.shadowRoot!.querySelector("slot:not([name])"))).toBe(true);
  expect(line.querySelector(".value")!.getAttribute("aria-live")).toBe("off");
  el.remove();
});

it("a value that has no room beside the text goes below it and stays inside", async () => {
  document.body.innerHTML = `<div style="width: 372px"><bk-instruction icon="arrow-down" value="6 cm">Lower</bk-instruction><bk-instruction icon="arrow-down" value="7 stops too dark">Too dark</bk-instruction></div>`;
  const [short, long] = document.querySelectorAll("bk-instruction");
  await Promise.all([short.updateComplete, long.updateComplete]);
  const box = (el: Element, part: string) => el.shadowRoot!.querySelector(part)!.getBoundingClientRect();
  expect(box(short, ".value").top).toBeLessThan(box(short, ".words > span").bottom);
  expect(box(long, ".value").top).toBeGreaterThanOrEqual(box(long, ".words > span").bottom);
  expect(box(long, ".value").right).toBeLessThanOrEqual(long.getBoundingClientRect().right);
  // The text stays on one line.
  expect(box(long, ".words > span").height).toBeLessThan(box(short, ".words > span").height * 1.5);
  document.body.innerHTML = "";
});
