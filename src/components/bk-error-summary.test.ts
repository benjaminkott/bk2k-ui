import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-checkbox-group.js";
import "./bk-error-summary.js";
import "./bk-input-text.js";
import type { BkErrorSummary } from "./bk-error-summary.js";
import type { BkInputText } from "./bk-input-text.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function flush(el: Element) {
  await settle();
  await settle();
  await Promise.all([el, ...el.querySelectorAll("*")].map((x) => (x as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
}
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await flush(host);
  return host;
}
const links = (s: BkErrorSummary) => [...s.shadowRoot!.querySelectorAll("a")];

const markup = `<form id="f">
  <bk-error-summary></bk-error-summary>
  <bk-input-text id="name" name="name" label="Full name" required></bk-input-text>
  <label for="mail">Email</label><input id="mail" name="mail" type="email" required>
  <bk-checkbox-group name="t" label="Topics" required><bk-checkbox value="a">A</bk-checkbox></bk-checkbox-group>
  <button>Send</button>
</form>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-error-summary", () => {
  it("is hidden until a submit fails", async () => {
    const host = await mount(markup);
    const s = host.querySelector("bk-error-summary")!;
    expect(getComputedStyle(s).display).toBe("none");
    expect(s.entries).toEqual([]);
  });

  it("writes no attributes on its host when it connects (server rendering)", async () => {
    const host = await mount(markup);
    expect(host.querySelector("bk-error-summary")!.getAttributeNames()).toEqual([]);
  });

  it("lists every invalid field after a failed submit and takes focus", async () => {
    const host = await mount(markup);
    const form = host.querySelector("form")!;
    const s = host.querySelector("bk-error-summary")!;
    form.requestSubmit();
    await flush(host);
    expect(getComputedStyle(s).display).toBe("block");
    expect(s.entries.map((e) => e.label)).toEqual(["Full name", "Email", "Topics"]);
    expect(links(s)[0].textContent).toMatch(/^Full name: /);
    expect(links(s)[0].getAttribute("href")).toBe("#name");
    expect(document.activeElement).toBe(s);
    expect((s as unknown as { internals: ElementInternals }).internals.ariaLabel).toBe("There is a problem");
    s.blur();
    expect(s.hasAttribute("tabindex")).toBe(false);
    expect(s.shadowRoot!.querySelector("bk-alert")!.getAttribute("tone")).toBe("danger");
  });

  it("shows the focus ring after Enter in a field, not after a click on the submit button", async () => {
    const host = await mount(markup);
    const s = host.querySelector("bk-error-summary")!;
    const ring = () => getComputedStyle(s.shadowRoot!.querySelector("bk-alert")!.shadowRoot!.querySelector("[part~='base']")!).outlineStyle;
    await userEvent.click(host.querySelector("button")!);
    await flush(host);
    expect(document.activeElement).toBe(s);
    expect(ring()).toBe("none");
    await userEvent.click(host.querySelector<HTMLInputElement>("#mail")!);
    await userEvent.keyboard("{Enter}");
    await flush(host);
    expect(document.activeElement).toBe(s);
    expect(ring()).not.toBe("none");
  });

  it("a link focuses its field", async () => {
    const host = await mount(markup);
    const s = host.querySelector("bk-error-summary")!;
    host.querySelector("form")!.requestSubmit();
    await flush(host);
    links(s)[1].click();
    expect(document.activeElement).toBe(host.querySelector("#mail"));
    links(s)[0].click();
    expect(document.activeElement).toBe(host.querySelector("#name"));
  });

  it("updates while the user corrects the fields and hides when all are valid", async () => {
    const host = await mount(markup);
    const s = host.querySelector("bk-error-summary")!;
    const form = host.querySelector("form")!;
    form.requestSubmit();
    await flush(host);
    const name = host.querySelector<BkInputText>("bk-input-text")!;
    name.value = "Ada";
    name.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await flush(host);
    expect(s.entries.map((e) => e.label)).toEqual(["Email", "Topics"]);
    const mail = host.querySelector<HTMLInputElement>("#mail")!;
    mail.value = "ada@example.org";
    mail.dispatchEvent(new Event("input", { bubbles: true }));
    host.querySelector("bk-checkbox-group")!.value = ["a"];
    host.querySelector("bk-checkbox-group")!.dispatchEvent(new Event("change", { bubbles: true }));
    await flush(host);
    expect(s.entries).toEqual([]);
    expect(getComputedStyle(s).display).toBe("none");
  });

  it("reset clears it; report() lists custom errors; `for` finds a form elsewhere", async () => {
    const host = await mount(`<bk-error-summary for="other"></bk-error-summary>
      <form id="other"><bk-input-text name="x" label="Code" value="1"></bk-input-text></form>`);
    const s = host.querySelector("bk-error-summary")!;
    expect(s.form).toBe(host.querySelector("form"));
    const x = host.querySelector<BkInputText>("bk-input-text")!;
    x.setCustomValidity("This code is taken.");
    expect(s.report()).toBe(1);
    await flush(host);
    expect(links(s)[0].textContent).toBe("Code: This code is taken.");
    host.querySelector("form")!.reset();
    await flush(host);
    expect(s.entries).toEqual([]);
  });

  it("ignores a field that reports itself, but opens on a submit button click and on Enter", async () => {
    const host = await mount(markup);
    const s = host.querySelector("bk-error-summary")!;
    const mail = host.querySelector<HTMLInputElement>("#mail")!;
    const name = host.querySelector<BkInputText>("bk-input-text")!;
    const other = document.createElement("button");
    document.body.append(other);
    other.focus();
    mail.reportValidity();
    other.focus();
    name.reportValidity();
    await flush(host);
    expect(s.entries).toEqual([]);
    expect(getComputedStyle(s).display).toBe("none");
    expect(document.activeElement).not.toBe(s);

    host.querySelector<HTMLButtonElement>("form > button")!.click();
    await flush(host);
    expect(s.entries.length).toBe(3);
    expect(document.activeElement).toBe(s);

    host.querySelector("form")!.reset();
    await flush(host);
    expect(s.entries).toEqual([]);
    // Enter in a field: implicit submission (the unwrapped method stands in for the browser's own submit).
    mail.focus();
    mail.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    HTMLFormElement.prototype.requestSubmit.call(host.querySelector("form")!);
    await flush(host);
    expect(document.activeElement).toBe(s);
  });

  it("stays closed on form.checkValidity() (it only answers), opens on reportValidity() and a bk-button submit", async () => {
    await import("./bk-button.js");
    const host = await mount(`<form><bk-error-summary></bk-error-summary><input name="a" required aria-label="A">
      <bk-button type="submit">Send</bk-button></form>`);
    const s = host.querySelector("bk-error-summary")!;
    const form = host.querySelector("form")!;
    expect(form.checkValidity()).toBe(false);
    await flush(host);
    expect(s.entries).toEqual([]);
    expect(form.reportValidity()).toBe(false);
    await flush(host);
    expect(s.entries.length).toBe(1);
    form.reset();
    await flush(host);
    expect(s.entries).toEqual([]);
    host.querySelector("bk-button")!.shadowRoot!.querySelector("button")!.click();
    await flush(host);
    expect(s.entries.length).toBe(1);
  });

  it("speaks German", async () => {
    const host = await mount(`<form lang="de"><bk-error-summary></bk-error-summary><input name="a" required aria-label="Ort"></form>`);
    const s = host.querySelector("bk-error-summary")!;
    host.querySelector("form")!.requestSubmit();
    await flush(host);
    expect(s.shadowRoot!.querySelector("bk-alert")!.getAttribute("heading")).toBe("Es gibt ein Problem");
    expect(s.entries[0].label).toBe("Ort");
  });
});
