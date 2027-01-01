import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
import "./bk-input-inline.js";
import "./bk-dialog.js";
import "./bk-select.js";
import "./bk-input-text.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkInputInline, InputInlineSaveDetail } from "./bk-input-inline.js";
import { settled } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputInline> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector("bk-input-inline")!;
}
const $ = <T extends Element = HTMLElement>(el: BkInputInline, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const innerButton = (el: Element) => el.shadowRoot!.querySelector("button")!;
async function open(el: BkInputInline) {
  innerButton($(el, "bk-button.pencil-button")).click();
  await settled(el.shadowRoot!);
}
async function type(el: BkInputInline, text: string) {
  await userEvent.fill($<HTMLInputElement>(el, "input"), text);
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-input-inline", () => {
  it("a text that fills the line leaves room for the pencil: the pencil ends inside the container", async () => {
    const el = await mount(`<div style="width:240px"><bk-input-inline value="A long title that does not fit on one line of this width" label="Title"></bk-input-inline></div>`);
    const frame = el.parentElement!.getBoundingClientRect();
    expect($(el, ".pencil").getBoundingClientRect().right).toBeLessThanOrEqual(frame.right);
    expect(el.parentElement!.scrollWidth).toBe(240);
    expect($(el, ".text").scrollWidth).toBeGreaterThan($(el, ".text").clientWidth);
  });

  it("opens a focused, named field; the pencil is named after the label", async () => {
    const el = await mount(`<bk-input-inline value="Report" label="Title"></bk-input-inline>`);
    expect(innerButton($(el, ".pencil-button")).getAttribute("aria-label")).toBe("Edit Title");
    await open(el);
    expect(el.editing).toBe(true);
    const input = $<HTMLInputElement>(el, "input");
    expect(deepActiveElement()).toBe(input);
    expect(input.getAttribute("aria-label")).toBe("Title");
    expect(input.value).toBe("Report");
  });

  it("Enter saves synchronously and returns focus to the pencil", async () => {
    const el = await mount(`<form><bk-input-inline value="Report" label="Title"></bk-input-inline></form>`);
    let submitted = 0;
    el.closest("form")!.addEventListener("submit", (e) => { e.preventDefault(); submitted++; });
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<InputInlineSaveDetail>).detail.value));
    await open(el);
    await type(el, "  Annual report ");
    await userEvent.keyboard("{Enter}");
    await settled(el.shadowRoot!);
    expect(saved).toEqual(["Annual report"]);
    expect(el.value).toBe("Annual report");
    expect(el.editing).toBe(false);
    expect(submitted).toBe(0);
    expect(deepActiveElement()).toBe(innerButton($(el, ".pencil-button")));
  });

  it("async save: done(error) keeps it open with an alert, done() commits", async () => {
    const el = await mount(`<bk-input-inline value="a" label="Name"></bk-input-inline>`);
    let pending: InputInlineSaveDetail | undefined;
    el.addEventListener("save", (e) => {
      e.preventDefault();
      pending = (e as CustomEvent<InputInlineSaveDetail>).detail;
    });
    await open(el);
    await type(el, "taken");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.editing).toBe(true);
    expect($(el, "input").hasAttribute("disabled")).toBe(true);
    pending!.done("Name taken");
    await el.updateComplete;
    expect(el.editing).toBe(true);
    expect(el.value).toBe("a");
    expect($(el, "[role=alert]").textContent).toBe("Name taken");
    expect($(el, "[part=error]").textContent).toBe("Name taken");
    expect($(el, "input").getAttribute("aria-invalid")).toBe("true");
    await type(el, "free");
    await userEvent.keyboard("{Enter}");
    pending!.done();
    await el.updateComplete;
    expect(el.value).toBe("free");
    expect(el.editing).toBe(false);
  });

  it("required rejects empty values; unchanged values cancel", async () => {
    const el = await mount(`<bk-input-inline value="a" label="Name" required></bk-input-inline>`);
    let saves = 0;
    let cancels = 0;
    el.addEventListener("save", () => saves++);
    el.addEventListener("cancel", () => cancels++);
    await open(el);
    await type(el, "  ");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.editing).toBe(true);
    expect($(el, "[role=alert]").textContent).toBe("Enter a value.");
    await type(el, "a");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.editing).toBe(false);
    expect(saves).toBe(0);
    expect(cancels).toBe(1);
  });

  it("Esc cancels without closing a surrounding dialog", async () => {
    await mount(`<bk-dialog heading="Settings" open><bk-input-inline value="x" label="Name"></bk-input-inline></bk-dialog>`);
    const dialog = document.querySelector<BkDialog>("bk-dialog")!;
    const el = document.querySelector<BkInputInline>("bk-input-inline")!;
    let dialogCancels = 0;
    dialog.addEventListener("cancel", () => dialogCancels++);
    await open(el);
    await type(el, "changed");
    await userEvent.keyboard("{Escape}");
    await settled(el.shadowRoot!);
    expect(el.editing).toBe(false);
    expect(el.value).toBe("x");
    expect(dialog.open).toBe(true);
    expect(dialogCancels).toBe(0);
  });

  it("disabled-reason turns the pencil off, keeps it focusable and describes it", async () => {
    const el = await mount(`<bk-input-inline value="x" label="Name" disabled-reason="Only owners can rename"></bk-input-inline>`);
    await settled(el.shadowRoot!);
    await new Promise((r) => setTimeout(r, 50));
    const btn = innerButton($(el, ".pencil-button"));
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute("aria-disabled")).toBe("true");
    expect(btn.ariaDescription).toBe("Edit Name. Only owners can rename");
    btn.click();
    await el.updateComplete;
    expect(el.editing).toBe(false);
    el.edit();
    await el.updateComplete;
    expect(el.editing).toBe(false);
  });

  it("speaks German", async () => {
    const host = await mount(`<div lang="de"><bk-input-inline value="x" label="Name" editing></bk-input-inline></div>`);
    const el = host as unknown as BkInputInline;
    const labels = [...el.shadowRoot!.querySelectorAll("bk-button")].map((b) => b.getAttribute("label"));
    expect(labels).toEqual(["Speichern (Eingabe)"]);
    expect(el.shadowRoot!.querySelector("input")!.getAttribute("aria-description")).toBe("Abbrechen (Esc)");
  });
});

