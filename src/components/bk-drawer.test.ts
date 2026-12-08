import { afterEach, describe, expect, it } from "vitest";
import "./bk-drawer.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-surface.js";
import type { BkDrawer } from "./bk-drawer.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkDrawer> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as BkDrawer;
}
const dialogOf = (d: BkDrawer) => d.shadowRoot!.querySelector("dialog")!;
/** Box of the open drawer once its slide-in transition is done. */
function box(d: BkDrawer) {
  const el = dialogOf(d);
  el.getAnimations().forEach((a) => a.finish());
  return el.getBoundingClientRect();
}

// The scroll lock keeps `scrollbar-gutter: stable` on <html>: a fixed box ends at the edge of the page without the gutter, not at innerWidth.
const viewportWidth = () => document.documentElement.getBoundingClientRect().width; // read while the drawer is open

afterEach(() => (document.body.innerHTML = ""));

describe("bk-drawer", () => {
  it("is a modal dialog: opens, closes from [data-close] with its value", async () => {
    const drawer = await mount(`<bk-drawer heading="Filters" open><bk-button slot="footer" data-close value="apply">Apply</bk-button></bk-drawer>`);
    expect(dialogOf(drawer).matches(":modal")).toBe(true);
    expect(dialogOf(drawer).getAttribute("aria-labelledby")).toBe("heading");
    const closed = new Promise<string>((r) => drawer.addEventListener("close", (e) => r((e as CustomEvent).detail.returnValue)));
    drawer.querySelector("bk-button")!.click();
    expect(await closed).toBe("apply");
    expect(drawer.open).toBe(false);
  });

  it("sits on its edge and takes the size along the other axis", async () => {
    const end = await mount(`<bk-drawer heading="End" open style="--bk-drawer-size: 300px"></bk-drawer>`);
    let r = box(end);
    expect(end.placement).toBe("end");
    expect(Math.round(r.right)).toBe(viewportWidth());
    expect(Math.round(r.width)).toBe(300);
    expect(Math.round(r.height)).toBe(innerHeight);
    end.close();
    document.body.innerHTML = "";

    const start = await mount(`<bk-drawer heading="Start" placement="start" open style="--bk-drawer-size: 300px"></bk-drawer>`);
    r = box(start);
    expect(Math.round(r.left)).toBe(0);
    start.close();
    document.body.innerHTML = "";

    const bottom = await mount(`<bk-drawer heading="Bottom" placement="bottom" open style="--bk-drawer-size: 200px"></bk-drawer>`);
    r = box(bottom);
    expect(Math.round(r.bottom)).toBe(innerHeight);
    expect(Math.round(r.height)).toBe(200);
    expect(Math.round(r.width)).toBe(viewportWidth());
  });

  it("size=full covers the viewport", async () => {
    const drawer = await mount(`<bk-drawer heading="Full" size="full" open></bk-drawer>`);
    const r = box(drawer);
    expect([Math.round(r.width), Math.round(r.height)]).toEqual([viewportWidth(), innerHeight]);
  });

  it("size picks the global drawer size token", async () => {
    const drawer = await mount(`<bk-drawer heading="Small" size="sm" open style="--bk-drawer-size-sm: 250px"></bk-drawer>`);
    expect(Math.round(box(drawer).width)).toBe(250);
  });
});

