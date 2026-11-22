import { afterEach, describe, expect, it } from "vitest";
import "./bk-drawer.js";
import "./bk-button.js";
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
    expect(Math.round(r.right)).toBe(innerWidth);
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
    expect(Math.round(r.width)).toBe(innerWidth);
  });

  it("size=full covers the viewport", async () => {
    const drawer = await mount(`<bk-drawer heading="Full" size="full" open></bk-drawer>`);
    const r = box(drawer);
    expect([Math.round(r.width), Math.round(r.height)]).toEqual([innerWidth, innerHeight]);
  });

  it("size picks the global drawer size token", async () => {
    const drawer = await mount(`<bk-drawer heading="Small" size="sm" open style="--bk-drawer-size-sm: 250px"></bk-drawer>`);
    expect(Math.round(box(drawer).width)).toBe(250);
  });
});
