import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";

afterEach(() => { document.body.innerHTML = ""; });

describe("test setup", () => {
  it("parkPointer() moves the real pointer off an element that fills the page", async () => {
    const area = document.createElement("div");
    area.style.cssText = "position:fixed;inset:0";
    document.body.append(area);
    await userEvent.hover(area);
    expect(area.matches(":hover")).toBe(true);
    await commands.parkPointer();
    await expect.poll(() => area.matches(":hover")).toBe(false);
  });
});
