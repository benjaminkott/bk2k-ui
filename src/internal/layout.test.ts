import { describe, expect, it } from "vitest";
import { LayoutController } from "./layout.js";

const host = () => ({ isConnected: true, addController() {}, removeController() {}, requestUpdate() {}, updateComplete: Promise.resolve(true) });

describe("batched layout", () => {
  it("reads all components before any measured state changes, and coalesces duplicate requests", async () => {
    const calls: string[] = [];
    const a = new LayoutController(host(), () => { calls.push("read a"); return () => { calls.push("write a"); }; });
    const b = new LayoutController(host(), () => { calls.push("read b"); return () => { calls.push("write b"); }; });
    a.request();
    b.request();
    a.request();
    await Promise.all([a.done, b.done]);
    expect(calls).toEqual(["read a", "read b", "write a", "write b"]);
  });

  it("does not measure a disconnected host and can measure it after reconnection", async () => {
    const element = host();
    let reads = 0;
    const layout = new LayoutController(element, () => { reads++; return () => {}; });
    layout.request();
    const done = layout.done;
    element.isConnected = false;
    layout.hostDisconnected();
    await done;
    expect(reads).toBe(0);
    element.isConnected = true;
    layout.request();
    await layout.done;
    expect(reads).toBe(1);
  });

  it("a failed measurement rejects its completion without blocking another component", async () => {
    const failure = new Error("measurement failed");
    const broken = new LayoutController(host(), () => { throw failure; });
    let written = false;
    const good = new LayoutController(host(), () => () => { written = true; });
    broken.request();
    good.request();
    await expect(broken.done).rejects.toBe(failure);
    await good.done;
    expect(written).toBe(true);
  });
});
