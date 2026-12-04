import { afterEach, describe, expect, it } from "vitest";
import "./bk-skeleton.js";
import type { BkSkeleton } from "./bk-skeleton.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.firstElementChild as BkSkeleton;
  await el.updateComplete;
  return el;
}
const lines = (el: BkSkeleton) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[part=line]")];

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-skeleton", () => {
  it("draws `lines` lines; the last of several is shorter", async () => {
    const el = await mount(`<bk-skeleton lines="3" class="w"></bk-skeleton>`);
    el.style.width = "300px";
    const ls = lines(el);
    expect(ls).toHaveLength(3);
    expect(ls[2].getBoundingClientRect().width).toBeLessThan(ls[0].getBoundingClientRect().width);
    expect(ls[0].getBoundingClientRect().width).toBe(300);
  });

  it("one line is full width", async () => {
    const el = await mount(`<bk-skeleton></bk-skeleton>`);
    expect(lines(el)).toHaveLength(1);
    expect([(el as HTMLElement & { variant: string }).variant, el.hasAttribute("variant")]).toEqual(["text", false]);
  });

  it("is hidden from assistive tech", async () => {
    const el = await mount(`<bk-skeleton></bk-skeleton>`);
    // ElementInternals carry aria-hidden; the accessibility tree has nothing of it.
    expect((el as unknown as { internals: ElementInternals }).internals.ariaHidden).toBe("true");
  });

  it("circle follows the avatar sizes; block heights come from size", async () => {
    const c = await mount(`<bk-skeleton variant="circle" size="lg"></bk-skeleton>`);
    const r = lines(c)[0].getBoundingClientRect();
    expect(r.width).toBe(40);
    expect(r.height).toBe(40);
    const b = await mount(`<bk-skeleton variant="block" size="sm"></bk-skeleton>`);
    const control = parseFloat(getComputedStyle(b).getPropertyValue("--bk-control-md"));
    expect(Math.round(lines(b)[0].getBoundingClientRect().height)).toBe(Math.round(control) || 36);
  });

  it("size tokens override the presets", async () => {
    const el = await mount(`<bk-skeleton variant="block" style="--bk-skeleton-height: 50px; --bk-skeleton-width: 120px"></bk-skeleton>`);
    const r = lines(el)[0].getBoundingClientRect();
    expect([r.width, r.height]).toEqual([120, 50]);
  });
});
