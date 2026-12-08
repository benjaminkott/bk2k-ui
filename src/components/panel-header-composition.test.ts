import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-panel.js";
import "./bk-button.js";
import type { BkPanel } from "./bk-panel.js";

afterEach(() => { document.body.innerHTML = ""; });
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const box = (el: Element) => el.getBoundingClientRect();
const heading = "Änderungen für die Zusammenarbeit im gesamten Projektteam";
const description = "Prüfen Sie die Dokumente und die Rückmeldungen aller Beteiligten vor der Veröffentlichung.";

async function mount(width: number, theme = "light", dir = "ltr") {
  await page.viewport(width, 1200);
  const host = document.createElement("div");
  host.dataset.theme = theme;
  host.dir = dir;
  host.lang = "de";
  host.innerHTML = `<bk-panel heading="${heading}" description="${description}" collapsible>
    <bk-button slot="actions" size="sm">Vorschau öffnen</bk-button>
    <bk-button slot="actions" size="sm">Änderungen überprüfen</bk-button>
    <p>Die aktuelle Fassung ist zur Prüfung bereit.</p>
    <bk-button slot="footer">Änderungen speichern</bk-button>
  </bk-panel>`;
  document.body.append(host);
  await settled();
  return host.querySelector<BkPanel>("bk-panel")!;
}

function fullText(el: Element) {
  expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
  const range = document.createRange();
  range.selectNodeContents(el);
  const bounds = box(el);
  for (const rect of range.getClientRects()) {
    expect(rect.left).toBeGreaterThanOrEqual(bounds.left - 1);
    expect(rect.right).toBeLessThanOrEqual(bounds.right + 1);
    expect(rect.top).toBeGreaterThanOrEqual(bounds.top - 1);
    expect(rect.bottom).toBeLessThanOrEqual(bounds.bottom + 1);
  }
}

describe("panel header composition", () => {
  for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) for (const dir of ["ltr", "rtl"]) {
    it(`keeps titles, actions and body visible at ${width}px (${theme}, ${dir})`, async () => {
      const panel = await mount(width, theme, dir);
      const header = part(panel, "header");
      fullText(part(panel, "heading"));
      fullText(part(panel, "description"));
      expect(getComputedStyle(part(panel, "heading")).textOverflow).not.toBe("ellipsis");
      const controls = [...panel.querySelectorAll('bk-button[slot="actions"]'), part(panel, "toggle")];
      for (let i = 0; i < controls.length; i++) {
        const rect = box(controls[i]);
        if (controls[i].textContent?.trim()) fullText(controls[i]);
        expect(rect.left).toBeGreaterThanOrEqual(box(header).left);
        expect(rect.right).toBeLessThanOrEqual(box(header).right);
        expect(rect.bottom).toBeLessThanOrEqual(box(header).bottom);
        for (const other of controls.slice(0, i)) {
          const b = box(other);
          expect(Math.min(rect.right, b.right) - Math.max(rect.left, b.left) <= 1
            || Math.min(rect.bottom, b.bottom) - Math.max(rect.top, b.top) <= 1).toBe(true);
        }
      }
      expect(box(part(panel, "body")).top).toBeGreaterThanOrEqual(box(header).bottom);
      if (width === 390) expect(box(part(panel, "actions")).top).toBeGreaterThanOrEqual(box(part(panel, "description")).bottom);
    });
  }

  it("reflows on a width change and preserves collapse and expansion", async () => {
    const panel = await mount(1280);
    const host = panel.parentElement!;
    host.style.width = "240px";
    await settled();
    fullText(part(panel, "heading"));
    fullText(part(panel, "description"));
    expect(box(part(panel, "toggle")).top).toBeCloseTo(box(part(panel, "actions")).top, 0);
    const narrowHeight = box(part(panel, "header")).height;
    part(panel, "toggle").click();
    await settled();
    expect(panel.collapsed).toBe(true);
    expect(box(part(panel, "body")).height).toBe(0);
    part(panel, "toggle").click();
    await settled();
    expect(panel.collapsed).toBe(false);
    fullText(part(panel, "heading"));
    host.style.width = "1000px";
    await settled();
    expect(box(part(panel, "header")).height).toBeLessThan(narrowHeight);
  });
});
