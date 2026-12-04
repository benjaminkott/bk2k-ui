import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-feature.js";
import "./bk-grid.js";
import "./bk-link.js";

async function mount(markup: string, width = 900) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = markup;
  document.body.append(host);
  await new Promise((r) => setTimeout(r, 0));
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`)!;

describe("bk-feature", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("renders a level-3 heading from the attribute and hides empty regions", async () => {
    const host = await mount(`<bk-feature heading="Fast">Text</bk-feature>`);
    const f = host.querySelector("bk-feature")!;
    const h = part(f, "heading");
    expect(h.getAttribute("role")).toBe("heading");
    expect(h.getAttribute("aria-level")).toBe("3");
    expect(h.textContent!.trim()).toBe("Fast");
    expect(part(f, "media").hidden).toBe(true);
    expect(part(f, "actions").hidden).toBe(true);
    expect(part(f, "body").hidden).toBe(false);
  });

  it("the heading slot keeps the heading role; level changes it", async () => {
    const host = await mount(`<bk-feature level="2"><span slot="heading">Rich <b>title</b></span></bk-feature>`);
    const f = host.querySelector("bk-feature")!;
    const h = part(f, "heading");
    expect(h.hidden).toBe(false);
    expect(h.getAttribute("aria-level")).toBe("2");
    expect(part(f, "body").hidden).toBe(true);
  });

  it("icon draws a decorative icon tile; the media slot replaces it", async () => {
    const host = await mount(`<bk-feature icon="bolt" heading="A"></bk-feature><bk-feature icon="bolt" heading="B"><div slot="media">M</div></bk-feature>`);
    const [a, b] = host.querySelectorAll("bk-feature");
    expect(part(a, "media").hidden).toBe(false);
    expect(part(a, "icon").localName).toBe("bk-icon-tile");
    const slot = b.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=media]")!;
    expect(slot.assignedElements()[0].textContent).toBe("M");
    expect(part(b, "icon").getBoundingClientRect().width).toBe(0);
  });

  it("puts the media, the heading, the text and the actions on one rhythm of --bk-feature-gap", async () => {
    const host = await mount(`<bk-feature icon="bolt" heading="Fast" style="--bk-feature-gap: 10px">Text<bk-link slot="actions" href="#">More</bk-link></bk-feature>`);
    const f = host.querySelector("bk-feature")!;
    const boxes = ["media", "heading", "body", "actions"].map((n) => part(f, n).getBoundingClientRect());
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].top - boxes[i - 1].bottom).toBe(10);
  });

  it("stands in a row of three in a grid", async () => {
    const host = await mount(`<bk-grid min="220px">${["A", "B", "C"].map((h) => `<bk-feature icon="bolt" heading="${h}">Text</bk-feature>`).join("")}</bk-grid>`);
    const tops = [...host.querySelectorAll("bk-feature")].map((f) => f.getBoundingClientRect().top);
    expect(new Set(tops).size).toBe(1);
  });
});
