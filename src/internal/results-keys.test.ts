import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../components/bk-button.js";
import "../components/bk-card.js";
import "../components/bk-input-search.js";
import "../components/bk-input-text.js";
import "../components/bk-item.js";
import "../components/bk-item-group.js";
import "../components/bk-radio-group.js";
import type { BkInputSearch } from "../components/bk-input-search.js";
import { settled } from "../testing.js";

afterEach(() => (document.body.innerHTML = ""));

async function mount(results: string, field = `<bk-input-text type="search" aria-label="Find" results="found"></bk-input-text>`) {
  document.body.innerHTML = `${field}<div id="found">${results}</div>`;
  await settled(document.body);
  return document.body.firstElementChild as HTMLElement;
}
const grid = (tag: (v: string) => string) => `<div style="display: grid; grid-template-columns: repeat(2, 200px)">${["a", "b", "c", "d"].map(tag).join("")}</div>`;
const cards = grid((v) => `<bk-card id="${v}" href="#${v}" heading="${v}"></bk-card>`);
const radios = (attrs = "") => `<bk-radio-group aria-label="Hits" variant="card" orientation="horizontal" activation="manual" ${attrs} style="width: 330px; --bk-radio-group-card-min-width: 150px">
  ${["a", "b", "c", "d"].map((v) => `<bk-radio id="${v}" value="${v}"><svg slot="media" viewBox="0 0 4 1"></svg>${v}</bk-radio>`).join("")}</bk-radio-group>`;
const focused = () => document.activeElement?.id || document.activeElement?.localName;
async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settled(document.body);
}

