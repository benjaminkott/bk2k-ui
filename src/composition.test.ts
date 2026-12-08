import { render } from "lit";
import { formComposition } from "./stories/form-composition.js";
import type { BkInputText } from "./components/bk-input-text.js";
import { afterEach, describe, expect, it } from "vitest";
import "./components/bk-stack.js";
import "./components/bk-lines.js";
import "./components/bk-grid.js";
import "./components/bk-cluster.js";
import "./components/bk-bar.js";
import "./components/bk-card.js";
import "./components/bk-table.js";
import "./components/bk-panel.js";
import "./components/bk-pane.js";
import "./components/bk-surface.js";
import "./components/bk-dialog.js";
import type { BkDialog } from "./components/bk-dialog.js";
import { settled } from "./test-utils.js";

afterEach(() => { document.body.innerHTML = ""; });

const rect = (el: Element) => el.getBoundingClientRect();

describe("composition without visual properties", () => {
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 768, 1280, 1920]) {
      it(`${theme}, ${width}px: a sparse grid fills the row and its nested regions keep their spacing`, async () => {
        const host = document.createElement("div");
        host.dataset.theme = theme;
        host.style.width = `${width}px`;
        host.innerHTML = `<bk-stack>
          <bk-bar><h2>Project settings</h2><span slot="end">View activity</span></bk-bar>
          <bk-grid>
            <bk-card heading="Project details">
              <bk-lines><p>Keep the project name up to date.</p><p>Changes apply to everyone.</p></bk-lines>
              <bk-lines slot="footer"><p>Contact</p><p>team@example.com</p></bk-lines>
            </bk-card>
            <bk-card heading="Before you publish your project for the rest of the team">
              <p>Check your details.</p>
              <bk-grid slot="footer"><span>Draft</span><span>Not published</span></bk-grid>
            </bk-card>
          </bk-grid>
        </bk-stack>`;
        document.body.append(host);
        await settled();
        const grid = host.querySelector("bk-grid")!;
        const cards = [...grid.children];
        expect(rect(cards[0]).left).toBeCloseTo(rect(grid).left, 0);
        expect(rect(cards[1]).right).toBeCloseTo(rect(grid).right, 0);
        expect(rect(cards[1]).top > rect(cards[0]).top).toBe(width === 390);
        const lines = host.querySelector("bk-lines")!;
        expect(rect(lines.children[1]).top - rect(lines.children[0]).bottom)
          .toBeCloseTo(parseFloat(getComputedStyle(lines).rowGap), 0);
        for (const card of cards) {
          const footer = card.querySelector('[slot="footer"]')!;
          const body = card.shadowRoot!.querySelector(".body")!;
          expect(rect(footer).left).toBeCloseTo(rect(body).left, 0);
          expect(rect(footer).right).toBeCloseTo(rect(body).right, 0);
        }
        expect(host.scrollWidth).toBeLessThanOrEqual(width);
      });
    }
  }

  for (const tag of ["bk-stack", "bk-lines", "bk-cluster", "bk-bar", "bk-grid"]) {
    it(`${tag}: native text uses the layout gap without browser margins`, async () => {
      document.body.innerHTML = `<${tag}><h2>Heading</h2><p>Paragraph</p></${tag}>`;
      await settled();
      const layout = document.body.firstElementChild!;
      for (const child of layout.children) {
        expect(getComputedStyle(child).marginBlockStart).toBe("0px");
        expect(getComputedStyle(child).marginBlockEnd).toBe("0px");
      }
    });
  }
});


const nativeTable = `<bk-table><table><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead>
  <tbody><tr><td>Field notes</td><td>Draft</td></tr></tbody></table></bk-table>`;
const textRect = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
};

