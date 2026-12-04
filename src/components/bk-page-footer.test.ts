import { afterEach, describe, expect, it } from "vitest";
import "./bk-link.js";
import "./bk-page-footer.js";
import "./bk-page-footer-column.js";
import "./bk-page-section.js";
import "./bk-shell-app.js";
import type { BkPageFooter } from "./bk-page-footer.js";

const markup = `<bk-page-footer>
  <a slot="brand" href="#">Backoffice</a>
  <bk-page-footer-column heading="Product"><bk-link variant="quiet" href="#">Features</bk-link><a href="#">Pricing</a></bk-page-footer-column>
  <bk-page-footer-column heading="Company"><bk-link variant="quiet" href="#">About</bk-link></bk-page-footer-column>
  <bk-page-footer-column heading="Help"><bk-link variant="quiet" href="#">Contact</bk-link></bk-page-footer-column>
  <span slot="legal" id="copy">© 2026 Backoffice</span>
  <span slot="notes" id="note">Prices include VAT.</span>
  <bk-link slot="legal-end" id="privacy" variant="quiet" href="#">Privacy</bk-link>
</bk-page-footer>`;

async function mount(html: string, width = 1280) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = html;
  document.body.append(host);
  const footer = host.querySelector("bk-page-footer") as BkPageFooter;
  await footer.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
  await footer.updateComplete;
  for (const c of host.querySelectorAll("bk-page-footer-column")) await c.updateComplete;
  return { host, footer };
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const box = (el: Element) => el.getBoundingClientRect();

describe("bk-page-footer", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows the regions that have content and hides the others", async () => {
    const { footer } = await mount(markup);
    expect(part(footer, "brand").hidden).toBe(false);
    expect(part(footer, "columns").hidden).toBe(false);
    expect(part(footer, "legal").hidden).toBe(false);
    const { footer: bare } = await mount(`<bk-page-footer><span slot="legal">© 2026</span></bk-page-footer>`);
    expect(part(bare, "top").hidden).toBe(true);
    expect(part(bare, "notes").hidden).toBe(true);
    expect(getComputedStyle(part(bare, "legal")).borderTopStyle).toBe("none");
  });

  it("each column is a navigation named by its heading; the legal links are a named navigation", async () => {
    const { host, footer } = await mount(markup);
    const column = host.querySelector("bk-page-footer-column")!;
    const nav = part(column, "base");
    expect(nav.localName).toBe("nav");
    const heading = column.shadowRoot!.getElementById(nav.getAttribute("aria-labelledby")!)!;
    expect(heading.textContent).toBe("Product");
    expect(heading.getAttribute("role")).toBe("heading");
    expect(heading.getAttribute("aria-level")).toBe("2");
    const legal = part(footer, "legal-end");
    expect(legal.localName).toBe("nav");
    expect(legal.getAttribute("aria-label")).toBe("Legal");
    footer.legalLabel = "Legal information";
    await footer.updateComplete;
    expect(legal.getAttribute("aria-label")).toBe("Legal information");
  });

  it("names the legal navigation in German", async () => {
    const { footer } = await mount(markup.replace("<bk-page-footer>", `<bk-page-footer lang="de">`));
    expect(part(footer, "legal-end").getAttribute("aria-label")).toBe("Rechtliches");
  });

  it("puts the copyright at the start, the notes after it and the legal links at the end of one row", async () => {
    const { host, footer } = await mount(markup);
    const [copy, note, privacy] = ["#copy", "#note", "#privacy"].map((s) => box(host.querySelector(s)!));
    const inner = box(part(footer, "inner"));
    expect(copy.left).toBeLessThan(note.left);
    expect(note.left).toBeLessThan(privacy.left);
    expect(Math.abs(copy.top + copy.height / 2 - (privacy.top + privacy.height / 2))).toBeLessThan(2);
    const pad = parseFloat(getComputedStyle(part(footer, "inner")).paddingRight);
    expect(Math.round(inner.right - pad - privacy.right)).toBe(0);
  });

  it("stacks on a narrow width: the brand on its own row, two columns, then copyright, notes and legal links", async () => {
    const { host, footer } = await mount(markup, 390);
    const brand = box(part(footer, "brand"));
    const columns = [...host.querySelectorAll("bk-page-footer-column")].map(box);
    expect(columns[0].top).toBeGreaterThan(brand.bottom);
    expect(columns[0].top).toBe(columns[1].top);
    expect(columns[2].top).toBeGreaterThan(columns[0].bottom);
    expect(columns[2].left).toBe(columns[0].left);
    const [copy, note, privacy] = ["#copy", "#note", "#privacy"].map((s) => box(host.querySelector(s)!));
    expect(note.top).toBeGreaterThanOrEqual(copy.bottom);
    expect(privacy.top).toBeGreaterThanOrEqual(note.bottom);
    expect(privacy.left).toBe(copy.left);
    const { host: tiny } = await mount(markup, 240);
    const [a, b] = [...tiny.querySelectorAll("bk-page-footer-column")].map(box);
    expect(b.top).toBeGreaterThan(a.bottom);
  });

  it("lines up with a bk-page-section of the same width", async () => {
    for (const width of ["narrow", "default", "wide"]) {
      const { host, footer } = await mount(`<bk-page-section width="${width}">x</bk-page-section>${markup.replace("<bk-page-footer>", `<bk-page-footer width="${width}">`)}`, 1600);
      const section = host.querySelector("bk-page-section")!;
      await section.updateComplete;
      const a = box(section.shadowRoot!.querySelector(".inner")!);
      const b = box(part(footer, "inner"));
      expect([b.left, b.width]).toEqual([a.left, a.width]);
      document.body.innerHTML = "";
    }
  });

  it("takes the footer line and the page padding in the footer of bk-shell-app", async () => {
    const { host, footer } = await mount(`<bk-shell-app><bk-page-section>x</bk-page-section>${markup.replace("<bk-page-footer>", `<bk-page-footer slot="footer">`)}</bk-shell-app>`);
    await host.querySelector("bk-shell-app")!.updateComplete;
    const section = host.querySelector("bk-page-section")!;
    const css = getComputedStyle(footer);
    expect(parseFloat(css.borderTopWidth)).toBeGreaterThan(0);
    expect(css.paddingLeft).toBe("0px");
    expect(box(part(footer, "inner")).left).toBe(box(section.shadowRoot!.querySelector(".inner")!).left);
  });
});
