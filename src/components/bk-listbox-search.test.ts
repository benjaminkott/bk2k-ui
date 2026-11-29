import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-listbox-search.js";
import type { BkListboxSearch } from "./bk-listbox-search.js";

const settle = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function mount(): Promise<BkListboxSearch> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-listbox-search label="Labels"><option value="bug">Bug</option><option value="design">Design</option><option value="docs">Docs</option><option value="zurich">Zürich</option></bk-listbox-search>`;
  document.body.append(host);
  const el = host.querySelector<BkListboxSearch>("bk-listbox-search")!;
  await settle(50);
  await el.updateComplete;
  return el;
}
const list = (el: BkListboxSearch) => el.shadowRoot!.querySelector("bk-listbox")!;
const options = (el: BkListboxSearch) => [...list(el).shadowRoot!.querySelectorAll("[role=option]")].map((o) => o.textContent!.trim());
const field = (el: BkListboxSearch) => el.shadowRoot!.querySelector("bk-input-text")!;
const type = async (el: BkListboxSearch, text: string) => {
  const input = field(el);
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  await settle(50);
  await el.updateComplete;
  await (list(el) as unknown as { updateComplete: Promise<unknown> }).updateComplete;
};

afterEach(() => (document.body.innerHTML = ""));

describe("bk-listbox-search", () => {
  it("typing filters the options by the locale rules and updates the list", async () => {
    const el = await mount();
    expect(options(el).length).toBe(4);
    await type(el, "zurich");
    expect(options(el)).toEqual(["Zürich"]);
    await type(el, "");
    expect(options(el).length).toBe(4);
  });

  it("keeps chosen values that the search hides, and counts them", async () => {
    const el = await mount();
    el.values = ["bug"];
    await el.updateComplete;
    await type(el, "doc");
    expect(el.values).toEqual(["bug"]);
    const opt = list(el).shadowRoot!.querySelector<HTMLElement>("[role=option]")!;
    opt.click();
    await settle(50);
    await el.updateComplete;
    expect(el.values).toEqual(["bug", "docs"]);
    expect(el.shadowRoot!.querySelector("[part=count]")!.textContent).toContain("2");
  });

  it("moves from the field into the list with ArrowDown and back with ArrowUp on the first option", async () => {
    const el = await mount();
    el.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(el.shadowRoot!.activeElement).toBe(list(el));
    await userEvent.keyboard("{ArrowUp}");
    expect(el.shadowRoot!.activeElement).toBe(field(el));
  });

  it("Reset clears the values and fires change; Apply fires change", async () => {
    const el = await mount();
    el.values = ["bug", "docs"];
    await el.updateComplete;
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const [reset, apply] = el.shadowRoot!.querySelectorAll<HTMLElement>("bk-button");
    reset.click();
    await el.updateComplete;
    expect(el.values).toEqual([]);
    expect(changes).toBe(1);
    apply.click();
    expect(changes).toBe(2);
  });
});

describe("bk-listbox-search as a form field", () => {
  async function form(attrs = "") {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-listbox-search label="Labels" name="label" ${attrs}><option value="bug">Bug</option><option value="docs">Docs</option></bk-listbox-search></form>`;
    document.body.append(host);
    const el = host.querySelector<BkListboxSearch>("bk-listbox-search")!;
    await settle(50);
    await el.updateComplete;
    return { form: host.querySelector("form")!, el };
  }

  it("submits every chosen value under its name and resets with the form", async () => {
    const { form: f, el } = await form();
    el.values = ["bug", "docs"];
    await el.updateComplete;
    expect(new FormData(f).getAll("label")).toEqual(["bug", "docs"]);
    f.reset();
    await el.updateComplete;
    expect(el.values).toEqual([]);
    expect(new FormData(f).getAll("label")).toEqual([]);
  });

  it("required needs one value; disabled turns the parts off", async () => {
    const { el } = await form("required");
    expect(el.checkValidity()).toBe(false);
    el.values = ["docs"];
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    el.disabled = true;
    await el.updateComplete;
    expect(list(el).hasAttribute("disabled")).toBe(true);
    expect(field(el).hasAttribute("disabled")).toBe(true);
  });
});
