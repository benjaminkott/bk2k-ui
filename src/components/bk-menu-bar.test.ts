import { afterEach, describe, expect, it } from "vitest";
import "./bk-menu-bar.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-button.js";
import type { BkMenu } from "./bk-menu.js";
import type { BkMenuBar } from "./bk-menu-bar.js";
import { deepActiveElement } from "../internal/anchor.js";
import { settled } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(): Promise<BkMenuBar> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-menu-bar label="Application">
    <bk-menu><bk-button id="t-file" slot="trigger" variant="ghost">File</bk-button><bk-menu-item value="new">New</bk-menu-item><bk-menu-item value="open">Open</bk-menu-item></bk-menu>
    <bk-menu><bk-button id="t-edit" slot="trigger" variant="ghost">Edit</bk-button><bk-menu-item value="undo">Undo</bk-menu-item></bk-menu>
    <bk-menu><bk-button id="t-view" slot="trigger" variant="ghost">View</bk-button><bk-menu-item value="zoom">Zoom</bk-menu-item></bk-menu>
  </bk-menu-bar>`;
  document.body.append(host);
  await settled(host);
  await settle();
  return host.firstElementChild as BkMenuBar;
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const menus = (bar: BkMenuBar) => [...bar.querySelectorAll<BkMenu>("bk-menu")];
const title = (bar: BkMenuBar, id: string) => bar.querySelector<HTMLElement>(`#${id}`)!;
const key = (target: Element, k: string) => target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
const wait = () => new Promise((r) => setTimeout(r, 60));
const focusedId = () => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return (el?.getRootNode() as ShadowRoot).host?.id || el?.id;
};

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-menu-bar", () => {
  it("is a named menubar with menuitem titles and one tab stop", async () => {
    const bar = await mount();
    expect(internals(bar).role).toBe("menubar");
    expect(internals(bar).ariaLabel).toBe("Application");
    const titles = ["t-file", "t-edit", "t-view"].map((id) => title(bar, id));
    expect(titles.map((t) => t.getAttribute("role"))).toEqual(["menuitem", "menuitem", "menuitem"]);
    expect(titles.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
  });

  it("Left and Right move between the titles and wrap; Home and End jump", async () => {
    const bar = await mount();
    title(bar, "t-file").focus();
    key(title(bar, "t-file"), "ArrowRight");
    expect(focusedId()).toBe("t-edit");
    key(title(bar, "t-edit"), "End");
    expect(focusedId()).toBe("t-view");
    key(title(bar, "t-view"), "ArrowRight");
    expect(focusedId()).toBe("t-file");
    key(title(bar, "t-file"), "ArrowLeft");
    expect(focusedId()).toBe("t-view");
  });

  it("Right inside an open menu closes it and opens the neighbour", async () => {
    const bar = await mount();
    const [file, edit] = menus(bar);
    title(bar, "t-file").focus();
    key(title(bar, "t-file"), "ArrowDown");
    await wait();
    expect(file.open).toBe(true);
    const item = file.querySelector("bk-menu-item")!;
    key(item, "ArrowRight");
    await wait();
    expect(file.open).toBe(false);
    expect(edit.open).toBe(true);
    expect(deepActiveElement()?.getRootNode()).not.toBeNull();
  });

  it("hovering another title opens it only after one menu was opened", async () => {
    const bar = await mount();
    const [file, edit] = menus(bar);
    const over = (el: Element) => el.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, composed: true, pointerType: "mouse" }));
    over(title(bar, "t-edit"));
    await wait();
    expect(edit.open).toBe(false);
    file.show();
    await wait();
    over(title(bar, "t-edit"));
    await wait();
    expect(file.open).toBe(false);
    expect(edit.open).toBe(true);
    edit.hide();
    await wait();
    await wait();
    over(title(bar, "t-view"));
    await wait();
    expect(menus(bar)[2].open).toBe(false);
  });
});
