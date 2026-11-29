import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-input-group.js";
import "./bk-input-number.js";
import "./bk-select.js";
import "./bk-fieldset.js";
import type { BkInputGroup } from "./bk-input-group.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
  return host;
}
const group = (h: HTMLElement) => h.querySelector("bk-input-group")! as BkInputGroup;
const markup = `<form><bk-input-group name="duration" label="Duration" hint="Pick an amount and a unit.">
  <bk-input-number name="amount" aria-label="Amount" value="30"></bk-input-number>
  <bk-select name="unit" aria-label="Unit" value="min"><option value="min">minutes</option><option value="h">hours</option></bk-select>
</bk-input-group></form>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-input-group", () => {
  it("is a group named by its label with one label and one hint; the children keep their names", async () => {
    const g = group(await mount(markup));
    const box = g.shadowRoot!.querySelector("[role=group]")!;
    expect(box.getAttribute("aria-labelledby")).toBe("label");
    expect(g.shadowRoot!.querySelectorAll("label")).toHaveLength(1);
    expect(g.shadowRoot!.querySelectorAll("[part=hint]")).toHaveLength(1);
    expect(box.getAttribute("aria-describedby")).toBe("hint");
    expect(g.controls[0]!.shadowRoot!.querySelector("input")!.getAttribute("aria-label")).toBe("Amount");
  });

  it("follows the children through `compose`, fires its own events and keeps child events inside", async () => {
    const h = await mount(markup);
    const g = group(h);
    g.compose = (values) => values.join(" ");
    await g.updateComplete;
    g.controls[0]!.shadowRoot!.querySelector("input")!.focus();
    const seen: string[] = [];
    h.addEventListener("input", (e) => seen.push((e.target as HTMLElement).localName));
    await userEvent.keyboard("{ArrowUp}");
    await g.updateComplete;
    expect(g.value).toBe("31 min");
    expect(seen).toEqual(["bk-input-group"]);
    expect(new FormData(g.closest("form")!).get("duration")).toBe("31 min");
  });

  it("a click on the label focuses the first child", async () => {
    const g = group(await mount(markup));
    g.shadowRoot!.querySelector<HTMLElement>("label")!.click();
    expect(document.activeElement).toBe(g.controls[0]);
  });

  it("shows one message for the group: required and a custom validity", async () => {
    const h = await mount(`<form><bk-input-group name="g" label="Price" required>
      <bk-input-number aria-label="Amount"></bk-input-number></bk-input-group></form>`);
    const g = group(h);
    g.compose = (v) => v[0] ?? "";
    await g.updateComplete;
    expect(g.checkValidity()).toBe(false);
    expect(g.validity.valueMissing).toBe(true);
    g.reportValidity();
    await g.updateComplete;
    expect(g.shadowRoot!.querySelectorAll("[part=error]")).toHaveLength(1);
    g.controls[0]!.value = "5";
    g.controls[0]!.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await g.updateComplete;
    expect(g.checkValidity()).toBe(true);
    g.setCustomValidity("Too cheap");
    expect(g.validationMessage).toBe("Too cheap");
  });

  it("a disabled group disables its children and gives back only what it disabled; reset reaches the children", async () => {
    const h = await mount(markup);
    const g = group(h);
    (g.controls[1] as unknown as { disabled: boolean }).disabled = true;
    g.disabled = true;
    await g.updateComplete;
    expect((g.controls[0] as unknown as { disabled: boolean }).disabled).toBe(true);
    g.disabled = false;
    await g.updateComplete;
    expect((g.controls[0] as unknown as { disabled: boolean }).disabled).toBe(false);
    expect((g.controls[1] as unknown as { disabled: boolean }).disabled).toBe(true);
    (g.controls[1] as unknown as { disabled: boolean }).disabled = false;
    g.controls[0]!.value = "99";
    g.closest("form")!.reset();
    await (g.controls[0] as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(g.controls[0]!.value).toBe("30");
  });
});
