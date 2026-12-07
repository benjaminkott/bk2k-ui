import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-button.js";
import "./bk-fieldset.js";
import "./bk-input-text.js";
import type { BkFieldset } from "./bk-fieldset.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function flush(el: Element) {
  await settle();
  await Promise.all([el, ...el.querySelectorAll("*")].map((x) => (x as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
}
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await flush(host);
  return host.firstElementChild as T;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-fieldset", () => {
  it("is a group named by its legend and described by hint or error", async () => {
    const el = await mount<BkFieldset>(`<bk-fieldset legend="Address" hint="EU only" required><bk-input-text label="Street"></bk-input-text></bk-fieldset>`);
    const fs = el.shadowRoot!.querySelector("fieldset")!;
    const legend = el.shadowRoot!.querySelector("legend")!;
    expect(legend.textContent).toContain("Address");
    expect(legend.querySelector(".sr-only")!.textContent).toContain("required");
    expect(fs.getAttribute("aria-describedby")).toBe("message");
    expect(el.shadowRoot!.querySelector("#message")!.textContent).toBe("EU only");
    el.error = "Enter a full address.";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("#message")!.textContent).toBe("Enter a full address.");
    expect(el.shadowRoot!.querySelector("[part=error]")).not.toBeNull();
  });

  it("the actions sit at the end of the legend row and are not part of the name of the group", async () => {
    const el = await mount<BkFieldset>(`<bk-fieldset legend="People with access"><bk-button slot="actions" size="sm" variant="ghost">Change</bk-button><bk-input-text label="Name"></bk-input-text></bk-fieldset>`);
    const legend = el.shadowRoot!.querySelector("legend")!.getBoundingClientRect();
    const actions = el.shadowRoot!.querySelector<HTMLElement>("[part=actions]")!;
    expect(actions.hidden).toBe(false);
    const box = actions.getBoundingClientRect();
    expect(Math.round(box.right)).toBe(Math.round(el.getBoundingClientRect().right));
    expect(Math.abs((box.top + box.bottom) / 2 - (legend.top + legend.bottom) / 2)).toBeLessThan(1);
    await expect.element(page.getByRole("group", { name: "People with access", exact: true })).toBeInTheDocument();
    const bare = await mount<BkFieldset>(`<bk-fieldset legend="Contact"><bk-input-text label="Name"></bk-input-text></bk-fieldset>`);
    expect(bare.shadowRoot!.querySelector<HTMLElement>("[part=actions]")!.hidden).toBe(true);
  });

  it("disabled disables native and library controls, which then submit nothing", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-fieldset legend="Contact" disabled>
      <input name="a" value="1"><bk-input-text name="b" value="2"></bk-input-text><bk-button type="submit">Go</bk-button>
    </bk-fieldset><input name="c" value="3"></form>`);
    const el = form.querySelector("bk-fieldset")!;
    expect(form.querySelector<HTMLInputElement>("[name=a]")!.disabled).toBe(true);
    expect(form.querySelector("bk-input-text")!.disabled).toBe(true);
    expect(form.querySelector("bk-button")!.hasAttribute("disabled")).toBe(true);
    expect([...new FormData(form).keys()]).toEqual(["c"]);
    expect(el.shadowRoot!.querySelector("fieldset")!.disabled).toBe(true);

    el.disabled = false;
    await flush(form);
    expect(form.querySelector<HTMLInputElement>("[name=a]")!.disabled).toBe(false);
    expect(form.querySelector("bk-input-text")!.disabled).toBe(false);
    expect([...new FormData(form).keys()]).toEqual(["a", "b", "c"]);
  });

  it("keeps controls that were disabled before, and disables controls added later", async () => {
    const el = await mount<BkFieldset>(`<bk-fieldset><input name="a" disabled><input name="b"></bk-fieldset>`);
    el.disabled = true;
    await flush(el);
    const added = document.createElement("input");
    el.append(added);
    await flush(el);
    expect(added.disabled).toBe(true);
    el.disabled = false;
    await flush(el);
    expect(el.querySelector<HTMLInputElement>("[name=a]")!.disabled).toBe(true);
    expect(el.querySelector<HTMLInputElement>("[name=b]")!.disabled).toBe(false);
    expect(added.disabled).toBe(false);
  });

  it("disables a form-associated custom element that is defined later", async () => {
    const tag = `x-late-field-${Math.random().toString(36).slice(2)}`;
    const el = await mount<BkFieldset>(`<bk-fieldset disabled><${tag}></${tag}><x-not-a-field-zz></x-not-a-field-zz></bk-fieldset>`);
    const late = el.querySelector(tag)!;
    expect(late.hasAttribute("disabled")).toBe(false);
    customElements.define(tag, class extends HTMLElement { static formAssociated = true; });
    await flush(el);
    expect(late.hasAttribute("disabled")).toBe(true);
    el.disabled = false;
    await flush(el);
    expect(late.hasAttribute("disabled")).toBe(false);
  });

  it("a control that leaves a disabled fieldset is enabled again", async () => {
    const el = await mount<BkFieldset>(`<bk-fieldset disabled><input name="a"></bk-fieldset>`);
    const a = el.querySelector("input")!;
    expect(a.disabled).toBe(true);
    document.body.append(a);
    await flush(el);
    expect(a.disabled).toBe(false);
  });

  it("an inner disabled fieldset keeps its controls disabled when the outer one is enabled", async () => {
    const outer = await mount<BkFieldset>(`<bk-fieldset disabled><bk-fieldset id="inner"><input name="a"></bk-fieldset></bk-fieldset>`);
    const inner = outer.querySelector<BkFieldset>("#inner")!;
    inner.disabled = true;
    await flush(outer);
    outer.disabled = false;
    await flush(outer);
    expect(outer.querySelector("input")!.disabled).toBe(true);
    inner.disabled = false;
    await flush(outer);
    expect(outer.querySelector("input")!.disabled).toBe(false);
  });
});

describe("bk-fieldset hint slot", () => {
  it("describes the group with rich hint content", async () => {
    const el = await mount<BkFieldset>(`<bk-fieldset legend="Storage"><span slot="hint">Use <code>storage-boxes</code></span></bk-fieldset>`);
    await settle();
    await flush(el);
    const fs = el.shadowRoot!.querySelector("fieldset")!;
    const hint = el.shadowRoot!.querySelector<HTMLElement>("[part=hint]")!;
    expect(hint.hidden).toBe(false);
    expect(fs.getAttribute("aria-describedby")).toBe(hint.id);
    expect(el.shadowRoot!.getElementById(hint.id)).toBe(hint);
  });
});
