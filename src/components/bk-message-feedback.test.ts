import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-message-feedback.js";
import "./bk-message-branches.js";
import "./bk-message.js";
import type { BkMessageFeedback } from "./bk-message-feedback.js";
import type { BkMessageBranches } from "./bk-message-branches.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-message-feedback", () => {
  it("a rating stays in view in the actions of a message, without an attribute on the host", async () => {
    const msg = await mount<HTMLElement>(`<bk-message from="assistant">Answer
      <bk-message-feedback slot="actions" value="up"></bk-message-feedback><bk-message-feedback slot="actions"></bk-message-feedback></bk-message>`);
    const [rated, open] = [...msg.querySelectorAll<BkMessageFeedback>("bk-message-feedback")];
    await rated.updateComplete;
    expect(rated.getAttributeNames()).toEqual(["slot", "value"]);
    expect(getComputedStyle(rated).opacity).toBe("1");
    if (matchMedia("(hover: hover)").matches) expect(getComputedStyle(open).opacity).toBe("0");
  });

  it("toggles and fires change; arrow keys move and choose; a second click takes it back", async () => {
    const el = await mount<BkMessageFeedback>(`<bk-message-feedback></bk-message-feedback>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const [good, bad] = [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("[role=radio]")];
    expect(el.shadowRoot!.querySelector("[role=radiogroup]")!.getAttribute("aria-label")).toBe("Rate this answer");
    expect(good.getAttribute("aria-label")).toBe("Good answer");
    expect(good.tabIndex).toBe(0);
    expect(bad.tabIndex).toBe(-1);
    good.click();
    await el.updateComplete;
    expect(el.value).toBe("up");
    expect(good.getAttribute("aria-checked")).toBe("true");
    expect((el as unknown as { internals: ElementInternals }).internals.states.has("rated")).toBe(true);
    expect(el.hasAttribute("data-reveal")).toBe(false);
    good.focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.value).toBe("down");
    expect(el.shadowRoot!.activeElement).toBe(bad);
    bad.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(changes).toBe(3);
  });
});

describe("bk-message-branches", () => {
  it("steps, clamps at the ends and shows the position as a status", async () => {
    const el = await mount<BkMessageBranches>(`<bk-message-branches index="2" count="3"></bk-message-branches>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const position = () => el.shadowRoot!.querySelector("[part=position]")!;
    expect(position().getAttribute("role")).toBe("status");
    expect(position().textContent).toBe("2 of 3");
    el.step(1);
    await el.updateComplete;
    expect(el.index).toBe(3);
    expect(position().textContent).toBe("3 of 3");
    el.step(1);
    expect(el.index).toBe(3);
    expect(el.shadowRoot!.querySelector("[part=next]")!.hasAttribute("disabled-reason")).toBe(true);
    el.step(-5);
    await el.updateComplete;
    expect(el.index).toBe(1);
    expect(changes).toBe(2);
  });

  it("hides itself with one version", async () => {
    const el = await mount<BkMessageBranches>(`<bk-message-branches count="1"></bk-message-branches>`);
    // A state hides it, not the attribute `hidden`: the host keeps only the attributes of the app.
    expect([el.matches(":state(single)"), el.hasAttribute("hidden"), getComputedStyle(el).display]).toEqual([true, false, "none"]);
    el.count = 2;
    await el.updateComplete;
    expect(getComputedStyle(el).display).toBe("inline-flex");
  });
});
