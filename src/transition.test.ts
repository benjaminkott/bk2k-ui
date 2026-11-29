import { describe, expect, it } from "vitest";
import { transition } from "./transition.js";

describe("transition()", () => {
  it("runs the update and resolves when the DOM is updated", async () => {
    let ran = false;
    await transition(() => { ran = true; });
    expect(ran).toBe(true);
  });

  it("waits for an async update", async () => {
    const order: string[] = [];
    await transition(async () => { await new Promise((r) => setTimeout(r, 10)); order.push("updated"); });
    order.push("done");
    expect(order).toEqual(["updated", "done"]);
  });
});
