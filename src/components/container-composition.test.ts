import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { containerComposition } from "../stories/container-composition.js";
import { settled } from "../test-utils.js";

afterEach(() => { document.body.innerHTML = ""; });

describe("container composition", () => {
  for (const width of [390, 768, 1280, 1920]) {
    for (const theme of ["light", "dark"]) {
      it(`keeps alignment, insets and full text at ${width}px (${theme})`, async () => {
        await page.viewport(width, 3000);
        const host = document.createElement("div");
        host.dataset.theme = theme;
        host.style.cssText = "--bk-padding-container: 24px; background: var(--bk-bg); color: var(--bk-text); font-family: var(--bk-font)";
        document.body.append(host);
        render(containerComposition(true), host);
        await settled();
        const outer = host.querySelector("[data-composition-page] bk-cluster")!;
        expect(getComputedStyle(outer).justifyContent).toBe("center");
        const pageText = host.querySelector("[data-composition-page] [data-composition-content] bk-text:not([variant])")!;
        const pageHeading = host.querySelector('[data-composition-page] [variant="h3"]')!;
        for (const tag of ["bk-card", "bk-surface", "bk-panel"]) {
          const container = host.querySelector(tag)!;
          const stack = container.querySelector("[data-composition-content]")!;
          expect(getComputedStyle(stack).textAlign, tag).toBe("start");
          expect(getComputedStyle(stack).alignItems, tag).not.toBe("center");
          expect(getComputedStyle(stack.querySelector("bk-cluster")!).justifyContent, tag).not.toBe("center");
          expect(getComputedStyle(stack.querySelector("[data-composition-explicit]")!).alignItems, tag).toBe("center");
          const frame = tag === "bk-card" ? container.shadowRoot!.querySelector(".inner")!
            : tag === "bk-panel" ? container.shadowRoot!.querySelector(".body")! : container;
          expect(getComputedStyle(frame).paddingInlineStart, tag).toBe("24px");
          const text = stack.querySelector("bk-text:not([variant])")!;
          const heading = stack.querySelector('[variant="h3"]')!;
          for (const property of ["fontSize", "lineHeight"] as const) {
            expect(getComputedStyle(text)[property], `${tag}: body ${property}`).toBe(getComputedStyle(pageText)[property]);
            expect(getComputedStyle(heading)[property], `${tag}: heading ${property}`).toBe(getComputedStyle(pageHeading)[property]);
          }
          const box = stack.getBoundingClientRect();
          for (const text of stack.querySelectorAll("bk-text, bk-button")) {
            expect(text.scrollWidth, `${tag}: ${text.textContent}`).toBeLessThanOrEqual(text.clientWidth + 1);
            const range = document.createRange();
            range.selectNodeContents(text);
            for (const rect of range.getClientRects()) {
              expect(rect.left, tag).toBeGreaterThanOrEqual(box.left - 1);
              expect(rect.right, tag).toBeLessThanOrEqual(box.right + 1);
            }
          }
        }
        await page.screenshot({ element: host, path: `../../.run/composition/${width}-${theme}.png` });
      });
    }
  }
});
