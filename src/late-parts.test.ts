import { afterEach, describe, expect, it } from "vitest";
import "./components/bk-avatar.js";
import "./components/bk-avatar-group.js";
import "./components/bk-card.js";
import "./components/bk-combobox.js";
import "./components/bk-icon.js";
import "./components/bk-overflow.js";

// This file imports no optional part. An element loads the part itself, only when a feature needs it.
type Element = HTMLElement & { updateComplete: Promise<boolean> };
async function mount(markup: string, tag: string): Promise<Element> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<Element>(tag)!;
  await el.updateComplete;
  return el;
}
const defined = (...tags: string[]) => tags.map((tag) => !!customElements.get(tag));

afterEach(() => { document.body.innerHTML = ""; });

describe("optional parts load when a feature needs them", () => {
  it("bk-card: the checkbox comes with `selectable`, in the first render", async () => {
    await mount(`<bk-card>A</bk-card>`, "bk-card");
    expect(defined("bk-checkbox")).toEqual([false]);
    const el = await mount(`<bk-card selectable>A</bk-card>`, "bk-card");
    expect(defined("bk-checkbox")).toEqual([true]);
    expect(el.shadowRoot!.querySelector("bk-checkbox")!.shadowRoot).not.toBeNull();
  });

  it("bk-combobox: the chip comes with `multiple`", async () => {
    await mount(`<bk-combobox label="A"></bk-combobox>`, "bk-combobox");
    expect(defined("bk-chip")).toEqual([false]);
    await mount(`<bk-combobox label="A" multiple></bk-combobox>`, "bk-combobox");
    expect(defined("bk-chip")).toEqual([true]);
  });

  it("bk-avatar-group: the list comes with the first hidden avatar", async () => {
    const avatars = `<bk-avatar name="Alex Rivera"></bk-avatar>`.repeat(3);
    await mount(`<bk-avatar-group max="3">${avatars}</bk-avatar-group>`, "bk-avatar-group");
    expect(defined("bk-popover", "bk-item-group", "bk-item")).toEqual([false, false, false]);
    await mount(`<bk-avatar-group max="2">${avatars}</bk-avatar-group>`, "bk-avatar-group");
    expect(defined("bk-popover", "bk-item-group", "bk-item")).toEqual([true, true, true]);
  });

  it("bk-overflow: the menu comes with the first entry that has no room", async () => {
    const buttons = `<button style="inline-size: 100px">A</button>`.repeat(4);
    await mount(`<div style="inline-size: 900px"><bk-overflow>${buttons}</bk-overflow></div>`, "bk-overflow");
    expect(defined("bk-menu", "bk-menu-item")).toEqual([false, false]);
    const el = await mount(`<div style="inline-size: 250px"><bk-overflow>${buttons}</bk-overflow></div>`, "bk-overflow");
    await expect.poll(() => defined("bk-menu", "bk-menu-item")).toEqual([true, true]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll("bk-menu-item").length).toBeGreaterThan(0);
  });
});
