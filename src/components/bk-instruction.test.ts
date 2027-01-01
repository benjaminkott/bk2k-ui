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
