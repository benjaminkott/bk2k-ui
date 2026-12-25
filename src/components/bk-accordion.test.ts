import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-accordion.js";
import "./bk-card.js";
import "./bk-select.js";
import "./bk-surface.js";
import type { BkAccordion } from "./bk-accordion.js";
import type { BkAccordionItem } from "./bk-accordion-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const trigger = (i: Element) => i.shadowRoot!.querySelector<HTMLButtonElement>("[part=trigger]")!;
const panel = (i: Element) => i.shadowRoot!.querySelector<HTMLElement>("[part=panel]")!;
const items = (a: Element) => [...a.querySelectorAll<BkAccordionItem>("bk-accordion-item")];
const updated = (a: Element) => Promise.all(items(a).map((i) => i.updateComplete));

const markup = `<bk-accordion>
  <bk-accordion-item heading="One" open>First</bk-accordion-item>
  <bk-accordion-item heading="Two">Second</bk-accordion-item>
  <bk-accordion-item heading="Three" disabled>Third</bk-accordion-item>
  <bk-accordion-item heading="Four">Fourth</bk-accordion-item>
</bk-accordion>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-accordion", () => {
  it("follows the APG structure: button in a heading, controlling a labelled region", async () => {
    const acc = await mount<BkAccordion>(markup);
    const [one, two] = items(acc);
    const heading = one.shadowRoot!.querySelector("[role=heading]")!;
    expect(heading.getAttribute("aria-level")).toBe("3");
    expect(heading.contains(trigger(one))).toBe(true);
    expect(trigger(one).getAttribute("aria-expanded")).toBe("true");
    expect(trigger(two).getAttribute("aria-expanded")).toBe("false");
    expect(trigger(one).getAttribute("aria-controls")).toBe(panel(one).id);
    expect(panel(one).getAttribute("role")).toBe("region");
    expect(panel(one).getAttribute("aria-labelledby")).toBe(trigger(one).id);
    // closed content is skipped for everyone (no focus, no reading), but find-in-page still reaches it
    const clip = (item: BkAccordionItem) => item.shadowRoot!.querySelector<HTMLElement>(".clip")!;
    panel(two).getAnimations().forEach((a) => a.finish());
    clip(two).getAnimations().forEach((a) => a.finish());
    expect(clip(two).getAttribute("hidden")).toBe("until-found");
    expect(getComputedStyle(clip(two)).contentVisibility).toBe("hidden");
    expect(clip(one).hasAttribute("hidden")).toBe(false);
  });

  it("a #fragment link to text in a closed item opens it", async () => {
    const acc = await mount<BkAccordion>(`<bk-accordion multiple><bk-accordion-item heading="One">First</bk-accordion-item>
      <bk-accordion-item heading="Two"><p id="deep-text">Deep</p></bk-accordion-item></bk-accordion>`);
    const [, two] = items(acc);
    location.hash = "#deep-text";
    await new Promise((r) => setTimeout(r, 200));
    await two.updateComplete;
    expect(two.open).toBe(true);
    history.replaceState(null, "", location.pathname + location.search);
  });

  it("opens an item when find-in-page reaches its closed content (beforematch) and fires toggle", async () => {
    const acc = await mount<BkAccordion>(markup);
    const [, two] = items(acc);
    const toggled = vi.fn();
    two.addEventListener("toggle", toggled);
    two.shadowRoot!.querySelector(".clip")!.dispatchEvent(new Event("beforematch", { bubbles: true }));
    await two.updateComplete;
    expect(two.open).toBe(true);
    expect((toggled.mock.calls[0][0] as ToggleEvent).newState).toBe("open");
    expect(two.shadowRoot!.querySelector(".clip")!.hasAttribute("hidden")).toBe(false);
  });

  it("opens one at a time; fires a non-bubbling toggle for each change", async () => {
    const acc = await mount<BkAccordion>(markup);
    const [one, two] = items(acc);
    const events: string[] = [];
    for (const i of items(acc)) i.addEventListener("toggle", (e) => events.push(`${i.heading}:${(e as ToggleEvent).newState}`));
    let bubbled = 0;
    document.body.addEventListener("toggle", () => bubbled++);
    trigger(two).click();
    await updated(acc);
    expect([one.open, two.open]).toEqual([false, true]);
    expect(events.sort()).toEqual(["One:closed", "Two:open"]);
    expect(bubbled).toBe(0);
    trigger(two).click(); // the open one closes again
    await updated(acc);
    expect(two.open).toBe(false);
  });

  it("multiple: items open independently", async () => {
    const acc = await mount<BkAccordion>(markup.replace("<bk-accordion>", "<bk-accordion multiple>"));
    const [one, two] = items(acc);
    trigger(two).click();
    await updated(acc);
    expect([one.open, two.open]).toEqual([true, true]);
  });

  it("disabled items don't toggle and are skipped by the arrow keys", async () => {
    const acc = await mount<BkAccordion>(markup);
    const [one, two, three, four] = items(acc);
    trigger(three).click();
    await updated(acc);
    expect(three.open).toBe(false);
    trigger(two).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(four);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(one);
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(four);
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(one);
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(four);
  });

  it("a select in a panel keeps its arrow keys: ArrowDown opens its list, the focus stays in it", async () => {
    const acc = await mount<BkAccordion>(`<bk-accordion multiple>
      <bk-accordion-item heading="One" open><bk-select label="Size" value="a"><option value="a">A</option><option value="b">B</option></bk-select></bk-accordion-item>
      <bk-accordion-item heading="Two">Second</bk-accordion-item>
    </bk-accordion>`);
    const select = acc.querySelector("bk-select")!;
    const control = select.shadowRoot!.querySelector<HTMLElement>("[part=trigger]")!;
    control.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(select);
    expect(control.getAttribute("aria-expanded")).toBe("true");
  });

  it("an item on its own is a disclosure; persist-key keeps the open state", async () => {
    localStorage.removeItem("bk:accordion-item:faq-1");
    const item = await mount<BkAccordionItem>(`<bk-accordion-item heading="Alone" persist-key="faq-1">x</bk-accordion-item>`);
    trigger(item).click();
    await item.updateComplete;
    expect(item.open).toBe(true);
    expect(localStorage.getItem("bk:accordion-item:faq-1")).toBe("true");
    document.body.innerHTML = "";
    const again = await mount<BkAccordionItem>(`<bk-accordion-item heading="Alone" persist-key="faq-1">x</bk-accordion-item>`);
    expect(again.open).toBe(true);
    localStorage.removeItem("bk:accordion-item:faq-1");
  });
});

describe("bk-accordion rows", () => {
  it("shows a description as a second line in the button and keeps actions outside it", async () => {
    const item = await mount<BkAccordionItem>(`<bk-accordion-item heading="Dev server" description="npm run dev">
      <button slot="actions" class="stop">Stop</button>Output</bk-accordion-item>`);
    const desc = item.shadowRoot!.querySelector<HTMLElement>("[part=description]")!;
    expect(desc.hidden).toBe(false);
    expect(trigger(item).contains(desc)).toBe(true);
    expect(trigger(item).textContent!.replace(/\s+/g, " ")).toContain("npm run dev");
    // The action is not in the button or the heading, and using it doesn't toggle the item.
    const stop = item.querySelector<HTMLButtonElement>(".stop")!;
    const actions = item.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="actions"]')!;
    expect(actions.assignedElements()).toEqual([stop]);
    expect(item.shadowRoot!.querySelector("[part=heading]")!.contains(actions)).toBe(false);
    stop.click();
    expect(item.open).toBe(false);
    // Without a description the line takes no space.
    const plain = await mount<BkAccordionItem>(`<bk-accordion-item heading="Plain">x</bk-accordion-item>`);
    expect(plain.shadowRoot!.querySelector<HTMLElement>("[part=description]")!.hidden).toBe(true);
    expect(plain.shadowRoot!.querySelector<HTMLElement>(".actions")!.hidden).toBe(true);
  });

  it("plain leaves the hairlines out", async () => {
    const list = await mount<BkAccordion>(`<div>
      <bk-accordion id="a"><bk-accordion-item heading="A">a</bk-accordion-item></bk-accordion>
      <bk-accordion id="b" variant="plain"><bk-accordion-item heading="B">b</bk-accordion-item></bk-accordion></div>`);
    const a = list.querySelector<BkAccordion>("#a")!;
    const b = list.querySelector<BkAccordion>("#b")!;
    const [ia] = items(a);
    const [ib] = items(b);
    expect(getComputedStyle(ia).borderBlockEndWidth).toBe("1px");
    expect(getComputedStyle(ib).borderBlockEndWidth).toBe("0px");
    expect(getComputedStyle(b).borderBlockStartWidth).toBe("0px");
    // In the plain list the chevron leads the row.
    const chevron = (i: Element) => i.shadowRoot!.querySelector("[part=chevron]")!.getBoundingClientRect().left;
    const label = (i: Element) => i.shadowRoot!.querySelector(".label")!.getBoundingClientRect().left;
    expect(chevron(ib)).toBeLessThan(label(ib));
    expect(chevron(ia)).toBeGreaterThan(label(ia));
    // Plain rows are one line, in the regular weight.
    const title = (i: Element) => getComputedStyle(i.shadowRoot!.querySelector(".title")!);
    expect(title(ib).whiteSpace).toBe("nowrap");
    expect(title(ia).whiteSpace).toBe("normal");
    expect(Number(getComputedStyle(trigger(ib)).fontWeight)).toBeLessThan(Number(getComputedStyle(trigger(ia)).fontWeight));
  });

  it("content-pad-inline pads the content apart from the button", async () => {
    const a = await mount<BkAccordion>(`<bk-accordion><bk-accordion-item heading="One" open
      style="--bk-accordion-pad-inline: 16px; --bk-accordion-content-pad-inline: 4px">First</bk-accordion-item></bk-accordion>`);
    const [i] = items(a);
    const content = i.shadowRoot!.querySelector<HTMLElement>("[part=content]")!;
    expect(getComputedStyle(trigger(i)).paddingInlineStart).toBe("16px");
    expect(getComputedStyle(content).paddingInlineStart).toBe("4px");
  });

  it("card: no hairline, card padding and heading weight, text colour; a list inside keeps the row look", async () => {
    const card = await mount<BkAccordionItem>(`<bk-accordion-item variant="card" heading="Cost" open>
      <bk-accordion><bk-accordion-item heading="Inner" open>Row</bk-accordion-item></bk-accordion></bk-accordion-item>`);
    const row = card.querySelector<BkAccordionItem>("bk-accordion-item")!;
    await row.updateComplete;
    const content = (i: Element) => getComputedStyle(i.shadowRoot!.querySelector<HTMLElement>("[part=content]")!);
    expect(getComputedStyle(card).borderBlockEndStyle).toBe("none");
    expect(getComputedStyle(row).borderBlockEndStyle).toBe("solid");
    expect(Number(getComputedStyle(trigger(card)).paddingInlineStart.slice(0, -2)))
      .toBeGreaterThan(Number(getComputedStyle(trigger(row)).paddingInlineStart.slice(0, -2)));
    expect(Number(getComputedStyle(trigger(card)).fontWeight)).toBeGreaterThan(Number(getComputedStyle(trigger(row)).fontWeight));
    expect(content(card).color).not.toBe(content(row).color);
  });

  it("in a container without padding, the outer hairlines give way to its border; a nested accordion keeps its lines", async () => {
    const rows = `<bk-accordion><bk-accordion-item heading="One">First</bk-accordion-item>
      <bk-accordion-item heading="Two" open><bk-accordion><bk-accordion-item heading="Inner">Deep</bk-accordion-item></bk-accordion></bk-accordion-item></bk-accordion>`;
    const lines = async (html: string) => {
      const box = await mount<HTMLElement>(html);
      const [outer, inner] = box.querySelectorAll("bk-accordion");
      const [one, two, deep] = items(outer);
      return [getComputedStyle(outer).borderBlockStartWidth, ...[one, two].map((i) => getComputedStyle(i).borderBlockEndWidth),
        getComputedStyle(inner).borderBlockStartWidth, getComputedStyle(deep).borderBlockEndWidth].map(parseFloat);
    };
    expect(await lines(`<bk-surface padding="none">${rows}</bk-surface>`)).toEqual([0, 1, 0, 1, 1]);
    expect(await lines(`<bk-card padding="none">${rows}</bk-card>`)).toEqual([0, 1, 0, 1, 1]);
    // Something above or below it, or space around it: the line separates again.
    expect(await lines(`<bk-surface padding="none"><p>Above</p>${rows}</bk-surface>`)).toEqual([1, 1, 0, 1, 1]);
    expect(await lines(`<bk-surface padding="none">${rows}<p>Below</p></bk-surface>`)).toEqual([0, 1, 1, 1, 1]);
    expect(await lines(`<bk-card padding="none" heading="Questions">${rows}<bk-button slot="footer">Ask</bk-button></bk-card>`)).toEqual([1, 1, 1, 1, 1]);
    expect(await lines(`<bk-surface>${rows}</bk-surface>`)).toEqual([1, 1, 1, 1, 1]);
  });

  it("in a container without padding, the button has the same distance to the sides as to the top; the text does not move", async () => {
    const rows = `<bk-accordion><bk-accordion-item heading="One" open><p style="margin:0">First</p>
      <bk-accordion><bk-accordion-item heading="Inner">Deep</bk-accordion-item></bk-accordion></bk-accordion-item></bk-accordion>`;
    const box = (n: Element) => n.getBoundingClientRect();
    for (const tag of ["bk-surface", "bk-card"]) {
      const frame = await mount<HTMLElement>(`<${tag} padding="none">${rows}</${tag}>`);
      const [item, inner] = items(frame);
      const [button, text] = [box(trigger(item)), box(item.querySelector("p")!)];
      expect(button.left - box(item).left).toBe(4);
      expect(box(item).right - button.right).toBe(4);
      expect(button.top - box(item).top).toBe(4);
      expect(box(trigger(item).querySelector(".title")!).left).toBe(text.left);
      expect(box(trigger(inner)).left).toBe(box(inner).left);
    }
  });

  it("the content keeps a distance to the hover tint and the focus ring of the button", async () => {
    const a = await mount<BkAccordion>(`<bk-accordion><bk-accordion-item heading="One" open><p style="margin:0">First</p></bk-accordion-item></bk-accordion>`);
    const [item] = items(a);
    expect(item.querySelector("p")!.getBoundingClientRect().top - trigger(item).getBoundingClientRect().bottom).toBeGreaterThanOrEqual(4);
  });

  it("open content stays hidden inside a hidden ancestor (a closed pane)", async () => {
    const wrap = await mount<HTMLDivElement>(`<div style="visibility:hidden"><bk-accordion-item heading="One" open><p>First</p></bk-accordion-item></div>`);
    const item = wrap.querySelector<BkAccordionItem>("bk-accordion-item")!;
    await item.updateComplete;
    expect(getComputedStyle(panel(item)).visibility).toBe("hidden");
    expect(getComputedStyle(item.querySelector("p")!).visibility).toBe("hidden");
    wrap.style.visibility = "visible";
    await new Promise((r) => setTimeout(r, 500)); // after the visibility transition
    expect(getComputedStyle(panel(item)).visibility).toBe("visible");
  });

  it("plain: the content starts after the chevron, and a list inside it does not take the indent over", async () => {
    const a = await mount<BkAccordion>(`<bk-accordion variant="plain"><bk-accordion-item heading="One" open><p>First</p>
      <bk-accordion><bk-accordion-item heading="Inner" open><p>Deep</p></bk-accordion-item></bk-accordion></bk-accordion-item></bk-accordion>`);
    const [outer, inner] = items(a);
    await Promise.all([outer.updateComplete, inner.updateComplete]);
    const chevron = outer.shadowRoot!.querySelector("[part=chevron]")!.getBoundingClientRect();
    const first = outer.querySelector("p")!.getBoundingClientRect();
    expect(first.left).toBeGreaterThanOrEqual(chevron.right);
    const innerContent = inner.shadowRoot!.querySelector<HTMLElement>("[part=content]")!;
    const innerTrigger = trigger(inner);
    expect(getComputedStyle(innerContent).paddingInlineStart).toBe(getComputedStyle(innerTrigger).paddingInlineStart);
  });
});
