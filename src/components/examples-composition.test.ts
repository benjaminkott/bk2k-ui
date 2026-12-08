import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { appFrame } from "../stories/examples/frame.js";
import { dashboardPage, projectDetailPage, settingsPage } from "../stories/examples/pages.js";
import { settled } from "../test-utils.js";

afterEach(() => { document.body.innerHTML = ""; document.body.removeAttribute("style"); });

const screens = { settings: settingsPage, dashboard: dashboardPage, projects: projectDetailPage, access: () => projectDetailPage("people") };
describe("Studio example composition", () => {
  for (const [name, content] of Object.entries(screens)) {
    for (const width of [390, 768, 1280, 1920]) {
      for (const theme of ["light", "dark"]) {
        it(`${name}: content fits at ${width}px (${theme})`, async () => {
          await page.viewport(width, 1400);
          document.body.style.margin = "0";
          const host = document.createElement("div");
          host.dataset.theme = theme;
          document.body.append(host);
          render(appFrame(name === "access" ? "projects" : name as "settings" | "dashboard" | "projects", content()), host);
          await settled();
          const shell = host.querySelector("bk-shell-app")!;
          if (name === "settings") {
            const tabs = host.querySelector("bk-tabs")!;
            const list = tabs.shadowRoot!.querySelector("[role=tablist]")!;
            expect(list.getAttribute("aria-orientation")).toBe(width === 390 ? "horizontal" : "vertical");
            const card = tabs.querySelector('bk-tabs-panel[value="profile"] bk-card')!;
            const heading = card.shadowRoot!.querySelector('[part="heading"]')!;
            const fields = [...card.querySelectorAll('bk-input-text')];
            for (const field of fields) {
              const label = field.shadowRoot!.querySelector('[part="label"]')!;
              if (field.getAttribute("name") !== "last" || width === 390) {
                expect(label.getBoundingClientRect().left).toBeCloseTo(heading.getBoundingClientRect().left, 0);
              }
            }
            if (width !== 390) expect(fields[0].getBoundingClientRect().top).toBeCloseTo(fields[1].getBoundingClientRect().top, 0);
            if (width === 390) {
              const panel = tabs.querySelector('bk-tabs-panel[value="profile"]')!;
              expect(panel.getBoundingClientRect().left).toBeCloseTo(tabs.getBoundingClientRect().left, 0);
              expect(panel.getBoundingClientRect().width).toBeCloseTo(tabs.getBoundingClientRect().width, 0);
            }
          }
          await page.screenshot({ element: shell, path: `../../.run/example-composition/${name}-${width}-${theme}.png` });
          if (name === "access") {
            for (const item of host.querySelectorAll('bk-tabs-panel[value="people"] bk-item')) {
              const desc = item.shadowRoot!.querySelector<HTMLElement>('[part="description"]')!;
              expect(desc.scrollWidth).toBeLessThanOrEqual(desc.clientWidth + 1);
              const box = desc.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(desc);
              for (const rect of range.getClientRects()) {
                expect(rect.left).toBeGreaterThanOrEqual(box.left - 1);
                expect(rect.right).toBeLessThanOrEqual(box.right + 1);
              }
            }
          }
          expect(shell.scrollWidth).toBeLessThanOrEqual(width + 1);
          for (const control of host.querySelectorAll("bk-input-text, bk-input-date, bk-select, bk-button")) {
            if (control.closest("[hidden]")) continue;
            const box = control.getBoundingClientRect();
            if (!box.width || !box.height) continue;
            expect(box.left, `${name}: ${control.textContent || control.getAttribute("label")}`).toBeGreaterThanOrEqual(-1);
            expect(box.right, `${name}: ${control.textContent || control.getAttribute("label")}`).toBeLessThanOrEqual(width + 1);
          }
        });
      }
    }
  }
});
