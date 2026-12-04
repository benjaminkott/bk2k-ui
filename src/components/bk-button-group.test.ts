import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button-group.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import type { BkButton } from "./bk-button.js";
import type { BkButtonGroup } from "./bk-button-group.js";
import { settled } from "../test-utils.js";

async function mount(markup: string): Promise<BkButtonGroup> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-button-group")!;
}
const control = (b: Element) => b.shadowRoot!.querySelector<HTMLElement>("[part=control]")!;
const buttons = (g: BkButtonGroup) => [...g.querySelectorAll<BkButton>(":scope > bk-button")];
const radius = (el: Element) => getComputedStyle(control(el)).borderRadius;
const focusedValue = () => (deepActiveElement()?.getRootNode() as ShadowRoot | undefined)?.host?.getAttribute?.("value") ?? null;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-button-group: shape", () => {
  it("joins the buttons: no gap, square inner corners, round outer corners", async () => {
    const g = await mount(`<bk-button-group><bk-button>One</bk-button><bk-button>Two</bk-button><bk-button>Three</bk-button></bk-button-group>`);
    const [a, b, c] = buttons(g);
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    expect(rb.left).toBeLessThanOrEqual(ra.right);
    expect(rb.top).toBe(ra.top);
    const corners = (el: Element) => { const s = getComputedStyle(control(el)); return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(parseFloat); };
    expect(corners(a)[0]).toBeGreaterThan(0);
    expect(corners(a)[1]).toBe(0);
    expect(corners(b)).toEqual([0, 0, 0, 0]);
    expect(corners(c)[1]).toBeGreaterThan(0);
    expect(corners(c)[0]).toBe(0);
    expect(radius(a)).not.toBe(radius(b));
  });

  it("stacks vertically and flips the corners in RTL", async () => {
    const v = await mount(`<bk-button-group orientation="vertical"><bk-button>One</bk-button><bk-button>Two</bk-button></bk-button-group>`);
    const [a, b] = buttons(v);
    expect(b.getBoundingClientRect().top).toBeLessThanOrEqual(a.getBoundingClientRect().bottom);
    expect(b.getBoundingClientRect().left).toBe(a.getBoundingClientRect().left);
    expect(getComputedStyle(control(a)).borderBottomLeftRadius).toBe("0px");
    document.body.innerHTML = "";
    const r = await mount(`<div dir="rtl"><bk-button-group><bk-button>One</bk-button><bk-button>Two</bk-button></bk-button-group></div>`);
    const [first] = buttons(r);
    expect(parseFloat(getComputedStyle(control(first)).borderTopRightRadius)).toBeGreaterThan(0);
    expect(getComputedStyle(control(first)).borderTopLeftRadius).toBe("0px");
  });

  it("a split button: a button and a menu with a button trigger share one shape", async () => {
    const g = await mount(`<bk-button-group label="Save"><bk-button>Save</bk-button>
      <bk-menu><bk-button slot="trigger" icon="chevron-down" label="More save options"></bk-button><bk-menu-item value="draft">Save as draft</bk-menu-item></bk-menu></bk-button-group>`);
    const save = g.querySelector<BkButton>(":scope > bk-button")!;
    const menu = g.querySelector("bk-menu")!;
    const trigger = menu.querySelector<BkButton>("bk-button")!;
    const rs = save.getBoundingClientRect();
    const rt = trigger.getBoundingClientRect();
    expect(rt.left).toBeLessThanOrEqual(rs.right);
    expect(Math.abs(rt.height - rs.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(rt.top - rs.top)).toBeLessThanOrEqual(1);
    expect(parseFloat(getComputedStyle(control(trigger)).borderTopRightRadius)).toBeGreaterThan(0);
    expect(getComputedStyle(control(trigger)).borderTopLeftRadius).toBe("0px");
    expect(getComputedStyle(control(save)).borderTopRightRadius).toBe("0px");
    const group = g.shadowRoot!.querySelector("[role=group]")!;
    expect(group.getAttribute("aria-label")).toBe("Save");
  });
});

