import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-form-steps.js";
import "./bk-fieldset.js";
import "./bk-input-text.js";
import "./bk-radio-group.js";
import "./bk-radio.js";
import "./bk-steps.js";
import type { BkFormSteps, FormStepDetail } from "./bk-form-steps.js";

async function mount(extra = "") {
  const host = document.createElement("div");
  host.innerHTML = `<bk-form-steps ${extra}>
    <bk-steps slot="progress" label="Progress"><bk-steps-item heading="Size"></bk-steps-item><bk-steps-item heading="Platform"></bk-steps-item><bk-steps-item heading="Contact"></bk-steps-item></bk-steps>
    <form>
      <bk-fieldset data-step legend="Team size"><bk-radio-group name="size" label="Size" required>
        <bk-radio value="small">Just me</bk-radio><bk-radio value="large">More than 10</bk-radio></bk-radio-group></bk-fieldset>
      <bk-fieldset data-step data-when="size=large" legend="Platform"><bk-input-text name="platform" label="Platform" required></bk-input-text></bk-fieldset>
      <bk-fieldset data-step legend="Contact"><bk-input-text name="email" label="Email" required></bk-input-text></bk-fieldset>
    </form></bk-form-steps>`;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
  const el = host.querySelector("bk-form-steps")! as BkFormSteps;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  return el;
}
const button = (el: BkFormSteps, part: string) => el.shadowRoot!.querySelector<HTMLElement>(`bk-button[part=${part}]`)!;
const text = (el: BkFormSteps) => el.shadowRoot!.querySelector("[part=progress]")!.textContent;
const pick = async (el: BkFormSteps, value: string) => {
  el.querySelector<HTMLElement>(`bk-radio[value=${value}]`)!.click();
  await new Promise((r) => setTimeout(r, 0));
};
afterEach(() => (document.body.innerHTML = ""));

describe("bk-form-steps", () => {
  it("shows one step and says where the user is", async () => {
    const el = await mount();
    expect(el.steps.map((s) => s.hidden)).toEqual([false, true, true]);
    expect(text(el)).toBe("Step 1 of 2");
    expect(button(el, "next").textContent!.trim()).toBe("Next");
    expect(el.shadowRoot!.querySelector("[part=back]")).toBeNull();
    const items = [...el.querySelectorAll("bk-steps-item")].map((i) => i.getAttribute("state"));
    expect(items).toEqual(["current", "pending", "pending"]);
  });

  it("Next validates the step; a conditional step is skipped or shown by the answer", async () => {
    const el = await mount();
    button(el, "next").click();
    await el.updateComplete;
    expect(el.current).toBe(0);
    await pick(el, "small");
    expect(el.steps[1]!.hasAttribute("disabled")).toBe(true);
    const events: FormStepDetail[] = [];
    el.addEventListener("step", (e) => events.push((e as CustomEvent<FormStepDetail>).detail));
    button(el, "next").click();
    await el.updateComplete;
    expect(el.current).toBe(2);
    expect(events).toEqual([{ from: 0, to: 2, direction: "next" }]);
    expect(text(el)).toBe("Step 2 of 2");
    expect(button(el, "next").textContent!.trim()).toBe("Submit");
    expect(el.querySelectorAll("bk-steps-item")[1]!.hasAttribute("hidden")).toBe(true);
    expect(el.querySelectorAll("bk-steps-item")[0]!.getAttribute("state")).toBe("done");
    button(el, "back").click();
    await el.updateComplete;
    expect(el.current).toBe(0);
    await pick(el, "large");
    expect(el.steps[1]!.hasAttribute("disabled")).toBe(false);
    button(el, "next").click();
    await el.updateComplete;
    expect(el.current).toBe(1);
  });

  it("a cancelable step event keeps the step", async () => {
    const el = await mount();
    await pick(el, "small");
    el.addEventListener("step", (e) => e.preventDefault());
    button(el, "next").click();
    await el.updateComplete;
    expect(el.current).toBe(0);
  });

  it("submits all values once, natively, from the last step", async () => {
    const el = await mount();
    const form = el.querySelector("form")!;
    const submits: FormData[] = [];
    form.addEventListener("submit", (e) => { e.preventDefault(); submits.push(new FormData(form)); });
    await pick(el, "small");
    button(el, "next").click();
    await el.updateComplete;
    el.querySelector("bk-input-text[name=email]")!.shadowRoot!.querySelector("input")!.focus();
    await userEvent.keyboard("a@example.com");
    button(el, "next").click();
    await new Promise((r) => setTimeout(r, 20));
    expect(submits).toHaveLength(1);
    expect(Object.fromEntries(submits[0]!)).toEqual({ size: "small", email: "a@example.com" });
  });

  it("Enter on an earlier step moves on instead of submitting", async () => {
    const el = await mount();
    const form = el.querySelector("form")!;
    let submitted = 0;
    form.addEventListener("submit", (e) => { e.preventDefault(); submitted++; });
    await pick(el, "small");
    form.requestSubmit();
    await el.updateComplete;
    expect([submitted, el.current]).toEqual([0, 2]);
  });

  it("shortcuts: a number key picks a choice, not in a text field", async () => {
    const el = await mount("shortcuts");
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "2", bubbles: true, composed: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    expect(el.querySelector<HTMLElement & { checked: boolean }>("bk-radio[value=large]")!.hasAttribute("checked") || el.querySelector<HTMLElement & { checked: boolean }>("bk-radio[value=large]")!.checked).toBeTruthy();
    expect(el.steps[1]!.hasAttribute("disabled")).toBe(false);
  });

  it("persist-key keeps the step", async () => {
    const el = await mount(`persist-key="steps-test"`);
    await pick(el, "small");
    button(el, "next").click();
    await el.updateComplete;
    expect(el.current).toBe(2);
    document.body.innerHTML = "";
    const again = await mount(`persist-key="steps-test"`);
    expect(again.current).toBe(2);
  });
});
