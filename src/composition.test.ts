import { afterEach, describe, expect, it } from "vitest";
import "./components/bk-stack.js";
import "./components/bk-lines.js";
import "./components/bk-grid.js";
import "./components/bk-cluster.js";
import "./components/bk-bar.js";
import "./components/bk-card.js";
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