describe("bk-button-group: toggle group", () => {
  const markup = (sel: string, extra = "") => `<bk-button-group selection="${sel}" label="Align" ${extra}>
    <bk-button value="left">Left</bk-button><bk-button value="center">Center</bk-button><bk-button value="right">Right</bk-button></bk-button-group>`;

  it("single: one button is pressed at a time and one stays pressed", async () => {
    const g = await mount(markup("single", 'value="center"'));
    const pressed = () => buttons(g).map((b) => control(b).getAttribute("aria-pressed"));
    expect(pressed()).toEqual(["false", "true", "false"]);
    let changes = 0;
    g.addEventListener("change", () => changes++);
    control(buttons(g)[2]).click();
    await g.updateComplete;
    expect(g.value).toBe("right");
    expect(g.values).toEqual(["right"]);
    expect(changes).toBe(1);
    await Promise.all(buttons(g).map((b) => b.updateComplete));
    expect(pressed()).toEqual(["false", "false", "true"]);
    control(buttons(g)[2]).click();
    await g.updateComplete;
    expect(g.value).toBe("right");
    expect(changes).toBe(1);
  });

  it("multiple: buttons toggle on their own", async () => {
    const g = await mount(markup("multiple"));
    control(buttons(g)[0]).click();
    control(buttons(g)[2]).click();
    await g.updateComplete;
    expect(g.values).toEqual(["left", "right"]);
    control(buttons(g)[0]).click();
    await g.updateComplete;
    expect(g.values).toEqual(["right"]);
    await Promise.all(buttons(g).map((b) => b.updateComplete));
    expect(buttons(g).map((b) => control(b).getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
  });

  it("takes the buttons that are pressed in the markup", async () => {
    const g = await mount(`<bk-button-group selection="multiple"><bk-button value="a" pressed>A</bk-button><bk-button value="b">B</bk-button><bk-button value="c" pressed>C</bk-button></bk-button-group>`);
    expect(g.values).toEqual(["a", "c"]);
  });

  it("one Tab stop; arrows move focus along the buttons, wrap, skip disabled ones; Home and End jump", async () => {
    const g = await mount(`<button id="before">x</button>${markup("single").replace('<bk-button value="center">', '<bk-button value="center" disabled>')}`);
    expect(buttons(g).map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    document.querySelector<HTMLElement>("#before")!.focus();
    await userEvent.tab();
    expect(focusedValue()).toBe("left");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedValue()).toBe("right");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedValue()).toBe("left");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedValue()).toBe("right");
    await userEvent.keyboard("{Home}");
    expect(focusedValue()).toBe("left");
    await userEvent.keyboard("{End}");
    expect(focusedValue()).toBe("right");
    // moving does not choose; Space does
    expect(g.value).toBe("");
    await userEvent.keyboard(" ");
    expect(g.value).toBe("right");
    await userEvent.tab();
    expect(deepActiveElement()?.closest?.("bk-button-group")).toBeNull();
  });

  it("vertical groups use up and down; RTL flips left and right", async () => {
    const v = await mount(markup("single", 'orientation="vertical"'));
    buttons(v)[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedValue()).toBe("center");
    document.body.innerHTML = "";
    const r = await mount(`<div dir="rtl">${markup("single")}</div>`);
    buttons(r)[0].focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedValue()).toBe("center");
  });

  it("submits the pressed values under name; form reset restores the markup", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form>${markup("multiple", 'name="align"').replace('<bk-button value="left">', '<bk-button value="left" pressed>')}</form>`;
    document.body.append(host);
    await settled(host);
    const form = host.querySelector("form")!;
    const g = host.querySelector("bk-button-group")!;
    control(buttons(g)[2]).click();
    await g.updateComplete;
    expect(new FormData(form).getAll("align")).toEqual(["left", "right"]);
    form.reset();
    await g.updateComplete;
    expect(g.values).toEqual(["left"]);
    expect(new FormData(form).getAll("align")).toEqual(["left"]);
  });

  it("required needs a pressed button", async () => {
    const g = await mount(markup("single", "required"));
    expect(g.checkValidity()).toBe(false);
    control(buttons(g)[0]).click();
    await g.updateComplete;
    expect(g.checkValidity()).toBe(true);
  });

  it("a disabled group disables its buttons, and enabling restores them", async () => {
    const g = await mount(markup("single", "disabled"));
    expect(buttons(g).every((b) => b.disabled)).toBe(true);
    g.disabled = false;
    await g.updateComplete;
    expect(buttons(g).some((b) => b.disabled)).toBe(false);
  });

  it("a menu in a toggle group is not a toggle", async () => {
    const g = await mount(`<bk-button-group selection="single"><bk-button value="a">A</bk-button>
      <bk-menu><bk-button slot="trigger" icon="chevron-down" label="More"></bk-button><bk-menu-item value="x">X</bk-menu-item></bk-menu></bk-button-group>`);
    const trigger = g.querySelector<BkButton>("bk-menu bk-button")!;
    expect(control(trigger).hasAttribute("aria-pressed")).toBe(false);
  });
});
