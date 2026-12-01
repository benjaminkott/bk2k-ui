import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-input-rating.js";
import type { BkInputRating } from "./bk-input-rating.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-input-rating") as BkInputRating;
}
const zones = (el: BkInputRating) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".zone")];

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-input-rating", () => {
  it("is a radio group with one named radio for each star", async () => {
    const el = await mount(`<bk-input-rating label="Rating" value="3"></bk-input-rating>`);
    const group = el.shadowRoot!.querySelector(".stars")!;
    expect(group.getAttribute("role")).toBe("radiogroup");
    expect(group.getAttribute("aria-labelledby")).toBe("label");
    expect(zones(el).map((z) => z.getAttribute("aria-label"))).toEqual(["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]);
    expect(zones(el).map((z) => z.getAttribute("aria-checked"))).toEqual(["false", "false", "true", "false", "false"]);
    expect(zones(el).filter((z) => z.tabIndex === 0)).toHaveLength(1);
  });

  it("sets the value by click, fires input and change, and clears on the same click", async () => {
    const el = await mount(`<bk-input-rating></bk-input-rating>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    zones(el)[3].click();
    await el.updateComplete;
    expect(el.value).toBe(4);
    expect(events).toEqual(["input", "change"]);
    zones(el)[3].click();
    await el.updateComplete;
    expect(el.value).toBe(0);
  });

  it("moves with the arrow keys and clears with Backspace", async () => {
    const el = await mount(`<bk-input-rating value="2"></bk-input-rating>`);
    zones(el).find((z) => z.tabIndex === 0)!.focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.value).toBe(3);
    await userEvent.keyboard("{End}");
    await el.updateComplete;
    expect(el.value).toBe(5);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await el.updateComplete;
    expect(el.value).toBe(3);
    await userEvent.keyboard("{Backspace}");
    await el.updateComplete;
    expect(el.value).toBe(0);
  });

  it("previews the value under the pointer and clears it on leave", async () => {
    const el = await mount(`<bk-input-rating value="1"></bk-input-rating>`);
    zones(el)[3].dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
    await el.updateComplete;
    const filled = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".star")].map((s) => s.style.getPropertyValue("--_bk-input-rating-fill").trim());
    expect(filled()).toEqual(["1", "1", "1", "1", "0"]);
    expect(el.value).toBe(1);
    el.shadowRoot!.querySelector(".stars")!.dispatchEvent(new PointerEvent("pointerleave"));
    await el.updateComplete;
    expect(filled()).toEqual(["1", "0", "0", "0", "0"]);
  });

  it("allows half steps", async () => {
    const el = await mount(`<bk-input-rating step="0.5" value="2.3"></bk-input-rating>`);
    expect(el.value).toBe(2.5);
    expect(zones(el)).toHaveLength(10);
    zones(el)[6].click();
    await el.updateComplete;
    expect(el.value).toBe(3.5);
  });

  it("shows a readonly value as an image", async () => {
    const el = await mount(`<bk-input-rating label="Average" value="3.5" step="0.5" readonly></bk-input-rating>`);
    const group = el.shadowRoot!.querySelector(".stars")!;
    expect(group.getAttribute("role")).toBe("img");
    expect(group.getAttribute("aria-label")).toBe("Average: 3.5 of 5");
    expect(zones(el)).toHaveLength(0);
  });

  it("takes part in the form: value, required, reset", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-input-rating name="stars" value="2" required></bk-input-rating></form>`;
    document.body.append(host);
    await settled(host);
    const form = host.querySelector("form")!;
    const el = host.querySelector("bk-input-rating") as BkInputRating;
    expect(new FormData(form).get("stars")).toBe("2");
    zones(el)[4].click();
    await el.updateComplete;
    expect(new FormData(form).get("stars")).toBe("5");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe(2);
    el.value = 0;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
  });
});
