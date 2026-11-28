import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
import "./bk-input-inline.js";
import "./bk-dialog.js";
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
    expect($(el, "[role=alert]").textContent).toBe("Please enter a value.");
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

  it("a click outside cancels", async () => {
    const el = await mount(`<bk-input-inline value="a" label="Name"></bk-input-inline>`);
    let cancelled = 0;
    el.addEventListener("cancel", () => cancelled++);
    await open(el);
    await type(el, "changed");
    document.body.insertAdjacentHTML("beforeend", `<button id="outside">x</button>`);
    await userEvent.click(document.getElementById("outside")!);
    await el.updateComplete;
    expect([el.editing, el.value, cancelled]).toEqual([false, "a", 1]);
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