describe("bk-input-inline: the line", () => {
  it("the pencil does not make the line of text taller", async () => {
    const edit = await mount(`<bk-input-inline value="A title" label="Title" style="font-size: 14px; line-height: 20px"></bk-input-inline>`);
    expect(Math.round(edit.getBoundingClientRect().height)).toBe(20);
    const pencil = edit.shadowRoot!.querySelector("bk-button")!.getBoundingClientRect();
    expect(pencil.height).toBeGreaterThan(20);
  });

  it("editing keeps the look of the line: the same font, the text in its place, the line as tall", async () => {
    const el = await mount(`<bk-input-inline value="A title" label="Title" style="font-size: 24px; font-weight: 700; line-height: 32px"></bk-input-inline>`);
    // Where the glyphs start: past the padding and the border, which reach out from the text.
    const contentStart = (node: Element) => {
      const st = getComputedStyle(node);
      return node.getBoundingClientRect().left + parseFloat(st.paddingLeft) + parseFloat(st.borderLeftWidth);
    };
    const textStart = contentStart($(el, ".text"));
    const height = el.getBoundingClientRect().height;
    await open(el);
    const input = $<HTMLInputElement>(el, "input");
    const style = getComputedStyle(input);
    expect([style.fontSize, style.fontWeight, style.lineHeight]).toEqual(["24px", "700", "32px"]);
    // The text starts where it started: the frame reaches out, the padding does not push it.
    expect(Math.abs(contentStart(input) - textStart)).toBeLessThan(1);
    expect(Math.abs(textStart - el.getBoundingClientRect().left)).toBeLessThan(1);
    expect(Math.round(el.getBoundingClientRect().height)).toBe(Math.round(height));
    // As wide as its text, not as wide as the line.
    expect(input.getBoundingClientRect().width).toBeLessThan(400);
  });

  it("the check stands in the pencil's place: the text after it does not move", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-inline value="A title" label="Title"></bk-input-inline><span id="after">after</span>`;
    document.body.append(host);
    const el = host.querySelector<BkInputInline>("bk-input-inline")!;
    await el.updateComplete;
    // The icon-only pencil wraps its control in a bk-tooltip: wait until button and tooltip rendered.
    const pencil = $(el, "bk-button.pencil-button") as HTMLElement & { updateComplete: Promise<unknown> };
    await pencil.updateComplete;
    await pencil.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>("bk-tooltip")?.updateComplete;
    const before = host.querySelector("#after")!.getBoundingClientRect().left;
    await open(el);
    expect(Math.abs(host.querySelector("#after")!.getBoundingClientRect().left - before)).toBeLessThan(1);
  });

  it("with a mouse the hidden pencil keeps its room after the text and catches no pointer", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-inline value="A title" label="Title"></bk-input-inline><span id="after">after</span>`;
    document.body.append(host);
    const el = host.querySelector<BkInputInline>("bk-input-inline")!;
    await el.updateComplete;
    if (!matchMedia("(hover: hover)").matches) return;
    const text = $(el, ".text").getBoundingClientRect();
    const pencil = $(el, "bk-button.pencil-button").getBoundingClientRect();
    expect(pencil.left).toBeGreaterThanOrEqual(text.right);
    expect(Math.round(el.getBoundingClientRect().right)).toBe(Math.round($(el, ".pencil").getBoundingClientRect().right));
    expect(getComputedStyle($(el, ".pencil")).pointerEvents).toBe("none");
  });

  it("a container as wide as its content shows the whole text (a heading in a flex row)", async () => {
    const el = await mount(`<div style="display:flex;width:800px"><h1 style="margin:0"><bk-input-inline value="Spring plant swap" label="Title"></bk-input-inline></h1></div>`);
    const text = $(el, ".text");
    expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
  });

  it("a click outside saves, as in a cell of a spreadsheet", async () => {
    const el = await mount(`<bk-input-inline value="a" label="Name"></bk-input-inline>`);
    const saved: string[] = [];
    let cancelled = 0;
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<{ value: string }>).detail.value));
    el.addEventListener("cancel", () => cancelled++);
    await open(el);
    await type(el, "changed");
    document.body.insertAdjacentHTML("beforeend", `<button id="outside">x</button>`);
    await userEvent.click(document.getElementById("outside")!);
    await el.updateComplete;
    expect([el.editing, el.value, saved, cancelled]).toEqual([false, "changed", ["changed"], 0]);
  });

  it("Tab out of the element saves and moves the focus on; an empty value also fires save", async () => {
    const el = await mount(`<bk-input-inline value="Report" label="Title"></bk-input-inline>`);
    el.insertAdjacentHTML("afterend", `<button id="next">Next</button>`);
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<{ value: string }>).detail.value));
    await open(el);
    await type(el, "Draft");
    // The first Tab reaches the check, which is inside the element: the field stays open.
    await userEvent.keyboard("{Tab}");
    expect(el.editing).toBe(true);
    await userEvent.keyboard("{Tab}");
    await settled(el.shadowRoot!);
    expect([el.editing, el.value]).toEqual([false, "Draft"]);
    expect(document.activeElement?.id).toBe("next");
    await open(el);
    await type(el, "");
    await userEvent.keyboard("{Tab}{Tab}");
    await settled(el.shadowRoot!);
    expect(saved).toEqual(["Draft", ""]);
  });

  it("a click outside with an error keeps the field open", async () => {
    const el = await mount(`<bk-input-inline value="a" label="Name"></bk-input-inline>`);
    el.addEventListener("save", (e) => { e.preventDefault(); (e as CustomEvent<{ done: (m?: string) => void }>).detail.done("Name already taken"); });
    await open(el);
    await type(el, "taken");
    document.body.insertAdjacentHTML("beforeend", `<button id="outside">x</button>`);
    await userEvent.click(document.getElementById("outside")!);
    await settled(el.shadowRoot!);
    expect([el.editing, el.value]).toEqual([true, "a"]);
    expect(el.shadowRoot!.activeElement?.localName).toBe("input");
  });

  it("rendered open takes no focus, so the page does not scroll to it; opened later it does", async () => {
    const el = await mount(`<bk-input-inline editing value="a" label="Name"></bk-input-inline>`);
    await settled(el.shadowRoot!);
    expect(el.shadowRoot!.activeElement).toBeNull();
    el.cancel();
    await el.updateComplete;
    el.editing = true;
    await settled(el.shadowRoot!);
    expect(el.shadowRoot!.activeElement?.localName).toBe("input");
  });
});

