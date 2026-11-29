import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-input-search.js";
import type { BkInputSearch, SearchDetail } from "./bk-input-search.js";

const qualifiers = [
  { key: "status", label: "Status", values: ["open", "closed"] },
  { key: "owner", label: "Owner" },
  { key: "invoice", label: "Invoice number" },
];
async function mount(attrs = "") {
  const host = document.createElement("div");
  host.innerHTML = `<form><bk-input-search label="Search" name="q" ${attrs}></bk-input-search></form>`;
  document.body.append(host);
  const el = host.querySelector("bk-input-search")! as BkInputSearch;
  el.qualifiers = qualifiers;
  await el.updateComplete;
  return el;
}
const input = (el: Element) => el.shadowRoot!.querySelector("input")!;
const tokens = (el: Element) => [...el.shadowRoot!.querySelectorAll("bk-chip")].map((c) => c.textContent!.trim());
afterEach(() => (document.body.innerHTML = ""));

describe("bk-input-search", () => {
  it("turns key:value into a token and keeps the rest as text; the value is the query", async () => {
    const el = await mount();
    input(el).focus();
    await userEvent.type(input(el), "status:open invoice ");
    await el.updateComplete;
    expect(tokens(el)).toEqual(["status:open"]);
    expect(input(el).value).toBe("invoice ");
    expect(el.value).toBe("status:open invoice");
    expect(new FormData(el.closest("form")!).get("q")).toBe("status:open invoice");
  });

  it("quotes a value with spaces, keeps unknown qualifiers as text and understands a minus", async () => {
    const el = await mount();
    el.value = 'owner:"Alex Rivera" -status:closed team:red';
    await el.updateComplete;
    expect(tokens(el)).toEqual(['owner:"Alex Rivera"', "-status:closed"]);
    expect(input(el).value).toBe("team:red");
    expect(el.value).toBe('owner:"Alex Rivera" -status:closed team:red');
  });

  it("Enter fires a cancelable search with the clauses and the text", async () => {
    const el = await mount();
    let detail: SearchDetail | undefined;
    el.addEventListener("search", (e) => {
      e.preventDefault();
      detail = (e as CustomEvent<SearchDetail>).detail;
    });
    input(el).focus();
    await userEvent.type(input(el), "owner:alex hello{Enter}");
    await el.updateComplete;
    expect(detail).toEqual({ query: "owner:alex hello", clauses: [{ key: "owner", value: "alex", negated: false }], text: "hello" });
  });

  it("Backspace in an empty field turns the last token back into text", async () => {
    const el = await mount();
    el.value = "status:open owner:alex";
    await el.updateComplete;
    input(el).focus();
    await userEvent.keyboard("{Backspace}");
    await el.updateComplete;
    expect(tokens(el)).toEqual(["status:open"]);
    expect(input(el).value).toBe("owner:alex");
  });

  it("suggests the qualifiers, then the values, and a pick makes the token", async () => {
    const el = await mount();
    input(el).focus();
    await userEvent.type(input(el), "sta");
    await el.updateComplete;
    expect(input(el).getAttribute("aria-expanded")).toBe("true");
    const rows = () => [...el.shadowRoot!.querySelectorAll("[role=option]")].map((o) => o.textContent!.replace(/\s+/g, " ").trim());
    expect(rows()[0]).toContain("status:");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await el.updateComplete;
    expect(input(el).value).toBe("status:");
    expect(rows()).toEqual(expect.arrayContaining(["open", "closed"]));
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await el.updateComplete;
    expect(tokens(el)).toEqual(["status:closed"]);
  });

  it("a token has a remove button, and the field announces the number of filters", async () => {
    const el = await mount();
    el.value = "status:open owner:alex";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toBe("2 filters");
    el.shadowRoot!.querySelector("bk-chip")!.dispatchEvent(new CustomEvent("remove", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(tokens(el)).toEqual(["owner:alex"]);
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toBe("1 filter");
  });

  it("asks `suggest` for values of a qualifier", async () => {
    const el = await mount();
    el.suggest = async (key, q) => (key === "owner" ? ["Alex Rivera", "Sam Lee"].filter((n) => n.toLowerCase().includes(q.toLowerCase())) : []);
    input(el).focus();
    await userEvent.type(input(el), "owner:al");
    await new Promise((r) => setTimeout(r, 300));
    await el.updateComplete;
    const rows = [...el.shadowRoot!.querySelectorAll("[role=option]")].map((o) => o.textContent!.trim());
    expect(rows).toEqual(["Alex Rivera"]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await el.updateComplete;
    expect(tokens(el)).toEqual(['owner:"Alex Rivera"']);
  });

  it("keeps the lead icon on the middle of the first line when the tokens wrap", async () => {
    const el = await mount(`style="width: 240px" value="status:open owner:alex-rivera owner:sam-whitaker status:closed"`);
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const box = el.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    const first = el.shadowRoot!.querySelector("bk-chip")!.getBoundingClientRect();
    const icon = el.shadowRoot!.querySelector("bk-icon.lead")!.getBoundingClientRect();
    expect(box.height).toBeGreaterThan(first.height * 2);
    expect(Math.abs(icon.top + icon.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1.5);
  });
});
