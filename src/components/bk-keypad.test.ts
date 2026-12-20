import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../icons/core.js";
import { settled } from "../testing.js";
import "./bk-keypad.js";
import "./bk-keypad-key.js";
import type { BkKeypad, KeypadKey } from "./bk-keypad.js";
import type { BkKeypadKey } from "./bk-keypad-key.js";

const KEYS: KeypadKey[] = [
  { id: "a", place: 0, icon: "mic", label: "Alpha" },
  { id: "b", place: 1, icon: "lock", label: "Beta", hue: "3", showLabel: true },
  { id: "c", place: 8, icon: "star", label: "Gamma" },
];

async function mount(props: Partial<BkKeypad> = {}, { dir = "ltr", width = 320 } = {}) {
  const host = document.createElement("div");
  host.dir = dir;
  host.style.width = `${width}px`;
  const el = document.createElement("bk-keypad");
  Object.assign(el, { label: "Keys", keys: KEYS }, props);
  host.append(el);
  document.body.append(host);
  await settled(host);
  return el;
}
/** An app: it applies each event to its keys. */
function control(el: BkKeypad) {
  el.addEventListener("move", (e) => {
    const { key, from, to, other } = (e as CustomEvent).detail;
    el.keys = el.keys.map((k) => k.id === key.id ? { ...k, place: to } : k.id === other?.id ? { ...k, place: from } : k);
  });
  el.addEventListener("remove", (e) => { el.keys = el.keys.filter((k) => k.id !== (e as CustomEvent).detail.key.id); });
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const places = (el: BkKeypad) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".place")];
const layout = (el: BkKeypad) => places(el).map((p) => p.querySelector<BkKeypadKey>("bk-keypad-key")?.label?.[0] ?? "-").join("");
const inFocus = (el: BkKeypad) => el.shadowRoot!.activeElement as HTMLElement | null;
const collect = (el: BkKeypad, type: string) => { const all: CustomEvent[] = []; el.addEventListener(type, (e) => all.push(e as CustomEvent)); return all; };
const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function drag(from: HTMLElement, to: HTMLElement) {
  const centre = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height * 0.8 }; };
  const fire = (type: string, at: object) => from.dispatchEvent(new PointerEvent(type, { ...at, pointerId: 5, pointerType: "mouse", isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  const start = centre(from);
  fire("pointerdown", start);
  fire("pointermove", { ...start, clientY: start.clientY + 8 });
  fire("pointermove", centre(to));
  await frames();
  fire("pointerup", centre(to));
  await frames();
}

afterEach(() => { document.body.innerHTML = ""; document.documentElement.lang = ""; });

describe("bk-keypad", () => {
  it("is one picture with a name, without controls", async () => {
    const el = await mount();
    expect([internals(el).role, internals(el).ariaLabel]).toEqual(["img", "Keys"]);
    expect(el.shadowRoot!.querySelector("bk-sortable, bk-button, [tabindex]")).toBeNull();
    expect(layout(el)).toBe("AB------G");
  });

  it("puts each key on its place, in square places, for each grid", async () => {
    const el = await mount({ columns: 5, rows: 3 });
    expect(places(el).length).toBe(15);
    expect(layout(el)).toBe("AB------G------");
    const [one, two, , , , six] = places(el).map((p) => p.getBoundingClientRect());
    expect(Math.abs(one.width - one.height)).toBeLessThan(0.5);
    expect([two.top, six.left]).toEqual([one.top, one.left]);
    el.columns = 4;
    el.rows = undefined;
    await settled(el);
    expect(places(el).length).toBe(16);
  });

  it("does not show a key whose place is not on the display", async () => {
    const el = await mount({ keys: [...KEYS, { id: "x", place: 12, label: "Xeno" }] });
    expect(layout(el)).toBe("AB------G");
  });

  it("the keys scale with the display, and real-size has the width of the token", async () => {
    const el = await mount({}, { width: 900 });
    const icon = () => el.shadowRoot!.querySelector("bk-keypad-key")!.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect().width / places(el)[0].getBoundingClientRect().width;
    const large = icon();
    el.realSize = true;
    await settled(el);
    const mm = document.createElement("div");
    mm.style.width = "72mm";
    document.body.append(mm);
    expect(el.getBoundingClientRect().width).toBeCloseTo(mm.getBoundingClientRect().width, 0);
    expect(Math.abs(icon() - large)).toBeLessThan(0.04);
  });

  it("is as high as its rows, also beside a higher element in a grid", async () => {
    const el = await mount({ columns: 5, rows: 1 });
    el.parentElement!.style.cssText = "display: grid; grid-template-columns: 1fr 1fr; width: 600px";
    const tall = document.createElement("div");
    tall.style.height = "400px";
    el.after(tall);
    expect(el.getBoundingClientRect().height).toBeLessThan(150);
  });

  it("the corners follow --bk-radius-scale", async () => {
    const el = await mount();
    const radius = () => getComputedStyle(el.shadowRoot!.querySelector("bk-keypad-key")!).borderTopLeftRadius;
    expect(parseFloat(radius())).toBeGreaterThan(0);
    el.style.setProperty("--bk-radius-scale", "0");
    expect(parseFloat(radius())).toBe(0);
  });

  it("is dark in the light theme", async () => {
    const el = await mount();
    expect(getComputedStyle(el).colorScheme).toBe("dark");
    expect(internals(el).states.has("bk-scope")).toBe(true);
  });
});

describe("bk-keypad editable", () => {
  it("is a group, and each key is a group with its name and its state", async () => {
    const el = await mount({ editable: true, selected: "b" });
    expect(internals(el).role).toBe("group");
    const [a, b] = places(el);
    expect([a.getAttribute("role"), a.getAttribute("aria-label"), a.hasAttribute("aria-current")]).toEqual(["group", "Alpha", false]);
    expect(b.getAttribute("aria-current")).toBe("true");
  });

  it("a click on a key, or its button, fires select", async () => {
    const el = await mount({ editable: true });
    const events = collect(el, "select");
    await userEvent.click(places(el)[1], { position: { x: 10, y: 60 } });
    places(el)[0].querySelector<HTMLElement>(".change-key")!.click();
    expect(events.map((e) => e.detail.key.id)).toEqual(["b", "a"]);
  });

  it("an empty place fires add with its place", async () => {
    const el = await mount({ editable: true });
    const events = collect(el, "add");
    places(el)[4].querySelector<HTMLElement>(".add")!.click();
    expect(events.map((e) => e.detail)).toEqual([{ place: 4 }]);
  });

  it("a drag fires move, and the inner reorder does not leave the element", async () => {
    const el = await mount({ editable: true });
    control(el);
    const moves = collect(el, "move"), inner = collect(el, "reorder");
    await drag(places(el)[0], places(el)[8]);
    expect(moves[0].detail).toMatchObject({ key: { id: "a" }, from: 0, to: 8, other: { id: "c" } });
    expect(inner).toEqual([]);
    expect(layout(el)).toBe("GB------A");
    await drag(places(el)[1], places(el)[4]);
    expect(moves[1].detail.other).toBeUndefined();
    expect(layout(el)).toBe("G---B---A");
  });

  it("a cancelled move changes nothing, and the live region says so", async () => {
    const el = await mount({ editable: true });
    el.addEventListener("move", (e) => e.preventDefault());
    await drag(places(el)[0], places(el)[8]);
    await settled(el);
    expect(layout(el)).toBe("AB------G");
    expect(el.shadowRoot!.querySelector("bk-sortable")!.shadowRoot!.querySelector("[aria-live]")!.textContent).toContain("Move cancelled");
  });

  it.each([["ltr", "{ArrowRight}"], ["rtl", "{ArrowLeft}"]])("keyboard in %s: Space, %s and Space move a key, and the focus stays on it", async (dir, arrow) => {
    const el = await mount({ editable: true }, { dir });
    control(el);
    places(el)[1].focus();
    await userEvent.keyboard(` ${arrow} `);
    await frames();
    expect(layout(el)).toBe("A-B-----G");
    expect(inFocus(el)?.getAttribute("aria-label")).toBe("Beta");
    expect(el.focusedKey).toBe("b");
  });

  it.each(["{Delete}", "{Backspace}"])("%s deletes the key in focus, and the focus goes to the empty place", async (key) => {
    const el = await mount({ editable: true });
    control(el);
    const events = collect(el, "remove");
    places(el)[1].focus();
    await userEvent.keyboard(key);
    await frames();
    expect(layout(el)).toBe("A-------G");
    expect(inFocus(el)).toBe(places(el)[1].querySelector(".add"));
    // The focus is on an empty place: the same key deletes nothing more.
    await userEvent.keyboard(key);
    expect([events.length, el.focusedKey]).toEqual([1, undefined]);
  });

  it("the button of a key deletes it and does not choose it", async () => {
    const el = await mount({ editable: true });
    const removed = collect(el, "remove"), chosen = collect(el, "select");
    places(el)[0].querySelector<HTMLElement>(".delete-key")!.click();
    expect([removed.length, chosen.length]).toEqual([1, 0]);
  });

  it("a click on the middle of a small key chooses it, and does not delete it", async () => {
    const el = await mount({ editable: true, columns: 5 }, { width: 300 });
    const removed = collect(el, "remove"), chosen = collect(el, "select");
    await userEvent.hover(places(el)[0]);
    await userEvent.click(places(el)[0]);
    expect([chosen.length, removed.length]).toEqual([1, 0]);
  });

  it("the hidden delete button takes no tap", async () => {
    // The pointer of an earlier test can stand over the first key.
    const el = await mount({ editable: true });
    const r = places(el)[8].querySelector(".delete-key")!.getBoundingClientRect();
    expect(el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(".delete-key")).toBeFalsy();
    places(el)[8].focus();
    expect(el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(".delete-key")).toBeTruthy();
  });

  it("deletes nothing with a modifier, during a move, or in a field of the app", async () => {
    const el = await mount({ editable: true });
    const events = collect(el, "remove");
    places(el)[0].focus();
    await userEvent.keyboard("{Control>}{Delete}{/Control}");
    await userEvent.keyboard(" {Delete}{Escape}");
    const field = document.createElement("input");
    el.after(field);
    field.focus();
    await userEvent.keyboard("a{Backspace}");
    expect(events).toEqual([]);
  });

  it("focusPlace() focuses a key, or the button of an empty place", async () => {
    const el = await mount({ editable: true });
    await el.focusPlace(8);
    expect(inFocus(el)).toBe(places(el)[8]);
    await el.focusPlace(5);
    expect(inFocus(el)).toBe(places(el)[5].querySelector(".add"));
  });

  it("names its buttons in German", async () => {
    document.documentElement.lang = "de";
    const el = await mount({ editable: true });
    const label = (sel: string) => (el.shadowRoot!.querySelector(sel) as HTMLElement & { label: string }).label;
    expect([label(".change-key"), label(".delete-key"), label(".add")]).toEqual(["Alpha ändern", "Alpha löschen", "Neue Taste auf Platz 3"]);
  });
});

describe("bk-keypad-key", () => {
  const key = async (attrs: string) => {
    document.body.innerHTML = `<bk-keypad-key ${attrs}></bk-keypad-key>`;
    await settled(document.body);
    return document.querySelector("bk-keypad-key")!;
  };
  it("is a picture with its name, also when the name does not show", async () => {
    const el = await key(`icon="lock" label="Lock"`);
    expect([internals(el).role, internals(el).ariaLabel]).toEqual(["img", "Lock"]);
    expect(el.shadowRoot!.querySelector(".label")).toBeNull();
    el.showLabel = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".label")!.textContent).toBe("Lock");
  });
  it("without a name it only decorates", async () => {
    expect(internals(await key(`icon="lock"`)).role).toBeNull();
  });
  it("a picture replaces the icon, and a hue is the light until the key is off", async () => {
    const el = await key(`icon="lock" image="data:image/gif;base64,R0lGODlhAQABAAAAACw=" label="Lock"`);
    expect([!!el.shadowRoot!.querySelector("img"), !!el.shadowRoot!.querySelector("bk-icon")]).toEqual([true, false]);
    const bg = () => getComputedStyle(el).backgroundColor;
    const dark = bg();
    el.hue = "3";
    await el.updateComplete;
    const lit = bg();
    el.off = true;
    await el.updateComplete;
    expect(lit).not.toBe(dark);
    expect(bg()).not.toBe(lit);
  });
});
