import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-image-crop.js";
import type { BkImageCrop } from "./bk-image-crop.js";

const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="#4a7"/><rect x="200" width="200" height="200" fill="#a47"/></svg>`);

async function mount(attrs = `ratio="1"`): Promise<BkImageCrop> {
  const host = document.createElement("div");
  host.style.width = "300px";
  host.innerHTML = `<form><bk-image-crop name="avatar" src="${picture}" ${attrs} label="Profile photo"></bk-image-crop></form>`;
  document.body.append(host);
  const el = host.querySelector("bk-image-crop")!;
  await el.updateComplete;
  await vi.waitFor(() => expect(el.rect).toBeDefined());
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));
const stage = (el: BkImageCrop) => el.shadowRoot!.querySelector<HTMLElement>(".stage")!;
const key = async (el: BkImageCrop, k: string, shift = false) => {
  stage(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, shiftKey: shift, bubbles: true }));
  await el.updateComplete;
};

describe("bk-image-crop", () => {
  it("starts with the largest centred crop of the frame's ratio; the form value is the rectangle", async () => {
    const el = await mount();
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    expect(new FormData(el.closest("form")!).get("avatar")).toBe("100,0,200,200");
    const wide = await mount(`ratio="2/1"`);
    expect(wide.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("is a named group; the frame is the focusable part with a hint", async () => {
    const el = await mount();
    expect(stage(el).getAttribute("role")).toBe("group");
    expect(stage(el).getAttribute("aria-label")).toBe("Profile photo");
    expect(stage(el).getAttribute("tabindex")).toBe("0");
    expect(el.shadowRoot!.querySelector("#help")!.textContent).toContain("The arrow keys");
  });

  it("arrow keys move the picture inside the limits; Shift moves further", async () => {
    const el = await mount();
    const x0 = el.rect!.x;
    await key(el, "ArrowRight");
    expect(el.rect!.x).toBeLessThan(x0);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowLeft", true);
    // The crop cannot leave the picture.
    expect(el.rect!.x + el.rect!.width).toBeLessThanOrEqual(400);
    for (let i = 0; i < 20; i++) await key(el, "ArrowRight", true);
    expect(el.rect!.x).toBe(0);
  });

  it("plus and minus zoom; zoom makes the crop smaller; 0 resets", async () => {
    const el = await mount();
    await key(el, "+", true);
    expect(el.zoom).toBeCloseTo(1.5);
    expect(el.rect!.width).toBeLessThan(200);
    await key(el, "-", true);
    await key(el, "-", true);
    expect(el.zoom).toBe(1);
    await key(el, "+");
    await key(el, "0");
    expect(el.zoom).toBe(1);
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
  });

  it("every drag has a single-pointer alternative: move and zoom buttons, and a slider", async () => {
    const el = await mount();
    const zoom = el.shadowRoot!.querySelector("bk-zoom")!;
    await zoom.updateComplete;
    const buttons = [...el.shadowRoot!.querySelectorAll("bk-button"), ...zoom.shadowRoot!.querySelectorAll("bk-button")];
    expect(buttons).toHaveLength(6);
    const byLabel = (name: string) => buttons.find((b) => b.label === name)!;
    let detail: unknown;
    el.addEventListener("change", (e) => (detail = (e as CustomEvent).detail));
    byLabel("Zoom in").click();
    await el.updateComplete;
    expect(el.zoom).toBeCloseTo(1.25);
    expect(detail).toMatchObject({ width: expect.any(Number) });
    const before = el.rect!.x;
    byLabel("Move left").click();
    await el.updateComplete;
    expect(el.rect!.x).toBeGreaterThan(before);
    expect(zoom.shadowRoot!.querySelector("bk-input-slider")!.getAttribute("aria-label")).toBe("Zoom level");
    for (const b of buttons) expect(b.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
  });

  it("a drag with the pointer moves the picture and fires input, then change", async () => {
    const el = await mount();
    const types: string[] = [];
    el.addEventListener("input", () => types.push("input"));
    el.addEventListener("change", () => types.push("change"));
    const s = stage(el);
    const fire = (type: string, x: number) => s.dispatchEvent(new PointerEvent(type, { pointerId: 3, pointerType: "touch", clientX: x, clientY: 50, bubbles: true }));
    const x0 = el.rect!.x;
    fire("pointerdown", 100);
    fire("pointermove", 60);
    fire("pointerup", 60);
    await el.updateComplete;
    expect(el.rect!.x).toBeGreaterThan(x0);
    expect(types).toEqual(["input", "change"]);
  });

  it("toBlob crops in the browser; the output follows the ratio", async () => {
    const el = await mount(`ratio="2/1"`);
    const blob = await el.toBlob({ width: 100 });
    expect(blob).not.toBeNull();
    const bitmap = await createImageBitmap(blob!);
    expect([bitmap.width, bitmap.height]).toEqual([100, 50]);
  });

  it("form reset goes back to the centred crop", async () => {
    const el = await mount();
    await key(el, "+", true);
    el.closest("form")!.reset();
    await el.updateComplete;
    expect(el.zoom).toBe(1);
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
  });
});
