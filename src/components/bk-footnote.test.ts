import { afterEach, describe, expect, it } from "vitest";
import "./bk-footnote.js";
import "./bk-footnotes.js";
import "./bk-footnotes-item.js";
import "./bk-stat.js";
import "./bk-table.js";
import "./bk-facts.js";
import "./bk-facts-item.js";
import "../i18n/de.js";
import type { BkFootnote } from "./bk-footnote.js";
import type { BkFootnotesItem } from "./bk-footnotes-item.js";
import { settled } from "../test-utils.js";

async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host;
}

const link = (m: Element) => m.shadowRoot!.querySelector("a")!;
const numbers = (root: ParentNode) => [...root.querySelectorAll<BkFootnote>("bk-footnote")].map((m) => link(m)?.textContent ?? null);
const item = (root: ParentNode, id: string) => root.querySelector<BkFootnotesItem>(`#${id}`)!;
const backs = (el: BkFootnotesItem) => [...el.shadowRoot!.querySelectorAll<HTMLAnchorElement>("[part=back]")];
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const notes = `<bk-footnotes>
  <bk-footnotes-item id="a">Note A.</bk-footnotes-item>
  <bk-footnotes-item id="b" href="https://www.example.com/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
  <bk-footnotes-item id="c">Note C.</bk-footnotes-item>
</bk-footnotes>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-footnote", () => {
  it("numbers the notes in the order of their first marker; markers of one note share its number", async () => {
    const root = await mount(`<p>One<bk-footnote note="b"></bk-footnote> two<bk-footnote note="a"></bk-footnote> three<bk-footnote note="b"></bk-footnote>.</p>${notes}`);
    expect(numbers(root)).toEqual(["1", "2", "1"]);
    expect([item(root, "b").number, item(root, "a").number, item(root, "c").number]).toEqual([1, 2, 3]);
    // The list shows the notes in the order of their numbers.
    const top = (id: string) => item(root, id).getBoundingClientRect().top;
    expect(top("b")).toBeLessThan(top("a"));
    expect(top("a")).toBeLessThan(top("c"));
  });

  it("numbers again when a marker moves or a note gets another id", async () => {
    const root = await mount(`<p id="p1">A<bk-footnote note="a"></bk-footnote></p><p id="p2">B<bk-footnote note="b"></bk-footnote></p>${notes}`);
    expect(numbers(root)).toEqual(["1", "2"]);
    root.querySelector("#p1")!.before(root.querySelector("#p2")!);
    await settled(root);
    expect(numbers(root)).toEqual(["1", "2"]);
    expect(item(root, "b").number).toBe(1);
    item(root, "c").id = "z";
    root.querySelector<BkFootnote>("bk-footnote[note=b]")!.note = "z";
    await settled(root);
    expect(item(root, "z").number).toBe(1);
  });

  it("shows nothing for a marker without a note, and its number when the note connects", async () => {
    const root = await mount(`<p>Text<bk-footnote note="missing"></bk-footnote><bk-footnote note="a"></bk-footnote></p>${notes}`);
    const [missing] = root.querySelectorAll<BkFootnote>("bk-footnote");
    expect(missing.shadowRoot!.querySelector("a")).toBeNull();
    expect(missing.number).toBeUndefined();
    expect(numbers(root)).toEqual([null, "1"]);
    const late = document.createElement("bk-footnotes-item");
    late.id = "missing";
    root.querySelector("bk-footnotes")!.append(late);
    await settled(root);
    expect(numbers(root)).toEqual(["1", "2"]);
  });

  it("is a raised link named Footnote n that points to its note", async () => {
    const root = await mount(`<p>Text<bk-footnote note="a"></bk-footnote></p>${notes}`);
    const a = link(root.querySelector("bk-footnote")!);
    expect(a.getAttribute("href")).toBe("#a");
    expect(a.getAttribute("aria-label")).toBe("Footnote 1");
    expect(a.closest("sup")).not.toBeNull();
    // The hit area is at least --bk-target-min.
    expect(parseFloat(getComputedStyle(a, "::before").height)).toBeGreaterThanOrEqual(24);
  });

  it("moves the focus to the note on a click, and a back link moves it back to the marker", async () => {
    const root = await mount(`<p>Text<bk-footnote note="a"></bk-footnote></p>${notes}`);
    const marker = root.querySelector<BkFootnote>("bk-footnote")!;
    const note = item(root, "a");
    link(marker).click();
    expect(note.shadowRoot!.activeElement).toBe(note.shadowRoot!.querySelector("[part=body]"));
    expect(internals(note).states.has("target")).toBe(true);
    const [back] = backs(note);
    expect(back.getAttribute("aria-label")).toBe("Go back to reference 1");
    back.click();
    expect(marker.shadowRoot!.activeElement).toBe(link(marker));
    expect(internals(marker).states.has("target")).toBe(true);
    expect(internals(note).states.has("target")).toBe(false);
  });

  it("gives a note with several markers one back link for each, named with a letter", async () => {
    const root = await mount(`<p>A<bk-footnote note="b"></bk-footnote> B<bk-footnote note="b"></bk-footnote> C<bk-footnote note="b"></bk-footnote></p>${notes}`);
    const links = backs(item(root, "b"));
    expect(links.map((a) => a.textContent)).toEqual(["a", "b", "c"]);
    expect(links.map((a) => a.getAttribute("aria-label"))).toEqual(["Go back to reference 1a", "Go back to reference 1b", "Go back to reference 1c"]);
    links[1].click();
    const second = root.querySelectorAll<BkFootnote>("bk-footnote")[1];
    expect(second.shadowRoot!.activeElement).toBe(link(second));
    expect(backs(item(root, "c"))).toEqual([]);
  });

  it("shows the source link with its host and the date in the language of the page", async () => {
    const root = await mount(`<p>A<bk-footnote note="b"></bk-footnote></p>${notes}`);
    const note = item(root, "b");
    const source = note.shadowRoot!.querySelector<HTMLAnchorElement>("[part=source]")!;
    expect([source.getAttribute("href"), source.textContent]).toEqual(["https://www.example.com/cpi", "example.com"]);
    const time = note.shadowRoot!.querySelector("time")!;
    expect([time.getAttribute("datetime"), time.textContent]).toEqual(["2026-11", "As of Nov 2026"]);
    expect(internals(note).role).toBe("listitem");
    expect(internals(root.querySelector("bk-footnotes")!).role).toBe("list");
    expect(internals(root.querySelector("bk-footnotes")!).ariaLabel).toBe("Footnotes");
  });

  it("uses the German texts in a German page", async () => {
    const root = await mount(`<div lang="de"><p>A<bk-footnote note="b"></bk-footnote></p>${notes}</div>`);
    expect(link(root.querySelector("bk-footnote")!).getAttribute("aria-label")).toBe("Fußnote 1");
    const note = item(root, "b");
    expect(backs(note)[0].getAttribute("aria-label")).toBe("Zurück zu Verweis 1");
    expect(note.shadowRoot!.querySelector("time")!.textContent).toBe("Stand: Nov. 2026");
    expect(internals(root.querySelector("bk-footnotes")!).ariaLabel).toBe("Fußnoten");
  });

  it("numbers each list on its own", async () => {
    const root = await mount(`<p>A<bk-footnote note="a"></bk-footnote> T<bk-footnote note="t"></bk-footnote></p>${notes}
      <bk-footnotes><bk-footnotes-item id="t">Table note.</bk-footnotes-item></bk-footnotes>`);
    expect(numbers(root)).toEqual(["1", "1"]);
  });

  it("finds markers in a bk-stat, a bk-facts and a bk-table, in the order of the screen", async () => {
    const root = await mount(`
      <bk-stat order="value-first" value="155">
        <span slot="label">Monthly price<bk-footnote note="a"></bk-footnote></span>
        <span slot="value">up to 155 €<bk-footnote note="b"></bk-footnote></span>
      </bk-stat>
      <bk-facts><bk-facts-item label="Index">2.1 %<bk-footnote note="c"></bk-footnote></bk-facts-item></bk-facts>
      <bk-table><table><thead><tr><th scope="col">Region</th><th scope="col">Salary</th></tr></thead>
        <tbody><tr><th scope="row">North</th><td>3,400 €<bk-footnote note="a"></bk-footnote></td></tr></tbody></table></bk-table>
      ${notes}`);
    // value-first shows the value (note b) before the label (note a), although the markup has the label first.
    const [label, value, fact, cell] = root.querySelectorAll<BkFootnote>("bk-footnote");
    expect([value, label, fact, cell].map((m) => link(m).textContent)).toEqual(["1", "2", "3", "2"]);
    const stat = root.querySelector("bk-stat")!;
    expect(stat.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=value]")!.assignedElements()).toHaveLength(1);
    expect(backs(item(root, "a")).map((a) => a.textContent)).toEqual(["a", "b"]);
    link(cell).click();
    backs(item(root, "a"))[1].click();
    expect(cell.shadowRoot!.activeElement).toBe(link(cell));
  });

  it("finds a marker in the shadow root of another element", async () => {
    if (!customElements.get("x-footnote-host")) {
      customElements.define("x-footnote-host", class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          this.attachShadow({ mode: "open" }).innerHTML = `<p>Inner<bk-footnote note="c"></bk-footnote></p><slot></slot>`;
        }
      });
    }
    const root = await mount(`<x-footnote-host><p>Light<bk-footnote note="a"></bk-footnote></p></x-footnote-host>${notes}`);
    await settled(root);
    const inner = root.querySelector("x-footnote-host")!.shadowRoot!.querySelector<BkFootnote>("bk-footnote")!;
    await inner.updateComplete;
    expect(link(inner).textContent).toBe("1");
    expect(numbers(root)).toEqual(["2"]);
  });
});
