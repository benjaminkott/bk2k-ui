import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-feature.js";
import "./bk-grid.js";
import "./bk-link.js";
import "./bk-stack.js";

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

  it("stands off from the feature before it in a column: more space between two features than in one", async () => {
    const markup = (style = "") => `<bk-stack style="--bk-space-4: 16px; --bk-space-3: 12px; --bk-space-flow: 16px; ${style}">${["A", "B", "C"].map((h) => `<bk-feature heading="${h}">Text</bk-feature>`).join("")}</bk-stack>`;
    let host = await mount(markup());
    const space = () => {
      const [a, b] = [...host.querySelectorAll("bk-feature")];
      return part(b, "heading").getBoundingClientRect().top - part(a, "body").getBoundingClientRect().bottom;
    };
    const f = host.querySelector("bk-feature")!;
    const inside = part(f, "body").getBoundingClientRect().top - part(f, "heading").getBoundingClientRect().bottom;
    expect(inside).toBe(12);
    // The gap of the stack (16px) and --bk-feature-spacing (16px).
    expect(space()).toBe(32);
    expect(getComputedStyle(f).marginBlockStart).toBe("0px");
    document.body.innerHTML = "";
    host = await mount(markup("--bk-feature-spacing: 40px"));
    expect(space()).toBe(56);
  });

  it("stands in a row of three in a grid", async () => {
    const host = await mount(`<bk-grid min="220px">${["A", "B", "C"].map((h) => `<bk-feature icon="bolt" heading="${h}">Text</bk-feature>`).join("")}</bk-grid>`);
    const features = [...host.querySelectorAll("bk-feature")];
    const tops = features.map((f) => f.getBoundingClientRect().top);
    expect(new Set(tops).size).toBe(1);
    // The grid keeps only its gap: no feature has the space of a column above it.
    for (const f of features) expect(getComputedStyle(f).marginBlockStart).toBe("0px");
  });

  it("numbered points are a list: the roles reach through the shadow root of the grid", async () => {
    await mount(`<bk-grid role="list" aria-label="Problems" fit min="10rem">
      <bk-feature role="listitem" heading="One"><span slot="media" aria-hidden="true">01</span>First.</bk-feature>
      <bk-feature role="listitem" heading="Two"><span slot="media" aria-hidden="true">02</span>Second.</bk-feature>
      <bk-feature role="listitem" heading="Three"><span slot="media" aria-hidden="true">03</span>Third.</bk-feature>
    </bk-grid>`);
    const list = page.getByRole("list", { name: "Problems" });
    await expect.element(list).toBeInTheDocument();
    expect(list.getByRole("listitem").all()).toHaveLength(3);
    // Each point keeps its heading.
    await expect.element(list.getByRole("listitem").nth(1).getByRole("heading", { level: 3 })).toHaveTextContent("Two");
  });
});