describe("results of a search field", () => {
  it("↓ goes from the field to the first card, the arrows move in the grid, ↑ in the first row goes back", async () => {
    const field = await mount(cards);
    field.focus();
    await press("{ArrowDown}");
    expect(focused()).toBe("a");
    await press("{ArrowRight}");
    expect(focused()).toBe("b");
    await press("{ArrowDown}");
    expect(focused()).toBe("d");
    await press("{ArrowUp}");
    expect(focused()).toBe("b");
    await press("{ArrowUp}");
    expect(document.activeElement).toBe(field);
  });

  it("← and → between cards follow the writing direction", async () => {
    const field = await mount(`<div dir="rtl">${cards}</div>`);
    field.focus();
    await press("{ArrowDown}{ArrowLeft}");
    expect(focused()).toBe("b");
    await press("{ArrowRight}");
    expect(focused()).toBe("a");
  });

  it("goes to the Tab stop of a radio group without a choice, and back from its first row only", async () => {
    const field = await mount(radios(`value="d"`));
    field.focus();
    await press("{ArrowDown}");
    expect(focused()).toBe("d");
    await press("{ArrowUp}");
    expect(focused()).toBe("b");
    await press("{ArrowUp}");
    expect(document.activeElement).toBe(field);
    expect(document.querySelector("bk-radio-group")!.value).toBe("d");
  });

  it("moves through a list of links, where → stays, and through a selectable list", async () => {
    const field = await mount(`<bk-item-group>${["a", "b"].map((v) => `<bk-item id="${v}" href="#${v}">${v}</bk-item>`).join("")}</bk-item-group>`);
    field.focus();
    await press("{ArrowDown}{ArrowRight}");
    expect(focused()).toBe("a");
    await press("{ArrowDown}");
    expect(focused()).toBe("b");
    await press("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(field);

    const second = await mount(`<bk-item-group label="Hits" selection="single">${["a", "b"].map((v) => `<bk-item id="${v}" value="${v}">${v}</bk-item>`).join("")}</bk-item-group>`);
    second.focus();
    await press("{ArrowDown}{ArrowDown}");
    expect(focused()).toBe("b");
    await press("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(second);
  });

  it("skips buttons, hidden and disabled results, and a control inside a result keeps its keys", async () => {
    const field = await mount(`<bk-button href="#all">All</bk-button><bk-card hidden href="#x" heading="x"></bk-card>
      <bk-radio-group><bk-radio value="x" disabled>x</bk-radio></bk-radio-group>
      <bk-card id="a" href="#a" heading="a"><input slot="footer" id="inner"></bk-card>`);
    field.focus();
    await press("{ArrowDown}");
    expect(focused()).toBe("a");
    document.getElementById("inner")!.focus();
    await press("{ArrowUp}");
    expect(focused()).toBe("inner");
  });

  it("without results, during a composition, with a modifier key and in a textarea ↓ stays in the field", async () => {
    const field = await mount("");
    field.focus();
    await press("{ArrowDown}");
    expect(document.activeElement).toBe(field);
    // Results that the app renders later count.
    document.getElementById("found")!.innerHTML = cards;
    await settled(document.body);
    const input = field.shadowRoot!.querySelector("input")!;
    const down = (init: KeyboardEventInit) => {
      const e = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true, cancelable: true, ...init });
      input.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(down({ isComposing: true })).toBe(false);
    expect(down({ ctrlKey: true })).toBe(false);
    expect(document.activeElement).toBe(field);
    expect(down({})).toBe(true);
    expect(focused()).toBe("a");
    const area = await mount(cards, `<bk-input-text multiline aria-label="Text" results="found"></bk-input-text>`);
    area.focus();
    await press("{ArrowDown}");
    expect(document.activeElement).toBe(area);
  });

  it("works in a shadow root, and a removed field leaves the results alone", async () => {
    document.body.innerHTML = "<div></div>";
    const root = document.body.firstElementChild!.attachShadow({ mode: "open" });
    root.innerHTML = `<bk-input-text results="found" aria-label="Find"></bk-input-text><div id="found">${cards}</div>`;
    const field = root.querySelector("bk-input-text")!;
    await settled(root as unknown as Element);
    field.focus();
    await press("{ArrowDown}");
    expect(root.activeElement?.id).toBe("a");
    field.remove();
    await press("{ArrowUp}");
    expect(root.activeElement?.id).toBe("a");
  });

  it("bk-input-search: the suggestions come first, Alt + ↓ opens them", async () => {
    const field = await mount(cards, `<bk-input-search aria-label="Find" results="found"></bk-input-search>`) as BkInputSearch;
    field.qualifiers = [{ key: "status", values: ["open"] }];
    await field.updateComplete;
    const open = () => field.shadowRoot!.querySelector("input")!.getAttribute("aria-expanded");
    field.focus();
    await press("{Alt>}{ArrowDown}{/Alt}");
    expect(open()).toBe("true");
    await press("{ArrowDown}");
    expect(document.activeElement).toBe(field);
    await press("{Escape}{ArrowDown}");
    expect(focused()).toBe("a");
    await press("{ArrowUp}");
    expect(document.activeElement).toBe(field);
    expect(open()).toBe("false");
  });

  it("the size of a large search comes from tokens, also of its icons", async () => {
    for (const tag of ["bk-input-text type=search", "bk-input-search"]) {
      const field = await mount("", `<${tag} size="lg" clearable value="x" aria-label="Find" style="--bk-field-height-lg: 68px; --bk-field-icon-size: 28px; --bk-input-font-size: 20px; --bk-input-search-font-size: 20px"></${tag.split(" ")[0]}>`);
      const q = (sel: string) => field.shadowRoot!.querySelector(sel)!;
      expect(q(".box").getBoundingClientRect().height, tag).toBe(68);
      expect(q("bk-icon.lead").getBoundingClientRect().width, tag).toBe(28);
      expect(q(".clear bk-icon").getBoundingClientRect().width, tag).toBe(28);
      expect(getComputedStyle(q("input")).fontSize, tag).toBe("20px");
      const box = q(".box").getBoundingClientRect();
      const clear = q(".clear").getBoundingClientRect();
      expect(box.right - clear.right, tag).toBe(clear.top - box.top);
    }
  });
});
