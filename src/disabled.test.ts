// `disabled` of each form-associated element of the library, set and cleared as a property. The browser calls
// `formDisabledCallback` when the element reflects the property, in the middle of its own update. The inner control
// must follow in that same update.
import { afterEach, describe, expect, it } from "vitest";
import { LitElement } from "lit";
import "./index.js";
import "./components/bk-button.js";

type Control = LitElement & { disabled: boolean };
const tags = Object.keys(import.meta.glob("./components/bk-*.ts"))
  .filter((f) => !/\.(test|stories)\.ts$/.test(f))
  .map((f) => f.slice(13, -3))
  .filter((tag) => (customElements.get(tag) as { formAssociated?: boolean } | undefined)?.formAssociated);

/** Whether the element counts itself as disabled: what its render and its handlers read. */
const off = (el: Control) => (el as unknown as { isDisabled: boolean }).isDisabled;
/** The disabled parts of the shadow root, as the last render left them. */
const parts = (el: Control) => [...el.shadowRoot!.querySelectorAll("*")].map((n) => `${n.localName}:${n.matches(":disabled")}:${n.getAttribute("aria-disabled")}`);

afterEach(() => {
  document.body.innerHTML = "";
});

describe("disabled as a property", () => {
  it("finds the form-associated elements", () => {
    expect(tags).toContain("bk-button");
    expect(tags).toContain("bk-input-text");
    expect(tags).toContain("bk-checkbox");
    expect(tags.length).toBeGreaterThan(20);
  });

  it.each(tags)("%s is enabled again after true and false", async (tag) => {
    const el = document.createElement(tag) as Control;
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const before = parts(el);
    el.disabled = true;
    await el.updateComplete;
    expect(off(el)).toBe(true);
    el.disabled = false;
    await el.updateComplete;
    expect(el.matches(":disabled")).toBe(false);
    expect(off(el)).toBe(false);
    expect(parts(el)).toEqual(before);
  });

  it.each(["bk-button", "bk-input-text"])("%s stays disabled in a disabled fieldset, and follows the fieldset after that", async (tag) => {
    const fieldset = document.createElement("fieldset");
    const el = document.createElement(tag) as Control;
    fieldset.append(el);
    document.body.append(fieldset);
    await el.updateComplete;
    const inner = () => el.shadowRoot!.querySelector<HTMLButtonElement | HTMLInputElement>("button, input")!.disabled;
    el.disabled = true;
    await el.updateComplete;
    fieldset.disabled = true;
    await el.updateComplete;
    el.disabled = false;
    await el.updateComplete;
    expect(inner()).toBe(true);
    fieldset.disabled = false;
    await el.updateComplete;
    expect(inner()).toBe(false);
  });

  it.each(["bk-button", "bk-input-text"])("%s takes the property that the app set before the element was defined over the attribute", async (tag) => {
    // The HTML of a server has the attribute, the app clears the property, and the definition comes last.
    const late = `x-late-${tag}`;
    const el = document.createElement(late) as Control;
    el.setAttribute("disabled", "");
    el.disabled = false;
    document.body.append(el);
    customElements.define(late, class extends (customElements.get(tag) as typeof LitElement) {});
    await el.updateComplete;
    expect(el.hasAttribute("disabled")).toBe(false);
    expect(el.shadowRoot!.querySelector<HTMLButtonElement | HTMLInputElement>("button, input")!.disabled).toBe(false);
  });

  it("bk-button takes a click again", async () => {
    const el = document.createElement("bk-button");
    el.textContent = "Save";
    document.body.append(el);
    let clicks = 0;
    el.addEventListener("click", () => clicks++);
    el.disabled = true;
    await el.updateComplete;
    el.shadowRoot!.querySelector("button")!.click();
    expect(clicks).toBe(0);
    el.disabled = false;
    await el.updateComplete;
    el.shadowRoot!.querySelector("button")!.click();
    expect(clicks).toBe(1);
  });
});
