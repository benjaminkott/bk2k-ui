import { afterEach, describe, expect, it, vi } from "vitest";
import "./components/bk-progress.js";
import type { BkProgress } from "./components/bk-progress.js";
import { trackProgress } from "./progress.js";

const film = () => trackProgress([{ id: "a", size: 30 }, { id: "b", size: 90 }]);

describe("trackProgress", () => {
  afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

  it("computes the whole from the parts, in their unit", () => {
    const t = film();
    expect([t.state, t.value, t.max]).toEqual(["waiting", 0, 120]);
    t.report({ a: 30, b: 30 });
    expect([t.state, t.value, t.done]).toEqual(["running", 60, 1]);
    t.report({ b: 500 });
    expect([t.state, t.value, t.done]).toEqual(["done", 120, 2]);
  });

  it("a late or a broken report moves nothing back and tells nobody", () => {
    const t = film(), heard = vi.fn();
    t.report({ b: 40 });
    const off = t.subscribe(heard);
    t.report({ b: 20, unknown: 3 });
    t.report({ b: Number.NaN });
    expect(t.part("b")).toEqual({ id: "b", size: 90, value: 40, state: "running" });
    expect(heard).not.toHaveBeenCalled();
    t.report({ b: 41 });
    off();
    t.report({ b: 42 });
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("a failed part ends the whole as failed only when nothing else is left, and starts again from 0", () => {
    const t = film();
    t.report({ a: 10 });
    t.setState("a", "failed");
    expect(t.state).toBe("running");
    t.setState("b", "done");
    expect([t.state, t.value]).toEqual(["failed", 100]);
    t.restart("a");
    expect([t.part("a")!.state, t.part("a")!.value, t.part("b")!.state]).toEqual(["waiting", 0, "done"]);
  });

  it("takes parts and sizes that come later", () => {
    const t = film();
    t.report({ a: 20 });
    t.add([{ id: "a", size: 40 }, { id: "c", size: 10 }]);
    expect([t.max, t.value, t.parts.map((p) => p.id)]).toEqual([140, 20, ["a", "b", "c"]]);
  });

  it("estimates the time left without the parts that failed", () => {
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const t = film();
    t.report({ a: 10 });
    expect(t.secondsLeft).toBeUndefined();
    now = 10_000;
    t.report({ a: 20 });
    expect(t.secondsLeft).toBeCloseTo(100);
    t.setState("a", "failed");
    expect(t.secondsLeft).toBeCloseTo(90);
  });

  it("follow() moves a bar: no value before the first number of a part, and no work at the end", () => {
    const t = film(), whole = document.createElement("bk-progress") as BkProgress, part = document.createElement("bk-progress") as BkProgress;
    document.body.append(whole, part);
    t.follow(whole);
    const off = t.follow(part, "b");
    expect([part.value, part.running]).toEqual([0, false]);
    t.setState("b", "running");
    expect([part.value, part.max, part.running]).toEqual([undefined, 90, true]);
    t.report({ b: 45 });
    expect([part.value, whole.value, whole.max, whole.running]).toEqual([45, 45, 120, true]);
    off();
    t.report({ a: 30, b: 90 });
    expect([part.value, whole.value, whole.running]).toEqual([45, 120, false]);
  });
});
