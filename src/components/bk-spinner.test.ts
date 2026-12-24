import { afterEach, describe, expect, it } from "vitest";
import "./bk-spinner.js";
import type { BkSpinner } from "./bk-spinner.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkSpinner> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as BkSpinner;
  await el.updateComplete;
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-spinner", () => {
  it("is a status named by label, hidden without", async () => {
    const named = await mount(`<bk-spinner label="Loading"></bk-spinner>`);
    expect(internals(named).role).toBe("status");
    expect(internals(named).ariaLabel).toBe("Loading");
    const plain = await mount(`<bk-spinner></bk-spinner>`);
    expect(internals(plain).ariaHidden).toBe("true");
  });

  it("draws a ring by default and a pulse line with variant=pulse", async () => {
    const ring = await mount(`<bk-spinner></bk-spinner>`);
    expect(ring.shadowRoot!.querySelectorAll("circle")).toHaveLength(2);
    const pulse = await mount(`<bk-spinner variant="pulse" style="--bk-spinner-color: rgb(1, 2, 3)"></bk-spinner>`);
    const beat = pulse.shadowRoot!.querySelector("path.beat")!;
    expect(pulse.shadowRoot!.querySelector("circle")).toBeNull();
    expect(pulse.shadowRoot!.querySelector("path.track")).not.toBeNull();
    expect(getComputedStyle(beat).stroke).toBe("rgb(1, 2, 3)");
  });

  it("takes its own colour for pulse, which the ring ignores", async () => {
    const pulse = await mount(`<bk-spinner variant="pulse" style="--bk-spinner-pulse-color: rgb(4, 5, 6); color: rgb(1, 2, 3)"></bk-spinner>`);
    expect(getComputedStyle(pulse.shadowRoot!.querySelector("path.beat")!).stroke).toBe("rgb(4, 5, 6)");
    const ring = await mount(`<bk-spinner style="--bk-spinner-pulse-color: rgb(4, 5, 6); color: rgb(1, 2, 3)"></bk-spinner>`);
    expect(getComputedStyle(ring.shadowRoot!.querySelector("circle.arc")!).stroke).toBe("rgb(1, 2, 3)");
  });

  it("is 1em wide, so it follows the text", async () => {
    const el = await mount(`<bk-spinner variant="pulse" style="font-size: 20px"></bk-spinner>`);
    expect(el.getBoundingClientRect().width).toBe(20);
  });

  it("animates only transforms, and the beat stands still on the trace", async () => {
    for (const variant of ["ring", "pulse"]) {
      const el = await mount(`<bk-spinner variant="${variant}" style="--bk-spinner-size: 100px"></bk-spinner>`);
      const running = [...el.shadowRoot!.querySelectorAll("*")].flatMap((x) => x.getAnimations());
      expect(running.length).toBeGreaterThan(0);
      for (const a of running) {
        const props = (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k));
        expect(props.filter((k) => !["offset", "computedOffset", "easing", "composite", "transform"].includes(k))).toEqual([]);
      }
      if (variant === "ring") continue;
      for (const time of [0, 300, 650, 1100]) {
        for (const a of running) { a.pause(); a.currentTime = time; }
        const left = (path: string) => el.shadowRoot!.querySelector(path)!.getBoundingClientRect().left;
        expect(left("path.beat")).toBeCloseTo(left("path.track"), 1);
      }
    }
  });
});
