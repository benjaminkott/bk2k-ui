import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-card.js";
import "./bk-panel.js";
import "./bk-pane.js";
import "./bk-dialog.js";
import "./bk-button.js";
import type { BkDialog } from "./bk-dialog.js";

afterEach(() => { document.body.innerHTML = ""; });
const box = (el: Element) => el.getBoundingClientRect();

describe("footer content composition", () => {
  for (const tag of ["bk-card", "bk-panel", "bk-pane", "bk-dialog"]) {
    for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) for (const dir of ["ltr", "rtl"]) {
      it(`${tag}: native text and semantic blocks keep the region rhythm at ${width}px (${theme}, ${dir})`, async () => {
        await page.viewport(width, 1200);
        const host = document.createElement("div");
        host.dataset.theme = theme;
        host.dir = dir;
        host.innerHTML = `<${tag} ${tag === "bk-pane" ? 'label="Review"' : 'heading="Review"'}>
          <div>Read the proposed changes.</div>
          <p slot="footer">The changes are not published yet. Everyone on the project can still leave feedback.</p>
          <section slot="footer" aria-label="Review status">Two documents are ready for review.</section>
          <bk-button slot="footer">Publish changes</bk-button>
        </${tag}>`;
        document.body.append(host);
        await settled();
        const container = host.firstElementChild!;
        if (tag === "bk-dialog") {
          (container as BkDialog).show();
          await settled();
        }
        const footer = container.shadowRoot!.querySelector(".footer")!;
        const text = container.querySelector("p")!;
        const section = container.querySelector("section")!;
        const button = container.querySelector("bk-button")!;
        const styles = getComputedStyle(footer);
        const left = box(footer).left + parseFloat(styles.paddingLeft);
        const right = box(footer).right - parseFloat(styles.paddingRight);
        for (const content of [text, section]) {
          expect(box(content).left).toBeCloseTo(left, 0);
          expect(box(content).right).toBeCloseTo(right, 0);
          expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth + 1);
        }
        expect(getComputedStyle(text).marginBlockStart).toBe("0px");
        expect(getComputedStyle(text).marginBlockEnd).toBe("0px");
        expect(box(section).top - box(text).bottom).toBeCloseTo(parseFloat(styles.rowGap), 0);
        expect(box(button).top - box(section).bottom).toBeCloseTo(parseFloat(styles.rowGap), 0);
        if (dir === "rtl") expect(box(button).left).toBeCloseTo(left, 0);
        else expect(box(button).right).toBeCloseTo(right, 0);
      });
    }
  }
});