describe("bk-input-inline with a slotted control", () => {
  const select = `<bk-input-inline label="Status" value="open"><span slot="display">Open!</span>
    <bk-select slot="edit" aria-label="Status"><option value="open">Open</option><option value="closed">Closed</option><option value="blocked">Blocked</option></bk-select></bk-input-inline>`;
  const control = (el: BkInputInline) => el.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean> }>("[slot=edit]")!;

  it("shows the display slot, opens the control focused, saves its value with the keyboard and cancels with Esc", async () => {
    const el = await mount(select);
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=display]")!.assignedElements()[0]!.textContent).toBe("Open!");
    expect(el.shadowRoot!.querySelector("slot[name=edit]")).toBeNull();
    await open(el);
    expect(el.editing).toBe(true);
    const c = control(el);
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=edit]")!.assignedElements()[0]).toBe(c);
    expect(c.value).toBe("open");
    expect(deepActiveElement()?.getRootNode()).toBe(c.shadowRoot);
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<InputInlineSaveDetail>).detail.value));
    c.value = "closed";
    await c.updateComplete;
    innerButton($(el, ".save-button")).click();
    await settled(el.shadowRoot!);
    expect(saved).toEqual(["closed"]);
    expect(el.value).toBe("closed");
    expect(el.editing).toBe(false);

    await open(el);
    control(el).value = "blocked";
    await control(el).updateComplete;
    control(el).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true, cancelable: true }));
    await settled(el.shadowRoot!);
    expect(el.editing).toBe(false);
    expect(el.value).toBe("closed");
    expect(control(el).value).toBe("closed");
  });

  it("an empty multiline field opens as wide as the line", async () => {
    const el = await mount(`<div style="inline-size: 300px"><bk-input-inline label="Note"><bk-input-text slot="edit" aria-label="Note" multiline autogrow rows="2"></bk-input-text></bk-input-inline></div>`);
    await open(el);
    expect(el.getBoundingClientRect().width).toBe(300);
    expect(control(el).getBoundingClientRect().width).toBeGreaterThan(200);
    el.cancel();
    await settled(el.shadowRoot!);
    expect(el.getBoundingClientRect().width).toBeLessThan(200);
  });

  it("a multiline field saves on Ctrl+Enter or Meta+Enter, and the check names the keys", async () => {
    const el = await mount(`<bk-input-inline label="Note" value="One"><bk-input-text slot="edit" aria-label="Note" multiline></bk-input-text></bk-input-inline>`);
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<InputInlineSaveDetail>).detail.value));
    const label = (of: BkInputInline) => $<HTMLElement & { label: string }>(of, ".save-button").label;
    await open(el);
    expect(label(el)).toMatch(/^Save \((Ctrl\+Enter|⌘.*)\)$/);
    await userEvent.keyboard("{Enter}Two");
    expect(el.editing).toBe(true);
    const first = control(el).value;
    expect(first).toContain("\n");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await settled(el.shadowRoot!);
    expect(el.editing).toBe(false);
    await open(el);
    await userEvent.keyboard("!");
    const second = control(el).value;
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
    await settled(el.shadowRoot!);
    expect(saved).toEqual([first, second]);
    const line = await mount(`<bk-input-inline label="Name" value="Alex"></bk-input-inline>`);
    await open(line);
    expect(label(line)).toBe("Save (Enter)");
  });

  it("a cancel button gives the pointer a way out, and Enter in a one-line text control saves", async () => {
    const el = await mount(`<bk-input-inline label="Name" value="Alex"><bk-input-text slot="edit" aria-label="Name"></bk-input-text></bk-input-inline>`);
    await open(el);
    const c = control(el);
    expect(c.value).toBe("Alex");
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<InputInlineSaveDetail>).detail.value));
    c.value = "Alex Rivera";
    await c.updateComplete;
    await userEvent.keyboard("{Enter}");
    await settled(el.shadowRoot!);
    expect(saved).toEqual(["Alex Rivera"]);
    await open(el);
    innerButton($(el, ".cancel-button")).click();
    await settled(el.shadowRoot!);
    expect(el.editing).toBe(false);
  });

  it("done(message) keeps the control open and shows the message", async () => {
    const el = await mount(select);
    el.addEventListener("save", (e) => {
      e.preventDefault();
      (e as CustomEvent<InputInlineSaveDetail>).detail.done("Not allowed");
    });
    await open(el);
    control(el).value = "closed";
    await control(el).updateComplete;
    innerButton($(el, ".save-button")).click();
    await settled(el.shadowRoot!);
    expect(el.editing).toBe(true);
    expect($(el, "[part=error]").textContent).toBe("Not allowed");
    expect(el.value).toBe("open");
  });

  it("takes the value of the control when `value` is not set", async () => {
    const el = await mount(`<bk-input-inline label="Name"><bk-input-text slot="edit" value="Alex"></bk-input-text></bk-input-inline>`);
    expect(el.value).toBe("Alex");
  });
});

describe("bk-input-inline: the pencil at rest", () => {
  it("--bk-input-inline-edit-opacity shows the pencil without hover and focus", async () => {
    const el = await mount(`<bk-input-inline value="A title" label="Title"></bk-input-inline>`);
    const opacity = () => getComputedStyle($(el, ".pencil")).opacity;
    await userEvent.unhover(el);
    $(el, ".pencil").style.transition = "none";
    if (matchMedia("(hover: hover)").matches) expect(opacity()).toBe("0");
    el.style.setProperty("--bk-input-inline-edit-opacity", "1");
    expect(opacity()).toBe("1");
  });
});