describe("bk-drawer swipe (bottom sheet)", () => {
  const sheet = (extra = "") => mount(`<bk-drawer heading="Sheet" placement="bottom" swipe open style="--bk-drawer-detents: 300px 600px" ${extra}><p>Content</p></bk-drawer>`);
  const handle = (d: BkDrawer) => d.shadowRoot!.querySelector<HTMLElement>(".handle")!;
  const height = (d: BkDrawer) => Math.round(dialogOf(d).getBoundingClientRect().height);
  const pointer = (type: string, target: EventTarget, y: number) =>
    target.dispatchEvent(new PointerEvent(type, { pointerId: 7, button: 0, clientY: y, bubbles: true, composed: true }));
  const settleHeight = (d: BkDrawer) => dialogOf(d).getAnimations().forEach((a) => a.finish());

  it("shows a focusable handle, opens at the first detent, and has none without swipe", async () => {
    const d = await sheet();
    const h = handle(d);
    expect(h.getAttribute("part")).toBe("handle");
    expect(h.getAttribute("role")).toBe("separator");
    expect(h.getAttribute("aria-label")).toBe("Drag or tap to resize. Drag down to close.");
    expect(h.hidden).toBe(false);
    expect(h.tabIndex).toBe(0);
    settleHeight(d);
    expect(height(d)).toBe(300);
    document.body.innerHTML = "";
    const plain = await mount(`<bk-drawer heading="Plain" placement="bottom" open></bk-drawer>`);
    expect(handle(plain).hidden).toBe(true);
    const end = await mount(`<bk-drawer heading="End" swipe open></bk-drawer>`);
    expect(handle(end).hidden).toBe(true);
  });

  it("snaps to the nearest detent after a drag up", async () => {
    const d = await sheet();
    settleHeight(d);
    pointer("pointerdown", handle(d), 600);
    pointer("pointermove", window, 420);
    expect(height(d)).toBe(480);
    pointer("pointerup", window, 420);
    settleHeight(d);
    expect(height(d)).toBe(600);
  });

  it("closes after a drag down below the lowest detent, and keeps open when cancel is prevented", async () => {
    const d = await sheet();
    settleHeight(d);
    d.addEventListener("cancel", (e) => e.preventDefault(), { once: true });
    pointer("pointerdown", handle(d), 400);
    pointer("pointermove", window, 700);
    pointer("pointerup", window, 700);
    expect(d.open).toBe(true);
    settleHeight(d);
    expect(height(d)).toBe(300);
    const closed = new Promise<string>((r) => d.addEventListener("close", (e) => r((e as CustomEvent).detail.returnValue)));
    pointer("pointerdown", handle(d), 400);
    pointer("pointermove", window, 700);
    pointer("pointerup", window, 700);
    expect(await closed).toBe("swipe");
    expect(d.open).toBe(false);
  });

  it("moves between detents with the arrow keys on the handle", async () => {
    const d = await sheet();
    settleHeight(d);
    handle(d).focus();
    handle(d).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    settleHeight(d);
    expect(height(d)).toBe(600);
    expect(handle(d).getAttribute("aria-valuenow")).toBe(String(Math.round((600 / innerHeight) * 100)));
    handle(d).dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    settleHeight(d);
    expect(height(d)).toBe(300);
  });

  it("a tap on the handle, without movement, steps to the next detent and cycles back", async () => {
    const d = await sheet();
    settleHeight(d);
    const tap = () => {
      pointer("pointerdown", handle(d), 600);
      pointer("pointerup", window, 600);
      settleHeight(d);
    };
    tap();
    expect(height(d)).toBe(600);
    tap();
    expect(height(d)).toBe(300);
    expect(d.open).toBe(true);
  });

  it("a tap on the header is not a step", async () => {
    const d = await sheet();
    settleHeight(d);
    const header = d.shadowRoot!.querySelector(".header")!;
    pointer("pointerdown", header, 600);
    pointer("pointerup", window, 600);
    settleHeight(d);
    expect(height(d)).toBe(300);
  });

  it("Esc still closes it", async () => {
    const d = await sheet();
    dialogOf(d).dispatchEvent(new Event("cancel", { cancelable: true }));
    await d.updateComplete;
    expect(d.open).toBe(false);
  });
});

describe("bk-drawer form method=dialog", () => {
  it("a submit closes the drawer with the value of the submit button", async () => {
    const d = await mount(`<bk-drawer heading="Filter"><form method="dialog"><button value="apply">Apply</button></form></bk-drawer>`);
    d.show();
    await d.updateComplete;
    d.querySelector("button")!.click();
    await d.updateComplete;
    expect(d.open).toBe(false);
    expect(d.returnValue).toBe("apply");
  });
});

/** OKLCH lightness of a computed colour. */
const lightness = (color: string) => Number(/oklch\(([\d.]+)/.exec(color)?.[1]);
const bgOf = (el: Element) => lightness(getComputedStyle(el).backgroundColor);

describe("bk-drawer layers", () => {
  it("steps its content up from its own colour (dark)", async () => {
    const host = document.createElement("div");
    host.dataset.theme = "dark";
    host.innerHTML = `<bk-drawer heading="Layers" open><bk-surface bordered>Surface</bk-surface><bk-card>Card</bk-card></bk-drawer>`;
    document.body.append(host);
    const drawer = host.querySelector("bk-drawer")!;
    await drawer.updateComplete;
    const panel = bgOf(dialogOf(drawer));
    // The colour of the raised layer: the backdrop separates the drawer from the page.
    expect(panel).toBeCloseTo(0.21, 2);
    expect(bgOf(host.querySelector("bk-surface")!)).toBeGreaterThan(panel);
    expect(bgOf(host.querySelector("bk-card")!.shadowRoot!.querySelector(".card")!)).toBeGreaterThan(panel);
  });
});