describe("tables inherit the container inset", () => {
  for (const tag of ["bk-card", "bk-panel", "bk-surface", "bk-dialog"]) {
    for (const nested of [false, true]) {
      it(`${tag}, ${nested ? "through a stack" : "direct"}: text aligns without flush`, async () => {
        const host = document.createElement("div");
        host.style.width = "600px";
        host.innerHTML = `<${tag} heading="Projects"><p>Other content</p>
          ${nested ? `<bk-stack>${nativeTable}</bk-stack>` : nativeTable}</${tag}>`;
        document.body.append(host);
        await settled();
        if (tag === "bk-dialog") {
          host.querySelector<BkDialog>("bk-dialog")!.show();
          await settled();
        }
        const reference = host.querySelector("p")!;
        const [first, last] = [...host.querySelectorAll("td")];
        expect(textRect(first).left).toBeCloseTo(rect(reference).left, 0);
        expect(parseFloat(getComputedStyle(last).paddingInlineEnd)).toBe(0);
        expect(host.querySelector("bk-table")!.hasAttribute("flush")).toBe(false);
      });
    }
  }

  it("a full-bleed card preserves the region inset through a layout wrapper", async () => {
    document.body.innerHTML = `<bk-card padding="none" heading="Projects"><bk-stack>${nativeTable}</bk-stack></bk-card>`;
    await settled();
    const card = document.querySelector("bk-card")!;
    const heading = card.shadowRoot!.querySelector(".heading")!;
    expect(textRect(card.querySelector("td")!).left).toBeCloseTo(rect(heading).left, 0);
  });

  it("a table with its own surface keeps its own inset inside a container", async () => {
    document.body.innerHTML = `<bk-card>${nativeTable.replace("<bk-table>", "<bk-table surface>")}</bk-card>`;
    await settled();
    expect(parseFloat(getComputedStyle(document.querySelector("td")!).paddingInlineStart)).toBeGreaterThan(0);
  });

  it("an explicit table edge token keeps priority over the container default", async () => {
    document.body.innerHTML = `<bk-card style="--bk-table-edge:7px">${nativeTable}</bk-card>`;
    await settled();
    expect(getComputedStyle(document.querySelector("td")!).paddingInlineStart).toBe("7px");
  });

  it("a pane starts a new content context inside a card", async () => {
    document.body.innerHTML = `<bk-card><bk-pane>${nativeTable}</bk-pane></bk-card>`;
    await settled();
    expect(parseFloat(getComputedStyle(document.querySelector("td")!).paddingInlineStart)).toBeGreaterThan(0);
  });

  it("moving a table out of a container restores its own cell inset", async () => {
    document.body.innerHTML = `<bk-card>${nativeTable}</bk-card>`;
    await settled();
    const table = document.querySelector("bk-table")!;
    expect(getComputedStyle(table.querySelector("td")!).paddingInlineStart).toBe("0px");
    document.body.append(table);
    await settled();
    expect(parseFloat(getComputedStyle(table.querySelector("td")!).paddingInlineStart)).toBeGreaterThan(0);
  });

  it("a bare dialog leaves the inset to its content", async () => {
    document.body.innerHTML = `<bk-dialog bare>${nativeTable}</bk-dialog>`;
    await settled();
    document.querySelector<BkDialog>("bk-dialog")!.show();
    await settled();
    expect(parseFloat(getComputedStyle(document.querySelector("td")!).paddingInlineStart)).toBeGreaterThan(0);
  });
});


describe("forms compose without visual properties", () => {
  for (const width of [390, 768, 1280, 1920]) {
    it(`${width}px: grouped columns and field rows fit without layout attributes`, async () => {
      const host = document.createElement("div");
      host.style.width = `${width}px`;
      document.body.append(host);
      render(formComposition(), host);
      await settled();
      const outer = host.querySelector("form > bk-stack > bk-grid")!;
      const columns = [...outer.children];
      // Same content relationship, same distance in either direction.
      const cards = [...columns[0].children];
      expect(rect(cards[1]).top - rect(cards[0]).bottom).toBeCloseTo(parseFloat(getComputedStyle(outer).columnGap), 0);
      const fieldGrid = host.querySelector('bk-input-text[name="name"]')!.parentElement!;
      const fieldStack = fieldGrid.parentElement!;
      expect(parseFloat(getComputedStyle(fieldGrid).columnGap)).toBe(parseFloat(getComputedStyle(fieldStack).rowGap));

      if (width !== 390) expect(rect(columns[0]).top).toBeCloseTo(rect(columns[1]).top, 0);
      // A phone stacks the columns; their cards keep their natural height within each stack.
      if (width === 390) expect(rect(columns[1]).top).toBeGreaterThan(rect(columns[0]).bottom);
      for (const grid of host.querySelectorAll("bk-grid")) {
        expect(grid.hasAttribute("cols")).toBe(false);
        expect(grid.hasAttribute("min")).toBe(false);
        expect(grid.hasAttribute("align")).toBe(false);
        expect(grid.hasAttribute("ratio")).toBe(false);
        const fields = [...grid.children] as HTMLElement[];
        if (!fields.every((field) => field.shadowRoot?.querySelector(".box"))) continue;
        if (rect(fields[0]).left === rect(fields[1]).left) continue;
        const boxes = fields.map((field) => rect(field.shadowRoot!.querySelector(".box")!));
        expect(boxes[0].top).toBeCloseTo(boxes[1].top, 0);
        expect(boxes[0].height).toBeCloseTo(boxes[1].height, 0);
      }
      expect(host.scrollWidth).toBeLessThanOrEqual(width);
    });
  }

  it("keeps controls aligned while a message appears; reset and submission keep their native values", async () => {
    const host = document.createElement("div");
    host.style.width = "1280px";
    document.body.append(host);
    render(formComposition(), host);
    await settled();
    const form = host.querySelector("form")!;
    const name = form.querySelector<BkInputText>('[name="name"]')!;
    const reference = form.querySelector<BkInputText>('[name="reference"]')!;
    name.setCustomValidity("Choose a project name that your team can recognise.");
    name.reportValidity();
    await settled();
    const box = (el: Element) => rect(el.shadowRoot!.querySelector(".box")!);
    expect(box(name).top).toBeCloseTo(box(reference).top, 0);
    expect(name.shadowRoot!.querySelector('[part="error"]')!.textContent).toContain("Choose a project name");
    name.setCustomValidity("");
    name.value = "Changed name";
    await settled();
    expect(new FormData(form).get("name")).toBe("Changed name");
    form.reset();
    await settled();
    expect(name.value).toBe("Field notes");
    expect(new FormData(form).get("reference")).toBe("FN-2026");
    expect(form.checkValidity()).toBe(true);
  });
});
