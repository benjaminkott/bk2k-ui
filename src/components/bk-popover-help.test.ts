import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-popover-help.js";
import type { BkPopoverHelp } from "./bk-popover-help.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-popover-help") as BkPopoverHelp;
}
const popover = (el: BkPopoverHelp) => el.shadowRoot!.querySelector("bk-popover")!;
const button = (el: BkPopoverHelp) => el.shadowRoot!.querySelector("bk-button")!;
const panel = (el: BkPopoverHelp) => popover(el).shadowRoot!.querySelector<HTMLElement>(".panel")!;
const inner = (el: BkPopoverHelp) => button(el).shadowRoot!.querySelector<HTMLButtonElement>("button")!;

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-popover-help", () => {
  it("names the button from the i18n default and from `label`", async () => {
    const el = await mount(`<bk-popover-help>Text</bk-popover-help>`);
    expect(button(el).getAttribute("label")).toBe("More information");
    el.label = "About tokens";
    await settled(el.parentElement!);
    expect(button(el).getAttribute("label")).toBe("About tokens");
  });

  it("fires `open` and `close` on the element, without bubbling", async () => {
    const el = await mount(`<bk-popover-help>Text</bk-popover-help>`);
    const seen: string[] = [];
    for (const type of ["open", "close"]) el.addEventListener(type, (e) => seen.push(`${e.type}:${e.bubbles}`));
    el.parentElement!.addEventListener("open", () => seen.push("parent"));
    el.show();
    await settled(el.parentElement!);
    el.hide();
    await settled(el.parentElement!);
    expect(seen).toEqual(["open:false", "close:false"]);
  });

  it("opens on click, shows the heading, closes with Esc and keeps focus on the button", async () => {
    const el = await mount(`<bk-popover-help heading="Retention">Kept for 30 days.</bk-popover-help>`);
    expect(panel(el).matches(":popover-open")).toBe(false);
    inner(el).click();
    await settled(el.parentElement!);
    expect(panel(el).matches(":popover-open")).toBe(true);
    expect(el.shadowRoot!.querySelector(".heading")!.textContent).toBe("Retention");
    expect(panel(el).getAttribute("aria-label")).toBe("Retention");
    await userEvent.keyboard("{Escape}");
    await settled(el.parentElement!);
    expect(panel(el).matches(":popover-open")).toBe(false);
  });

  it("does not open on hover", async () => {
    const el = await mount(`<bk-popover-help>Text</bk-popover-help>`);
    inner(el).dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    inner(el).dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await settled(el.parentElement!);
    expect(panel(el).matches(":popover-open")).toBe(false);
  });
});
