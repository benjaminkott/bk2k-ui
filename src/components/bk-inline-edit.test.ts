import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
import "./bk-inline-edit.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkInlineEdit, InlineEditSaveDetail } from "./bk-inline-edit.js";
import type { BkInput } from "./bk-input.js";
import { settled } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInlineEdit> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector("bk-inline-edit")!;
}
const $ = <T extends Element = HTMLElement>(el: BkInlineEdit, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const innerButton = (el: Element) => el.shadowRoot!.querySelector("button")!;
async function open(el: BkInlineEdit) {
  innerButton($(el, "bk-icon-button.pencil-button")).click();
  await settled(el.shadowRoot!);
}
async function type(el: BkInlineEdit, text: string) {
  const input = $<BkInput>(el, "bk-input");
  await userEvent.fill(input.shadowRoot!.querySelector("input")!, text);
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-inline-edit", () => {
  it("opens a focused, named field; the pencil is named after the label", async () => {
    const el = await mount(`<bk-inline-edit value="Report" label="Title"></bk-inline-edit>`);
    expect(innerButton($(el, ".pencil-button")).getAttribute("aria-label")).toBe("Edit Title");
    await open(el);
    expect(el.editing).toBe(true);
    const input = $<BkInput>(el, "bk-input").shadowRoot!.querySelector("input")!;
    expect(deepActiveElement()).toBe(input);
    expect(input.getAttribute("aria-label")).toBe("Title");
    expect(input.value).toBe("Report");
  });

  it("Enter saves synchronously and returns focus to the pencil", async () => {
    const el = await mount(`<form><bk-inline-edit value="Report" label="Title"></bk-inline-edit></form>`);
    let submitted = 0;
    el.closest("form")!.addEventListener("submit", (e) => { e.preventDefault(); submitted++; });
    const saved: string[] = [];
    el.addEventListener("save", (e) => saved.push((e as CustomEvent<InlineEditSaveDetail>).detail.value));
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
    const el = await mount(`<bk-inline-edit value="a" label="Name"></bk-inline-edit>`);
    let pending: InlineEditSaveDetail | undefined;
    el.addEventListener("save", (e) => {
      e.preventDefault();
      pending = (e as CustomEvent<InlineEditSaveDetail>).detail;
    });
    await open(el);
    await type(el, "taken");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.editing).toBe(true);
    expect($(el, "bk-input").hasAttribute("disabled")).toBe(true);
    pending!.done("Name taken");
    await el.updateComplete;
    expect(el.editing).toBe(true);
    expect(el.value).toBe("a");
    expect($(el, "[role=alert]").textContent).toBe("Name taken");
    expect($<BkInput>(el, "bk-input").error).toBe("Name taken");
    await type(el, "free");
    await userEvent.keyboard("{Enter}");
    pending!.done();
    await el.updateComplete;
    expect(el.value).toBe("free");
    expect(el.editing).toBe(false);
  });

  it("required rejects empty values; unchanged values cancel", async () => {
    const el = await mount(`<bk-inline-edit value="a" label="Name" required></bk-inline-edit>`);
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
    await mount(`<bk-dialog heading="Settings" open><bk-inline-edit value="x" label="Name"></bk-inline-edit></bk-dialog>`);
    const dialog = document.querySelector<BkDialog>("bk-dialog")!;
    const el = document.querySelector<BkInlineEdit>("bk-inline-edit")!;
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
    const el = await mount(`<bk-inline-edit value="x" label="Name" disabled-reason="Only owners can rename"></bk-inline-edit>`);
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
    const host = await mount(`<div lang="de"><bk-inline-edit value="x" label="Name" editing></bk-inline-edit></div>`);
    const el = host as unknown as BkInlineEdit;
    const labels = [...el.shadowRoot!.querySelectorAll("bk-icon-button")].map((b) => b.getAttribute("label"));
    expect(labels).toEqual(["Speichern (Eingabe)", "Abbrechen (Esc)"]);
  });
});

describe("bk-inline-edit: the line", () => {
  it("the pencil does not make the line of text taller", async () => {
    const edit = await mount(`<bk-inline-edit value="A title" label="Title" style="font-size: 14px; line-height: 20px"></bk-inline-edit>`);
    expect(Math.round(edit.getBoundingClientRect().height)).toBe(20);
    const pencil = edit.shadowRoot!.querySelector("bk-icon-button")!.getBoundingClientRect();
    expect(pencil.height).toBeGreaterThan(20);
  });
});
