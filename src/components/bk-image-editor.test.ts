import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-image-editor.js";
import { noImageEdits, type BkImageEditor, type ImageEdits } from "./bk-image-editor.js";
import { renderImageEdits } from "../image-edits.js";

// 400 × 200: green on the left half, red on the right half.
const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="200" height="200" fill="#00ff00"/><rect x="200" width="200" height="200" fill="#ff0000"/></svg>`);

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
async function mount(attrs = "", width = 1000): Promise<BkImageEditor> {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = `<bk-image-editor src="${picture}" ${attrs}></bk-image-editor>`;
  document.body.append(host);
  const el = host.querySelector("bk-image-editor")!;
  await el.updateComplete;
  await vi.waitFor(() => expect(canvas(el).width).toBe(400), { timeout: 3000 });
  await el.updateComplete;
  return el;
}
const root = (el: BkImageEditor) => el.shadowRoot!;
const canvas = (el: BkImageEditor) => root(el).querySelector<HTMLCanvasElement>("canvas.picture")!;
const stage = (el: BkImageEditor) => root(el).querySelector<HTMLElement>(".stage")!;
const straighten = (el: BkImageEditor) => root(el).querySelector<HTMLElement & { value: number; origin?: number }>("[part=straighten]")!;
const button = (el: BkImageEditor, label: string) =>
  [...root(el).querySelectorAll<HTMLElement & { label: string }>("bk-button")].find((b) => b.label === label || b.textContent!.trim() === label)!;
const key = async (el: BkImageEditor, k: string, init: KeyboardEventInit = {}, target: Element = stage(el)) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
  await el.updateComplete;
};
async function pixel(blob: Blob, x: number, y: number) {
  const bitmap = await createImageBitmap(blob);
  const c = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0);
  return { size: [bitmap.width, bitmap.height], rgb: [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)] };
}
/** The colour of the preview at a point of the picture. */
const shown = (el: BkImageEditor, x: number, y: number) => [...canvas(el).getContext("2d")!.getImageData(x, y, 1, 1).data.slice(0, 3)];
/** The elements of a selector that show: a wide and a narrow surface render some controls in two forms. */
const visible = (el: BkImageEditor, sel: string) => [...root(el).querySelectorAll<HTMLElement>(sel)].filter((x) => x.getBoundingClientRect().width > 0);
const tool = async (el: BkImageEditor, value: "crop" | "filters" | "adjust" | "focus") => {
  const seg = root(el).querySelector<HTMLElement & { value: string }>(".header bk-segmented")!;
  seg.value = value;
  seg.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  await el.updateComplete;
  await frame();
  await el.updateComplete;
};

afterEach(() => (document.body.innerHTML = ""));

describe("bk-image-editor", () => {
  it("is one surface: the top bar with the tools, the picture with L-shaped grips, a bar under it, a panel beside it", async () => {
    const el = await mount();
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("group");
    expect(internals.ariaLabel).toBe("Image editor");
    expect([...root(el).querySelectorAll(".header bk-segmented-item")].map((i) => i.textContent!.trim())).toEqual(["Crop", "Filters", "Adjust", "Focus"]);
    expect(root(el).querySelectorAll("[part=grip]").length).toBe(8);
    for (const label of ["Undo", "Redo", "Reset", "Reset the crop", "Rotate left", "Rotate right", "Flip horizontally", "Flip vertically", "Fit to view", "Swap width and height"]) expect(button(el, label), label).toBeTruthy();
    // The zoom stands in the bar under the picture, compact.
    const zoom = root(el).querySelector("[part=zoom]")!;
    expect(root(el).querySelector("[part=header]")!.contains(zoom)).toBe(true);
    expect(zoom.getAttribute("variant")).toBe("compact");
    expect(button(el, "Undo").hasAttribute("disabled")).toBe(true);
    // The formats are tiles beside the picture; the menu of a narrow surface has the same formats.
    expect(visible(el, "[part=format]").map((i) => i.textContent!.trim())).toEqual(["Free", "Original", "Square", "4:3", "16:9"]);
    expect([...root(el).querySelectorAll("bk-menu bk-menu-item")].map((i) => i.textContent!.trim())).toEqual(["Free", "Original", "Square", "4:3", "16:9"]);
    const panel = root(el).querySelector("[part=panel]")!.getBoundingClientRect();
    expect(panel.left).toBeGreaterThanOrEqual(stage(el).getBoundingClientRect().right - 1);
    expect(straighten(el).localName).toBe("bk-input-slider");
    expect(straighten(el).getAttribute("aria-label")).toBe("Straighten");
    expect(straighten(el).origin).toBe(0);
    expect(getComputedStyle(root(el).querySelector(".editor")!).colorScheme).toBe("dark");
  });

  it("turns the picture a quarter to the right: the output stands upright with the left half on top; the turn animates", async () => {
    const el = await mount();
    let detail: ImageEdits | undefined;
    el.addEventListener("change", (e) => (detail = (e as CustomEvent<ImageEdits>).detail));
    button(el, "Rotate right").click();
    await el.updateComplete;
    expect(root(el).querySelector<HTMLElement>(".turn")!.style.rotate).toBe("-90deg");
    expect(detail?.rotate).toBe(90);
    await vi.waitFor(() => expect(root(el).querySelector<HTMLElement>(".turn")!.style.rotate).toBe("0deg"));
    await vi.waitFor(() => expect([canvas(el).width, canvas(el).height]).toEqual([200, 400]));
    const out = await pixel((await el.toBlob())!, 100, 50);
    expect(out.size).toEqual([200, 400]);
    expect(out.rgb).toEqual([0, 255, 0]);
  });

  it("mirrors the picture: after a horizontal flip the red half is on the left", async () => {
    const el = await mount();
    button(el, "Flip horizontally").click();
    await el.updateComplete;
    expect(el.edits.flipX).toBe(true);
    expect((await pixel((await el.toBlob())!, 50, 100)).rgb).toEqual([255, 0, 0]);
  });

  it("the slider straightens the picture: it turns live under a fine grid, the release records it; a double click sets 0", async () => {
    const el = await mount();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const slider = straighten(el);
    slider.value = 10;
    slider.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.angle).toBe(10);
    expect(root(el).querySelector("[part=frame]")!.classList.contains("fine")).toBe(true);
    expect(changes).toBe(0);
    await vi.waitFor(() => expect(canvas(el).width).toBeLessThan(400));
    slider.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(root(el).querySelector("[part=frame]")!.classList.contains("fine")).toBe(false);
    const out = await pixel((await el.toBlob())!, 0, 0);
    expect(out.size[0] / out.size[1]).toBeCloseTo(2, 1);
    expect(out.rgb).toEqual([0, 255, 0]);
    slider.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.angle).toBe(0);
    // Near 0 the slider snaps to a straight picture.
    slider.value = 0.5;
    slider.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.angle).toBe(0);
  });

  it("the keys change the frame: the crop of the edits is in pixels of the full picture; toBlob cuts it", async () => {
    const el = await mount();
    await key(el, "ArrowLeft", { shiftKey: true });
    expect(el.edits.crop).toEqual({ x: 0, y: 0, width: 392, height: 200 });
    for (let i = 0; i < 25; i++) await key(el, "ArrowLeft", { shiftKey: true });
    const r = el.edits.crop!;
    const out = await pixel((await el.toBlob())!, 2, 2);
    expect(out.size).toEqual([r.width, 200]);
    expect(out.rgb).toEqual([0, 255, 0]);
  });

  it("the zoom enlarges the picture behind the frame; the frame stays and the crop becomes smaller; a double click shows all", async () => {
    const el = await mount();
    const rect = () => root(el).querySelector<HTMLElement>("[part=frame]")!.getBoundingClientRect();
    const before = rect();
    const zoom = root(el).querySelector("bk-zoom")!;
    await zoom.updateComplete;
    zoom.shadowRoot!.querySelector<HTMLElement>("[part=zoom-in]")!.click();
    await el.updateComplete;
    const after = rect();
    for (const k of ["left", "top", "width", "height"] as const) expect(after[k]).toBeCloseTo(before[k], 0);
    expect(el.edits.crop).toEqual({ x: 40, y: 20, width: 320, height: 160 });
    await zoom.updateComplete;
    expect(zoom.shadowRoot!.querySelector("[part=value]")!.textContent).toBe("125%");
    stage(el).dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.crop).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("a format from the menu sets the ratio of the frame and starts the crop again", async () => {
    const el = await mount();
    const item = [...root(el).querySelectorAll<HTMLElement>("bk-menu-item")].find((i) => i.textContent!.trim() === "Square")!;
    item.dispatchEvent(new CustomEvent("select", { detail: { value: "1", item }, bubbles: true, composed: true, cancelable: true }));
    await el.updateComplete;
    expect(el.edits.ratio).toBe("1");
    await key(el, "ArrowRight");
    expect(el.edits.crop!.width).toBe(el.edits.crop!.height);
  });

  it("filters: the previews also come when the editor opens in the filters", async () => {
    const el = await mount(`tool="filters"`);
    await vi.waitFor(() => expect(root(el).querySelector("[part=filter] img")?.getAttribute("src")).toMatch(/^data:image\/jpeg/));
  });

  it("filters: a row of previews; a filter sets all adjustments and shows as chosen", async () => {
    const el = await mount();
    await tool(el, "filters");
    const filters = visible(el, "[part=filter]");
    expect(filters.map((f) => f.textContent!.trim())).toEqual(["Original", "Vivid", "Warm", "Cool", "Fade", "Vintage", "Mono", "Noir"]);
    await vi.waitFor(() => expect(filters[6].querySelector("img")!.getAttribute("src")).toMatch(/^data:image\/jpeg/));
    expect(filters[0].getAttribute("aria-checked")).toBe("true");
    filters[6].click();
    await el.updateComplete;
    expect(el.edits.saturation).toBe(-100);
    expect(filters[6].getAttribute("aria-checked")).toBe("true");
    const [r, g, b] = (await pixel((await el.toBlob())!, 10, 10)).rgb;
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it("adjust: a panel beside the picture; the sliders fill from the centre, paint at once and record on release; a double click sets 0", async () => {
    const el = await mount();
    await tool(el, "adjust");
    const panel = root(el).querySelector<HTMLElement>("[part=panel]")!;
    expect(panel.getBoundingClientRect().left).toBeGreaterThan(stage(el).getBoundingClientRect().right - 1);
    expect(root(el).querySelectorAll("[part=grip]").length).toBe(0);
    const sliders = [...panel.querySelectorAll<HTMLElement & { value: number; origin?: number }>(".wide-only bk-input-slider")];
    expect(sliders.map((s) => s.getAttribute("aria-label"))).toEqual(["Brightness", "Contrast", "Highlights", "Shadows", "Saturation", "Warmth", "Vignette"]);
    expect(sliders[0].origin).toBe(0);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    sliders[0].value = -100;
    sliders[0].dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;
    await frame();
    expect(shown(el, 10, 10)).toEqual([0, 0, 0]);
    expect(changes).toBe(0);
    sliders[0].dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    expect(el.edits.brightness).toBe(-100);
    expect(changes).toBe(1);
    expect((await pixel((await el.toBlob())!, 10, 10)).rgb).toEqual([0, 0, 0]);
    // Press and hold the picture: it shows without the adjustments.
    stage(el).dispatchEvent(new PointerEvent("pointerdown", { button: 0, pointerId: 1, bubbles: true, composed: true }));
    await el.updateComplete;
    await frame();
    expect(shown(el, 10, 10)).toEqual([0, 255, 0]);
    stage(el).dispatchEvent(new PointerEvent("pointerup", { button: 0, pointerId: 1, bubbles: true, composed: true }));
    sliders[0].dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.brightness).toBe(0);
  });

  it("the comparison in the top bar: edited, before and after with a divider that lies on the crop, or side by side", async () => {
    const el = await mount();
    await tool(el, "adjust");
    el.edits = { ...el.edits, saturation: -100 };
    await el.updateComplete;
    await frame();
    const items = () => [...root(el).querySelectorAll<HTMLElement & { checked: boolean; value: string }>("[part=compare] bk-menu-item")];
    expect(items().map((i) => [i.textContent!.trim(), i.checked])).toEqual([["Edited", true], ["Divider", false], ["Side by side", false]]);
    const choose = async (value: string) => {
      items().find((i) => i.value === value)!.click();
      await vi.waitFor(() => expect(el.shadowRoot!.querySelector("bk-image-compare") !== null).toBe(value !== "edited"));
      await el.updateComplete;
    };
    await choose("slider");
    const compare = root(el).querySelector<HTMLElement>("bk-image-compare")!;
    expect(compare.getAttribute("before-label")).toBe("Before");
    expect(compare.getAttribute("before-src")).toMatch(/^blob:/);
    // The default variant: the property, without an attribute.
    expect([(compare as HTMLElement & { variant: string }).variant, compare.hasAttribute("variant")]).toEqual(["slider", false]);
    // It lies exactly on the crop: the same box as the frame, without a frame of its own.
    const f = root(el).querySelector("[part=frame]")!.getBoundingClientRect(), c = compare.getBoundingClientRect();
    expect(c.left).toBeCloseTo(f.left, 0);
    expect(c.width).toBeCloseTo(f.width, 0);
    await choose("side");
    expect(root(el).querySelector("bk-image-compare")!.getAttribute("variant")).toBe("side");
    await choose("edited");
    expect(root(el).querySelector("bk-image-compare")).toBeNull();
  });

  it("the slot start comes before undo and redo", async () => {
    const el = await mount();
    el.insertAdjacentHTML("beforeend", `<span slot="start">Cups</span>`);
    await el.updateComplete;
    const undo = el.shadowRoot!.querySelector("[part=header] bk-button")!.getBoundingClientRect();
    expect(el.querySelector("[slot=start]")!.getBoundingClientRect().right).toBeLessThanOrEqual(undo.left);
  });

  it("undo, redo and reset; Ctrl + Z and Ctrl + Shift + Z", async () => {
    const el = await mount();
    button(el, "Rotate right").click();
    await el.updateComplete;
    button(el, "Flip horizontally").click();
    await el.updateComplete;
    button(el, "Undo").click();
    await el.updateComplete;
    expect([el.edits.rotate, el.edits.flipX, el.edits.flipY]).toEqual([90, false, false]);
    button(el, "Redo").click();
    await el.updateComplete;
    // On a quarter turn a horizontal flip mirrors the other axis of the picture.
    expect(el.edits.flipY).toBe(true);
    await key(el, "z", { ctrlKey: true }, el);
    await key(el, "z", { ctrlKey: true }, el);
    expect(el.edits.rotate).toBe(0);
    await key(el, "Z", { ctrlKey: true, shiftKey: true }, el);
    expect(el.edits.rotate).toBe(90);
    button(el, "Reset").click();
    await el.updateComplete;
    expect(el.edits).toEqual(noImageEdits);
    button(el, "Undo").click();
    await el.updateComplete;
    expect(el.edits.rotate).toBe(90);
  });

  it("the history belongs to the picture: edits of the app start it or are one step, and another picture starts again", async () => {
    const el = await mount(), other = picture.replace("400", "400 ");
    el.edits = { ...noImageEdits, brightness: 20 };
    await el.updateComplete;
    expect(button(el, "Undo").hasAttribute("disabled")).toBe(true);
    button(el, "Flip horizontally").click();
    // An app that stores the edits gives them back: no new step.
    el.edits = structuredClone(el.edits);
    await el.updateComplete;
    el.edits = { ...el.edits, contrast: 30 };
    await el.updateComplete;
    el.undo();
    await el.updateComplete;
    expect([el.edits.brightness, el.edits.contrast, el.edits.flipX]).toEqual([20, 0, true]);
    el.undo();
    await el.updateComplete;
    expect([el.edits.brightness, el.edits.flipX]).toEqual([20, false]);
    Object.assign(el, { src: other, edits: { ...noImageEdits, warmth: 10 } });
    await el.updateComplete;
    expect([button(el, "Undo").hasAttribute("disabled"), button(el, "Redo").hasAttribute("disabled"), el.modified]).toEqual([true, true, false]);
  });

  it("levels: the histogram of the crop follows the sliders", async () => {
    const el = await mount(`levels tool="adjust"`);
    await customElements.whenDefined("bk-chart-levels");
    const chart = root(el).querySelector<HTMLElement & { levels: { red: number[]; high: number[] } }>("bk-chart-levels")!;
    await vi.waitFor(() => expect(chart.levels?.high[0]).toBeCloseTo(0.5, 1));
    el.edits = { ...el.edits, brightness: -50 };
    await vi.waitFor(() => expect(chart.levels.high[0]).toBe(0));
    // Only the red half is in the crop.
    el.edits = { ...noImageEdits, crop: { x: 200, y: 0, width: 200, height: 200 } };
    await vi.waitFor(() => expect(chart.levels.high.map((v) => Math.round(v))).toEqual([1, 0, 0]));
    await tool(el, "crop");
    expect(root(el).querySelector("bk-chart-levels")).toBeNull();
  });

  it("panel: controls of the app are over the sliders with the same edges, and an empty slot takes no space", async () => {
    const el = await mount(`tool="adjust"`), own = root(el).querySelector<HTMLElement>(".own")!, slider = () => visible(el, ".adjustment")[0].getBoundingClientRect();
    const before = slider().top;
    expect(own.getBoundingClientRect().height).toBe(0);
    el.insertAdjacentHTML("beforeend", `<div slot="panel" style="height: 40px">Preset</div>`);
    await vi.waitFor(() => expect(slider().top).toBeGreaterThan(before + 39));
    const mine = el.querySelector('[slot="panel"]')!.getBoundingClientRect();
    expect([mine.left, mine.right]).toEqual([slider().left, slider().right]);
    expect(mine.bottom).toBeLessThan(slider().top);
  });

  it("panel: on a narrow surface it is in the place of the slider, and the picture keeps its size", async () => {
    const el = await mount(`tool="adjust" panel-label="Preset"`, 390), height = () => stage(el).getBoundingClientRect().height, before = height();
    el.insertAdjacentHTML("beforeend", `<div slot="panel" style="height: 400px">Preset</div>`);
    const chips = () => [...root(el).querySelectorAll<HTMLElement>(".picker bk-chip")];
    await vi.waitFor(() => expect(chips()[0].textContent).toBe("Preset"));
    expect([visible(el, ".own").length, visible(el, ".narrow-only bk-input-slider").length, height()]).toEqual([0, 1, before]);
    const top = chips()[0].getBoundingClientRect().top;
    chips()[0].click();
    await vi.waitFor(() => expect(visible(el, ".own").length).toBe(1));
    expect(chips()[0].getBoundingClientRect().top).toBe(top);
    expect([visible(el, ".narrow-only bk-input-slider").length, height()]).toEqual([0, before]);
    // Without its content the slider comes back.
    el.querySelector('[slot="panel"]')!.remove();
    await vi.waitFor(() => expect(visible(el, ".narrow-only bk-input-slider").length).toBe(1));
  });

  it("renderImageEdits() gives the result of toBlob() without the editor, also small", async () => {
    const el = await mount(), edits = { rotate: 90 as const, brightness: -50, crop: { x: 0, y: 0, width: 200, height: 100 } };
    const image = Object.assign(new Image(), { src: picture });
    await image.decode();
    const out = renderImageEdits(image, edits, { width: 50 });
    expect([out.width, out.height]).toEqual([50, 25]);
    el.edits = { ...noImageEdits, ...edits };
    await el.updateComplete;
    const own = await pixel((await el.toBlob({ width: 50 }))!, 20, 10);
    expect(own.size).toEqual([50, 25]);
    expect([...out.getContext("2d")!.getImageData(20, 10, 1, 1).data.slice(0, 3)]).toEqual(own.rgb);
    expect(own.rgb[1]).toBeGreaterThan(120);
    expect(own.rgb[1]).toBeLessThan(135);
  });

  it("the events of the inner controls stay inside; the editor fires change with the edits", async () => {
    const el = await mount();
    const seen: string[] = [];
    el.addEventListener("input", () => seen.push("input"));
    el.addEventListener("change", (e) => seen.push(`change:${typeof (e as CustomEvent).detail}`));
    await tool(el, "adjust");
    const slider = root(el).querySelector<HTMLElement>("[part=panel] bk-input-slider")!;
    slider.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    expect(seen).toEqual([]);
    await tool(el, "crop");
    button(el, "Rotate left").click();
    expect(seen).toEqual(["change:object"]);
  });

  it("speaks German", async () => {
    const el = await mount(`lang="de"`);
    expect(button(el, "Nach links drehen")).toBeTruthy();
    expect([...root(el).querySelectorAll(".header bk-segmented-item")].map((i) => i.textContent!.trim())).toEqual(["Zuschneiden", "Filter", "Anpassen", "Fokus"]);
  });

  it("the picture keeps its place and its size when the tool changes, on a wide and on a narrow surface", async () => {
    for (const width of [1000, 375]) {
      const el = await mount("", width);
      const boxes: string[] = [];
      for (const t of ["crop", "filters", "adjust", "focus"] as const) {
        await tool(el, t);
        await new Promise((r) => setTimeout(r, 450));
        const c = canvas(el).getBoundingClientRect();
        boxes.push([c.left, c.top, c.width, c.height].map(Math.round).join(","));
      }
      expect(new Set(boxes).size, `${width}: ${boxes.join(" | ")}`).toBe(1);
      el.parentElement!.remove();
    }
  });

  it("a narrow surface: the tools stand in a bar at the bottom, the panel under the picture", async () => {
    const el = await mount("", 375);
    const tabs = root(el).querySelector<HTMLElement>("[part=tabs]")!;
    expect(getComputedStyle(root(el).querySelector(".header bk-segmented")!).display).toBe("none");
    expect([...tabs.querySelectorAll("bk-segmented-item")].map((i) => i.textContent!.trim())).toEqual(["Crop", "Filters", "Adjust", "Focus"]);
    expect(tabs.getBoundingClientRect().bottom).toBeCloseTo(el.getBoundingClientRect().bottom, 0);
    const panel = root(el).querySelector<HTMLElement>("[part=panel]")!;
    expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(stage(el).getBoundingClientRect().bottom - 1);
    // The format is a menu; the turns stand in its row, the straightening under it.
    const menu = root(el).querySelector<HTMLElement>(".format-menu")!.getBoundingClientRect();
    const turn = button(el, "Rotate left").getBoundingClientRect();
    expect(Math.abs(menu.top + menu.height / 2 - (turn.top + turn.height / 2))).toBeLessThanOrEqual(2);
    expect(straighten(el).getBoundingClientRect().top).toBeGreaterThanOrEqual(turn.bottom - 1);
    expect(visible(el, "[part=format]")).toEqual([]);
    // Nothing leaves the editor.
    expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth + 1);
  });

  it("a tile sets the format; the swap button turns it to portrait; original takes the shape of the picture", async () => {
    const el = await mount();
    const tile = (label: string) => visible(el, "[part=format]").find((x) => x.textContent!.trim() === label)!;
    expect(button(el, "Swap width and height").hasAttribute("disabled")).toBe(true);
    tile("4:3").click();
    await el.updateComplete;
    expect(el.edits.ratio).toBe("4/3");
    expect(tile("4:3").getAttribute("aria-checked")).toBe("true");
    button(el, "Swap width and height").click();
    await el.updateComplete;
    expect(el.edits.ratio).toBe("3/4");
    // The tile shows the format as it is now.
    expect(tile("3:4").getAttribute("aria-checked")).toBe("true");
    await key(el, "ArrowRight");
    expect(el.edits.crop!.width / el.edits.crop!.height).toBeCloseTo(0.75, 1);
    tile("Original").click();
    await el.updateComplete;
    await key(el, "ArrowRight");
    expect(el.edits.crop).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("filters: a strength slider scales the chosen filter; the filter stays chosen", async () => {
    const el = await mount();
    await tool(el, "filters");
    const strength = root(el).querySelector<HTMLElement & { value: number; disabled: boolean }>(".strength")!;
    expect(strength.disabled).toBe(true);
    visible(el, "[part=filter]")[6].click();
    await el.updateComplete;
    expect(strength.disabled).toBe(false);
    expect(strength.value).toBe(100);
    strength.value = 50;
    strength.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect([el.edits.saturation, el.edits.contrast]).toEqual([-50, 5]);
    expect(visible(el, "[part=filter]")[6].getAttribute("aria-checked")).toBe("true");
    expect(strength.value).toBe(50);
  });

  it("a dot marks a tool with edits; the reset of the panel takes back that tool only", async () => {
    const el = await mount();
    const dot = (name: string) => [...root(el).querySelectorAll(".header bk-segmented-item")].find((i) => i.textContent!.trim() === name)!.querySelector(".dot");
    expect(dot("Crop")).toBeNull();
    expect(button(el, "Reset the crop").hasAttribute("disabled")).toBe(true);
    button(el, "Rotate right").click();
    await el.updateComplete;
    el.edits = { ...el.edits, brightness: 20 };
    await el.updateComplete;
    expect(dot("Crop")).not.toBeNull();
    expect(dot("Adjust")).not.toBeNull();
    expect(dot("Focus")).toBeNull();
    button(el, "Reset the crop").click();
    await el.updateComplete;
    expect([el.edits.rotate, el.edits.brightness]).toEqual([0, 20]);
    expect(dot("Crop")).toBeNull();
    expect(el.modified).toBe(true);
  });

  it("focus: a click on the picture puts the focus there; the arrow keys and the sliders move it", async () => {
    const el = await mount();
    await tool(el, "focus");
    expect(stage(el).getAttribute("aria-label")).toBe("Focus");
    expect(root(el).querySelectorAll("[part=grip]").length).toBe(0);
    const c = canvas(el).getBoundingClientRect();
    const at = { clientX: c.left + c.width * 0.25, clientY: c.top + c.height * 0.5, button: 0, pointerId: 3, bubbles: true, composed: true };
    stage(el).dispatchEvent(new PointerEvent("pointerdown", at));
    stage(el).dispatchEvent(new PointerEvent("pointerup", at));
    await el.updateComplete;
    expect(el.edits.focus!.x).toBeCloseTo(0.25, 2);
    expect(el.edits.focus!.y).toBeCloseTo(0.5, 2);
    const point = root(el).querySelector<HTMLElement>("[part=focus]")!.getBoundingClientRect();
    expect(point.left + point.width / 2).toBeCloseTo(c.left + c.width * 0.25, 0);
    await key(el, "ArrowRight", { shiftKey: true });
    expect(el.edits.focus!.x).toBeCloseTo(0.35, 2);
    const sliders = [...root(el).querySelectorAll<HTMLElement & { value: number; label: string }>("[part=panel] bk-input-slider")];
    expect(sliders.map((x) => x.label)).toEqual(["From the left", "From the top"]);
    expect(sliders[0].value).toBe(35);
    sliders[1].value = 20;
    sliders[1].dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.edits.focus).toEqual({ x: 0.35, y: 0.2 });
    // The focus turns with the picture: a quarter to the right puts the left side on top.
    await tool(el, "crop");
    button(el, "Rotate right").click();
    await el.updateComplete;
    expect(el.edits.focus!.x).toBeCloseTo(0.8, 5);
    expect(el.edits.focus!.y).toBeCloseTo(0.35, 5);
  });

  it("viewports: each one has a crop of its ratio around the focus, until the user crops it", async () => {
    const el = await mount(`viewports="sm:1/2 md:1"`);
    el.edits = { ...el.edits, focus: { x: 0.9, y: 0.5 } };
    await el.updateComplete;
    // sm: 100 × 200 as far to the right as the focus asks; md: 200 × 200 at the right edge.
    expect(el.cropOf("sm")).toEqual({ x: 300, y: 0, width: 100, height: 200 });
    expect(el.cropOf("md")).toEqual({ x: 200, y: 0, width: 200, height: 200 });
    expect(el.focusOf("sm")).toEqual({ x: 0.6, y: 0.5 });
    const out = await pixel((await el.toBlob({ viewport: "sm" }))!, 50, 100);
    expect(out.size).toEqual([100, 200]);
    expect(out.rgb).toEqual([255, 0, 0]);
    // The crop tool chooses the crop: the picture or a viewport.
    const targets = visible(el, "[part=target]");
    expect(targets.map((x) => x.querySelector("span")!.textContent!.trim())).toEqual(["Main", "sm", "md"]);
    expect(targets[0].getAttribute("aria-checked")).toBe("true");
    targets[1].click();
    await el.updateComplete;
    // The frame glides into its new shape.
    await new Promise((r) => setTimeout(r, 450));
    const f = root(el).querySelector("[part=frame]")!.getBoundingClientRect();
    expect(f.width / f.height).toBeCloseTo(0.5, 1);
    await key(el, "ArrowLeft");
    expect(el.edits.viewports.sm).toEqual({ x: 292, y: 0, width: 100, height: 200 });
    expect(el.edits.crop).toBeNull();
    // A cropped viewport keeps its crop when the focus moves.
    el.edits = { ...el.edits, focus: { x: 0.1, y: 0.5 } };
    await el.updateComplete;
    expect(el.cropOf("sm")).toEqual({ x: 292, y: 0, width: 100, height: 200 });
    expect(el.cropOf("md")).toEqual({ x: 0, y: 0, width: 200, height: 200 });
    // A button lets the cropped viewport follow the focus again.
    button(el, "Follow the focus").click();
    await el.updateComplete;
    expect(el.edits.viewports.sm).toBeNull();
    expect(el.cropOf("sm")).toEqual({ x: 0, y: 0, width: 100, height: 200 });
    // The focus tool shows an outline of each viewport.
    await tool(el, "focus");
    expect([...root(el).querySelectorAll("[part=outline]")].map((o) => o.textContent!.trim())).toEqual(["sm", "md"]);
  });

  it("fires load when the picture is there", async () => {
    const el = document.createElement("bk-image-editor");
    const loaded = new Promise((r) => el.addEventListener("load", r));
    el.src = picture;
    document.body.append(el);
    await loaded;
    expect(el.cropOf()).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("a picture that cannot load: the stage says so and the editor fires error", async () => {
    const host = document.createElement("div");
    host.style.width = "600px";
    document.body.append(host);
    const el = document.createElement("bk-image-editor");
    const failed = new Promise((r) => el.addEventListener("error", r));
    el.src = "data:image/png;base64,AAAA";
    host.append(el);
    await failed;
    await el.updateComplete;
    expect(root(el).querySelector("[role=alert]")!.textContent!.trim()).toBe("Cannot load the image.");
  });

  it("Escape takes back the drag of the frame", async () => {
    const el = await mount();
    const c = canvas(el).getBoundingClientRect();
    const at = (x: number, y: number) => ({ clientX: c.left + c.width * x, clientY: c.top + c.height * y, button: 0, pointerId: 5, bubbles: true, composed: true });
    for (let i = 0; i < 10; i++) await key(el, "ArrowLeft", { shiftKey: true });
    const before = el.edits.crop;
    const left = () => root(el).querySelector("[part=frame]")!.getBoundingClientRect().left;
    const x = left();
    stage(el).dispatchEvent(new PointerEvent("pointerdown", at(0.2, 0.5)));
    stage(el).dispatchEvent(new PointerEvent("pointermove", at(0.4, 0.5)));
    await el.updateComplete;
    expect(left()).toBeGreaterThan(x + 10);
    await key(el, "Escape");
    stage(el).dispatchEvent(new PointerEvent("pointerup", at(0.4, 0.5)));
    await el.updateComplete;
    expect(left()).toBeCloseTo(x, 0);
    expect(el.edits.crop).toEqual(before);
  });

  it("formats without free: the first format applies from the start", async () => {
    const el = await mount(`formats="1 4/5"`);
    expect(el.cropOf()).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    expect(visible(el, "[part=format]").map((t) => t.getAttribute("aria-checked"))).toEqual(["true", "false"]);
  });

  it("the tiles of a choice are a radio group: one Tab stop, the arrow keys move and choose, also from right to left", async () => {
    const el = await mount();
    const tiles = () => visible(el, "[part=format]");
    const group = tiles()[0].parentElement!;
    expect(group.getAttribute("role")).toBe("radiogroup");
    expect(tiles().map((t) => t.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    tiles()[0].focus();
    const press = async (k: string) => {
      (root(el).activeElement as HTMLElement).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
      await el.updateComplete;
    };
    await press("ArrowRight");
    expect(el.edits.ratio).toBe("original");
    expect(root(el).activeElement).toBe(tiles()[1]);
    expect(tiles().map((t) => t.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
    await press("End");
    expect(el.edits.ratio).toBe("16/9");
    el.setAttribute("dir", "rtl");
    // From right to left the left arrow moves on: from the last tile to the first one, "Free".
    await press("ArrowLeft");
    expect(el.edits.ratio).toBe("");
  });

  it("the top bar hides the names of the tools when they do not fit, and shows them again when it grows", async () => {
    const el = await mount("", 700);
    const header = root(el).querySelector<HTMLElement>(".header")!;
    expect(header.classList.contains("compact")).toBe(false);
    el.insertAdjacentHTML("beforeend", `<bk-button slot="actions" variant="solid">Save the picture and close the editor</bk-button>`);
    await vi.waitFor(() => expect(header.classList.contains("compact")).toBe(true));
    // "Reset" shows as an icon with its name.
    expect(button(el, "Reset").getAttribute("icon")).toBe("restart-alt");
    expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);
    el.parentElement!.style.width = "1100px";
    await vi.waitFor(() => expect(header.classList.contains("compact")).toBe(false));
  });

  it("tools limits the tools", async () => {
    const el = await mount(`tools="crop focus"`);
    expect([...root(el).querySelectorAll(".header bk-segmented-item")].map((i) => i.textContent!.trim())).toEqual(["Crop", "Focus"]);
    el.tool = "adjust";
    await el.updateComplete;
    expect(el.tool).toBe("crop");
  });

  it("filters: the row of a narrow surface scrolls inside the editor; the editor keeps the width of its place", async () => {
    const el = await mount("", 480);
    await tool(el, "filters");
    const editor = root(el).querySelector<HTMLElement>(".editor")!;
    expect(editor.getBoundingClientRect().width).toBeLessThanOrEqual(480);
    const row = root(el).querySelector<HTMLElement>(".filters-row")!;
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    // The picture stands in the middle of the stage.
    const s = stage(el).getBoundingClientRect(), c = canvas(el).getBoundingClientRect();
    expect(c.left + c.width / 2).toBeCloseTo(s.left + s.width / 2, 0);
  });

  it("filters and adjust show the crop alone, as large as the stage allows", async () => {
    const el = await mount();
    el.edits = { ...el.edits, crop: { x: 0, y: 0, width: 100, height: 100 } };
    await el.updateComplete;
    await tool(el, "adjust");
    // The picture glides into its new place.
    await new Promise((r) => setTimeout(r, 450));
    const s = stage(el).getBoundingClientRect(), f = root(el).querySelector("[part=frame]")!.getBoundingClientRect();
    expect(f.left + f.width / 2).toBeCloseTo(s.left + s.width / 2, 0);
    expect(f.top + f.height / 2).toBeCloseTo(s.top + s.height / 2, 0);
    expect(Math.max(f.width / s.width, f.height / s.height)).toBeGreaterThan(0.85);
  });

  it("an adjustment beside the picture is one row: the name, the slider and the value", async () => {
    const el = await mount("", 900);
    await tool(el, "adjust");
    await frame();
    const row = root(el).querySelector<HTMLElement>(".adjustment")!, name = row.querySelector("span")!.getBoundingClientRect(), slider = row.querySelector("bk-input-slider")!.getBoundingClientRect();
    expect(slider.left).toBeGreaterThanOrEqual(name.right);
    expect(Math.abs(name.top + name.height / 2 - slider.top - slider.height / 2)).toBeLessThan(2);
    expect(row.querySelector("bk-input-slider")!.getAttribute("aria-label")).toBe("Brightness");
  });

  it("adjust on a narrow surface: a row of names chooses the one slider that shows, at the full width of the panel", async () => {
    const el = await mount("", 400);
    await tool(el, "adjust");
    const panel = root(el).querySelector<HTMLElement>("[part=panel]")!;
    const shownSliders = () => [...panel.querySelectorAll<HTMLElement>("bk-input-slider")].filter((x) => x.getBoundingClientRect().width > 0);
    expect(shownSliders().map((v) => v.getAttribute("aria-label"))).toEqual(["Brightness"]);
    expect(shownSliders()[0].getBoundingClientRect().width).toBeGreaterThan(panel.getBoundingClientRect().width * 0.8);
    const chips = panel.querySelector<HTMLElement & { value: string }>("bk-chip-group")!;
    expect([...chips.querySelectorAll("bk-chip")].length).toBe(7);
    chips.value = "warmth";
    chips.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(shownSliders().map((v) => v.getAttribute("aria-label"))).toEqual(["Warmth"]);
    // A changed adjustment has a dot.
    el.edits = { ...el.edits, contrast: 10 };
    await el.updateComplete;
    expect([...chips.querySelectorAll<HTMLElement & { dot: boolean }>("bk-chip")].map((c) => c.dot)).toEqual([false, true, false, false, false, false, false]);
    // The whole panel fits under the picture: nothing scrolls, nothing is cut.
    const main = root(el).querySelector<HTMLElement>(".main")!.getBoundingClientRect();
    expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(main.bottom + 1);
    expect(panel.scrollHeight).toBeLessThanOrEqual(panel.clientHeight + 1);
  });
});
