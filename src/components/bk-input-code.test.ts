import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-input-code.js";
import type { BkInputCode } from "./bk-input-code.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-input-code") as BkInputCode;
}
const boxes = (el: BkInputCode) => [...el.shadowRoot!.querySelectorAll<HTMLInputElement>("input")];
const focused = (el: BkInputCode) => boxes(el).indexOf(el.shadowRoot!.activeElement as HTMLInputElement);

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-input-code", () => {
  it("renders one named box for each character with one-time-code autofill", async () => {
    const el = await mount(`<bk-input-code label="Code" length="4"></bk-input-code>`);
    const b = boxes(el);
    expect(b).toHaveLength(4);
    expect(b[1].getAttribute("aria-label")).toBe("Character 2 of 4");
    expect(b[0].getAttribute("autocomplete")).toBe("one-time-code");
    expect(b[0].getAttribute("inputmode")).toBe("numeric");
    expect(el.shadowRoot!.querySelector(".group")!.getAttribute("role")).toBe("group");
  });

  it("moves on while typing, filters digits, and fires change when complete", async () => {
    const el = await mount(`<bk-input-code length="3"></bk-input-code>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.focus();
    await userEvent.keyboard("1a2");
    await el.updateComplete;
    expect(el.value).toBe("12");
    expect(focused(el)).toBe(2);
    expect(changes).toBe(0);
    await userEvent.keyboard("3");
    await el.updateComplete;
    expect(el.value).toBe("123");
    expect(changes).toBe(1);
  });

  it("goes back with Backspace", async () => {
    const el = await mount(`<bk-input-code length="4" value="12"></bk-input-code>`);
    boxes(el)[2].focus();
    await userEvent.keyboard("{Backspace}");
    await el.updateComplete;
    expect(el.value).toBe("1");
    await new Promise((r) => setTimeout(r, 0));
    expect(focused(el)).toBe(1);
  });

  it("spreads a paste over the boxes", async () => {
    const el = await mount(`<bk-input-code length="6"></bk-input-code>`);
    boxes(el)[2].focus();
    const data = new DataTransfer();
    data.setData("text", "12 34-56");
    boxes(el)[2].dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    await el.updateComplete;
    expect(el.value).toBe("123456");
    expect(boxes(el).map((b) => b.value).join("")).toBe("123456");
  });

  it("is invalid while incomplete, and resets with the form", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-input-code name="otp" length="4" value="12" required></bk-input-code></form>`;
    document.body.append(host);
    await settled(host);
    const el = host.querySelector("bk-input-code") as BkInputCode;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.tooShort).toBe(true);
    el.value = "1234";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    expect(new FormData(host.querySelector("form")!).get("otp")).toBe("1234");
    host.querySelector("form")!.reset();
    await el.updateComplete;
    expect(el.value).toBe("12");
  });
});

describe("bk-input-code translation", () => {
  it("the boxes are not translated by a page translator", async () => {
    const el = await mount(`<bk-input-code length="4" label="Code"></bk-input-code>`);
    expect(el.shadowRoot!.querySelector(".group")!.getAttribute("translate")).toBe("no");
  });

  it("shows the error text and marks the boxes with error", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-code label="Code" error="The code is not valid."></bk-input-code>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-code")!;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part='error']")!.textContent).toContain("The code is not valid.");
    const box = el.shadowRoot!.querySelector("input")!;
    expect(box.classList.contains("has-error")).toBe(true);
    expect(box.getAttribute("aria-invalid")).toBe("true");
    host.remove();
  });
});
