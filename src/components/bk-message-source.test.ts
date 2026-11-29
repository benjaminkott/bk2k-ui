import { afterEach, describe, expect, it } from "vitest";
import "./bk-message-source.js";
import "./bk-message-citation.js";
import type { BkMessageSource } from "./bk-message-source.js";
import type { BkMessageCitation } from "./bk-message-citation.js";
import type { BkTooltip } from "./bk-tooltip.js";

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

describe("bk-message-source", () => {
  it("is a real link with target and rel, named by number and heading; the host comes from href", async () => {
    const el = await mount<BkMessageSource>(`<bk-message-source index="1" href="https://www.example.com/notes" heading="Release notes 2.4" target="_blank" rel="noopener"></bk-message-source>`);
    const a = el.shadowRoot!.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("https://www.example.com/notes");
    expect(a.target).toBe("_blank");
    expect(a.rel).toBe("noopener");
    expect(el.shadowRoot!.querySelector("[part=host]")!.textContent).toBe("example.com");
    expect(a.querySelector(".sr-only")!.textContent).toBe("Source 1: Release notes 2.4");
  });

  it("is a list item in a list", async () => {
    const list = await mount<HTMLElement>(`<div role="list"><bk-message-source variant="row" href="https://example.com" heading="Guide">Excerpt</bk-message-source></div>`);
    const el = list.querySelector<BkMessageSource>("bk-message-source")!;
    expect((el as unknown as { internals: ElementInternals }).internals.role).toBe("listitem");
    expect(el.shadowRoot!.querySelector("[part=excerpt]")!.hasAttribute("hidden")).toBe(false);
  });
});

describe("bk-message-citation", () => {
  it("is a link named Source n, with a preview that opens on focus and closes with Esc", async () => {
    const el = await mount<BkMessageCitation>(`<bk-message-citation index="2" href="https://example.com/r" heading="Release notes"></bk-message-citation>`);
    const a = el.shadowRoot!.querySelector("a")!;
    expect(a.getAttribute("aria-label")).toBe("Source 2: Release notes");
    expect(a.textContent).toBe("2");
    const tip = el.shadowRoot!.querySelector<BkTooltip>("bk-tooltip")!;
    expect(tip.content).toBe("Release notes · example.com");
    a.focus();
    a.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
    await tip.updateComplete;
    expect(tip.open).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await tip.updateComplete;
    expect(tip.open).toBe(false);
  });
});
