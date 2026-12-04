import { afterEach, describe, expect, it } from "vitest";
import "./bk-page-hero.js";
import "./bk-page-section.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-alert.js";
import "./bk-prose.js";
import "./bk-stack.js";
import "./bk-text.js";
import type { BkPageSection } from "./bk-page-section.js";
import { applyPalette } from "../palettes.js";
import { contrast, parseColor, type Rgba } from "../internal/color/oklch.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "1600px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("bk-page-section")) await (el as BkPageSection).updateComplete;
  return host;
}
const inner = (el: Element) => el.shadowRoot!.querySelector(".inner")!.getBoundingClientRect();

describe("bk-page-section", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("runs edge to edge and holds its content in its width, padding on top of it", async () => {
    const host = await mount(`<bk-page-section style="--bk-page-section-width-default: 800px; --bk-page-section-padding-inline: 20px">x</bk-page-section>`);
    const s = host.querySelector("bk-page-section")!;
    expect(s.getBoundingClientRect().width).toBe(1600);
    expect(inner(s).width).toBe(840);
    expect(inner(s).left).toBe(380);
  });

  for (const w of [1440, 480]) {
    it(`width="prose": the alert ends where the prose lines end, at ${w}px`, async () => {
      const host = await mount(`<bk-page-hero width="prose" heading="Terms">x</bk-page-hero><bk-page-section width="prose" heading="Terms"><bk-stack><bk-alert>A notice about the terms.</bk-alert><bk-prose><p>${"A long line of text that wraps over many lines in the reading column. ".repeat(12)}</p></bk-prose></bk-stack></bk-page-section>`);
      host.style.width = `${w}px`;
      const hero = host.querySelector("bk-page-hero")!;
      const s = host.querySelector("bk-page-section")!;
      const alert = host.querySelector("bk-alert")!, prose = host.querySelector("bk-prose")!;
      await (hero as unknown as { updateComplete: Promise<boolean> }).updateComplete;
      const p = prose.shadowRoot!.querySelector("p")!;
      const alertRect = alert.getBoundingClientRect();
      expect(Math.abs(alertRect.right - p.getBoundingClientRect().right)).toBeLessThanOrEqual(1);
      expect(Math.abs(inner(hero).left - inner(s).left)).toBeLessThanOrEqual(1);
      expect(Math.abs(inner(hero).right - inner(s).right)).toBeLessThanOrEqual(1);
    });
  }

  it('layout="split": the head is a column of about one third at the start, the content fills the end column', async () => {
    const host = await mount(`<bk-page-section layout="split" heading="Why teams switch" description="Three reasons." style="--bk-page-section-width-default: 1200px; --bk-page-section-padding-inline: 24px; --bk-page-section-split-gap: 30px"><div id="c">content</div></bk-page-section>`);
    const s = host.querySelector("bk-page-section")!;
    const head = s.shadowRoot!.querySelector(".head")!.getBoundingClientRect();
    const content = host.querySelector("#c")!.getBoundingClientRect();
    const box = inner(s);
    expect(head.left).toBe(box.left + 24);
    expect(head.width).toBe(390);
    expect(content.left).toBe(head.right + 30);
    expect(content.right).toBe(box.right - 24);
    expect(content.top).toBe(head.top);
  });

  it('layout="split": below the breakpoint the head stands above the content', async () => {
    const host = await mount(`<bk-page-section layout="split" heading="Why teams switch" style="--bk-page-section-padding-inline: 16px"><div id="c">content</div></bk-page-section>`);
    host.style.width = "390px";
    const s = host.querySelector("bk-page-section")!;
    const head = s.shadowRoot!.querySelector(".head")!.getBoundingClientRect();
    const content = host.querySelector("#c")!.getBoundingClientRect();
    expect(head.width).toBe(358);
    expect(content.width).toBe(358);
    expect(content.left).toBe(head.left);
    expect(content.top).toBeGreaterThan(head.bottom);
  });

  it('layout="split" keeps the heading: a heading of the level with the text of the section', async () => {
    const host = await mount(`<bk-page-section layout="split" level="3" heading="Questions">x</bk-page-section>`);
    const h = host.querySelector("bk-page-section")!.shadowRoot!.querySelector("[part=heading]")!;
    expect(h.getAttribute("role")).toBe("heading");
    expect(h.getAttribute("aria-level")).toBe("3");
    expect(h.textContent!.trim()).toBe("Questions");
  });

  it("sections of the same width line up; full runs edge to edge", async () => {
    const host = await mount(`<bk-page-section width="wide" layer="sunken">a</bk-page-section><bk-page-section width="wide">b</bk-page-section><bk-page-section width="full">c</bk-page-section>`);
    const [a, b, c] = [...host.querySelectorAll("bk-page-section")];
    expect(inner(a).left).toBe(inner(b).left);
    expect(inner(c).width).toBe(1600);
    expect(getComputedStyle(a).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(b).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("sticky stays at the top below --bk-shell-app-sticky-top, on the sticky layer", async () => {
    const host = await mount(`<div style="--bk-shell-app-sticky-top: 40px"><bk-page-section sticky>tabs</bk-page-section><bk-page-section>content</bk-page-section></div>`);
    const [sticky, plain] = [...host.querySelectorAll("bk-page-section")];
    const css = getComputedStyle(sticky);
    expect(css.position).toBe("sticky");
    expect(css.top).toBe("40px");
    expect(css.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(parseFloat(css.borderBottomWidth)).toBeGreaterThan(0);
    const band = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector(".band")!);
    expect(parseFloat(band(sticky).paddingTop)).toBeLessThan(parseFloat(band(plain).paddingTop));
    expect(getComputedStyle(plain).position).toBe("static");
  });
  it("has no head by itself; heading, description, eyebrow and actions make one over the content", async () => {
    const host = await mount(`<bk-page-section>plain</bk-page-section>
      <bk-page-section heading="Online in four steps." description="No build servers to set up." level="1">
        <span slot="eyebrow">How it works</span><a slot="actions" href="#">All steps</a><div id="content">content</div></bk-page-section>`);
    const [plain, full] = [...host.querySelectorAll("bk-page-section")];
    await new Promise((r) => requestAnimationFrame(r));
    await (full as BkPageSection).updateComplete;
    const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
    expect(part(plain, "head").hidden).toBe(true);
    expect(part(full, "head").hidden).toBe(false);
    const heading = part(full, "heading");
    expect(heading.getAttribute("role")).toBe("heading");
    expect(heading.getAttribute("aria-level")).toBe("1");
    expect(heading.textContent).toContain("Online in four steps.");
    expect(part(full, "description").textContent).toContain("No build servers");
    // The head stands over the content, the actions at the end of its row.
    const content = full.querySelector("#content")!.getBoundingClientRect();
    expect(part(full, "head").getBoundingClientRect().bottom).toBeLessThan(content.top);
    expect(Math.round(part(full, "actions").getBoundingClientRect().right)).toBe(Math.round(content.right));
  });

  it("puts an aside beside the content, keeps the content width, and stacks it where it does not fit", async () => {
    const host = await mount(`<bk-page-section width="narrow" style="--bk-width-narrow: 600px; --bk-page-section-aside-width: 200px; --bk-page-section-aside-gap: 40px">
      <nav slot="aside">Parts</nav><p style="height: 2000px">Text</p></bk-page-section>`);
    const el = host.querySelector("bk-page-section")!;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const aside = el.shadowRoot!.querySelector<HTMLElement>("[part='aside']")!;
    const text = host.querySelector("p")!.getBoundingClientRect();
    expect(aside.hidden).toBe(false);
    expect(Math.round(text.width)).toBe(600);
    expect(aside.getBoundingClientRect().right).toBeLessThanOrEqual(text.left);
    expect(getComputedStyle(el.shadowRoot!.querySelector("slot[name='aside']")!).position).toBe("sticky");
    host.style.width = "500px";
    expect(host.querySelector("nav")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(host.querySelector("p")!.getBoundingClientRect().top);
  });

  it("a wide section with an aside keeps the aside beside the content where the room is less than the section width", async () => {
    const host = await mount(`<bk-page-section style="--bk-width-narrow: 600px; --bk-page-section-aside-width: 200px; --bk-page-section-aside-gap: 40px">
      <nav slot="aside">Inputs</nav><p style="height: 2000px">Results</p></bk-page-section>`);
    host.style.width = "1000px";
    const el = host.querySelector("bk-page-section")!;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const nav = host.querySelector("nav")!.getBoundingClientRect(), p = host.querySelector("p")!.getBoundingClientRect();
    expect(nav.right).toBeLessThanOrEqual(p.left);
    // One row: the aside does not stand above the content.
    expect(nav.bottom).toBeGreaterThan(p.top);
  });

  it("with an aside outset of 0px, the aside and the content share the width and line up with a band of the same width", async () => {
    const vars = "--bk-width-wide: 1000px; --bk-width-narrow: 400px; --bk-page-section-aside-width: 200px; --bk-page-section-aside-gap: 40px";
    const host = await mount(`<div style="${vars}"><bk-page-section width="wide" heading="Plain"><p id="plain">Plain</p></bk-page-section>
      <bk-page-section width="wide" heading="Tool" style="--bk-page-section-aside-outset: 0px"><nav slot="aside">Inputs</nav><p id="tool" style="height: 2000px">Results</p></bk-page-section>
      <bk-page-section width="wide" heading="Default"><nav slot="aside">Inputs</nav><p id="def">Results</p></bk-page-section></div>`);
    const [plain, tool, def] = [...host.querySelectorAll<BkPageSection>("bk-page-section")];
    await new Promise((r) => setTimeout(r, 0));
    for (const el of [plain, tool, def]) await el.updateComplete;
    const box = (sel: string) => host.querySelector(sel)!.getBoundingClientRect();
    const heading = (el: Element) => el.shadowRoot!.querySelector("[part='heading']")!.getBoundingClientRect();
    const p = box("#plain"), toolText = box("#tool"), aside = tool.querySelector("nav")!.getBoundingClientRect();
    expect(Math.abs(heading(tool).left - heading(plain).left)).toBeLessThanOrEqual(1);
    expect(Math.abs(aside.left - p.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(toolText.right - p.right)).toBeLessThanOrEqual(1);
    expect(Math.round(aside.width)).toBe(200);
    expect(Math.round(toolText.width)).toBe(1000 - 200 - 40);
    expect(getComputedStyle(tool.shadowRoot!.querySelector("slot[name='aside']")!).position).toBe("sticky");
    // Default: the content keeps the width, and the box grows by the aside and the gap.
    expect(Math.round(box("#def").width)).toBe(1000);
    expect(Math.round(inner(def).width - inner(plain).width)).toBe(240);
    // Where both do not fit, the aside goes above the content.
    host.style.width = "600px";
    expect(tool.querySelector("nav")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(box("#tool").top);
  });

  it("does not join a hidden section before it: the first band of the view that shows keeps its space", async () => {
    const host = await mount(`<bk-page-section id="a" hidden><p>View A</p></bk-page-section><bk-page-section id="b"><p>View B</p></bk-page-section>`);
    const b = host.querySelector<BkPageSection>("#b")!;
    await new Promise((r) => setTimeout(r, 0));
    await b.updateComplete;
    const band = () => b.shadowRoot!.querySelector(".band")!;
    expect(band().classList.contains("joined")).toBe(false);
    host.querySelector("#a")!.removeAttribute("hidden");
    await new Promise((r) => setTimeout(r, 0));
    await b.updateComplete;
    expect(band().classList.contains("joined")).toBe(true);
  });

  it("puts the trail at the same place, whatever the width and padding of the section", async () => {
    const host = await mount(`<bk-page-section style="--bk-page-section-padding-block: 80px"><nav slot="breadcrumbs">Trail</nav><p>Text</p></bk-page-section>
      <bk-page-section width="narrow"><nav slot="breadcrumbs">Trail</nav><p>Text</p></bk-page-section>`);
    await new Promise((r) => setTimeout(r, 0));
    const [a, b] = [...host.querySelectorAll("bk-page-section")];
    await a.updateComplete; await b.updateComplete;
    const [na, nb] = [...host.querySelectorAll("nav")].map((n) => n.getBoundingClientRect());
    expect(Math.round(na.left)).toBe(Math.round(nb.left));
    expect(Math.round(na.top - a.getBoundingClientRect().top)).toBe(Math.round(nb.top - b.getBoundingClientRect().top));
  });

  it("has no aside column without an aside", async () => {
    const host = await mount(`<bk-page-section><p>Text</p></bk-page-section>`);
    expect(host.querySelector("bk-page-section")!.shadowRoot!.querySelector<HTMLElement>("[part='aside']")!.hidden).toBe(true);
  });

  it("makes a band a scope whose text keeps its contrast, in both themes and with a palette", async () => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (v: string): Rgba => {
      const parsed = parseColor(v);
      if (parsed) return parsed;
      ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = v; ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255, a / 255];
    };
    const fails: string[] = [];
    for (const palette of [undefined, "fiery-ocean", "olive", "summer-fields"] as const)
      for (const theme of ["light", "dark"])
        for (const band of ["ink", "canvas", "accent", "accent-2", "accent-3"])
          for (const variant of ["solid", "soft"]) {
            const host = await mount(`<div data-theme="${theme}"><bk-page-section band="${band}" variant="${variant}">
              <span class="t" style="color: var(--bk-text)">a</span><span class="m" style="color: var(--bk-text-muted)">b</span><span class="l" style="color: var(--bk-accent-text)">c</span></bk-page-section></div>`);
            const root = host.firstElementChild as HTMLElement;
            if (palette) applyPalette(palette, root);
            const el = host.querySelector("bk-page-section")!;
            await el.updateComplete;
            expect(el.hasAttribute("data-bk-scope")).toBe(true);
            const bg = rgba(getComputedStyle(el).backgroundColor);
            for (const cls of ["t", "m", "l"]) {
              const ratio = contrast(rgba(getComputedStyle(host.querySelector(`.${cls}`)!).color), bg);
              if (ratio < 4.5) fails.push(`${palette ?? "default"} ${theme} ${band} ${variant} .${cls}: ${ratio.toFixed(2)}`);
            }
            host.remove();
          }
    expect(fails, fails.join("\n")).toEqual([]);
  });

  it("removes the scope it added when the band goes", async () => {
    const host = await mount(`<bk-page-section band="ink"></bk-page-section>`);
    const el = host.querySelector("bk-page-section")!;
    expect(el.hasAttribute("data-bk-scope")).toBe(true);
    el.band = undefined;
    await el.updateComplete;
    expect(el.hasAttribute("data-bk-scope")).toBe(false);
  });

  it("drops the space above a section that follows one on the same background", async () => {
    const host = await mount(`<bk-page-section id="a" layer="raised">A</bk-page-section>
      <bk-page-section id="b" layer="raised">B</bk-page-section>
      <bk-page-section id="c">C</bk-page-section>
      <bk-page-section id="d" layer="base">D</bk-page-section>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    expect(pad("a")).not.toBe("0px");
    expect(pad("b")).toBe("0px");
    expect(pad("c")).not.toBe("0px");
    // base is the page: the same background as no layer.
    expect(pad("d")).toBe("0px");
  });

  it("gives the space back when the section before changes its background", async () => {
    const host = await mount(`<bk-page-section id="a" layer="raised">A</bk-page-section><bk-page-section id="b" layer="raised">B</bk-page-section>`);
    const a = host.querySelector<BkPageSection>("#a")!;
    const b = host.querySelector<BkPageSection>("#b")!;
    const pad = () => getComputedStyle(b.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    expect(pad()).toBe("0px");
    a.layer = "sunken";
    await a.updateComplete;
    await b.updateComplete;
    expect(pad()).not.toBe("0px");
  });

  it("keeps the space of a section after a line", async () => {
    const host = await mount(`<div style="--bk-page-section-border: 1px solid"><bk-page-section>A</bk-page-section><bk-page-section id="b">B</bk-page-section></div>`);
    const b = host.querySelector<BkPageSection>("#b")!;
    expect(getComputedStyle(b.shadowRoot!.querySelector(".band")!).paddingBlockStart).not.toBe("0px");
  });

  it("keeps the space of a section after a section with its own padding (a flush picture)", async () => {
    const host = await mount(`<bk-page-section style="--bk-page-section-padding-block: 0">A</bk-page-section><bk-page-section id="b">B</bk-page-section>`);
    const b = host.querySelector<BkPageSection>("#b")!;
    expect(getComputedStyle(b.shadowRoot!.querySelector(".band")!).paddingBlockStart).not.toBe("0px");
  });

  it("keeps the space of a sticky section", async () => {
    const host = await mount(`<bk-page-section>A</bk-page-section><bk-page-section id="b" sticky>B</bk-page-section>`);
    const b = host.querySelector<BkPageSection>("#b")!;
    expect(getComputedStyle(b.shadowRoot!.querySelector(".band")!).paddingBlockStart).not.toBe("0px");
  });

  it("sets the space above and below with size, and the padding token wins", async () => {
    const host = await mount(`<div style="--bk-space-section: 48px; --bk-space-6: 24px">
      <bk-page-section id="sm" size="sm" layer="sunken">A</bk-page-section>
      <bk-page-section id="md">B</bk-page-section>
      <bk-page-section id="lg" size="lg" layer="sunken">C</bk-page-section>
      <bk-page-section id="own" size="sm" style="--bk-page-section-padding-block: 10px">D</bk-page-section></div>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockEnd;
    expect(pad("sm")).toBe("24px");
    expect(pad("md")).toBe("48px");
    expect(pad("lg")).toBe("72px");
    expect(pad("own")).toBe("10px");
  });

  it("scales the section space with --bk-section-scale", async () => {
    const host = await mount(`<div data-bk-scope style="--bk-section-scale: 1.5; --bk-space-scale: 1"><bk-page-section>A</bk-page-section></div>`);
    const band = host.querySelector("bk-page-section")!.shadowRoot!.querySelector(".band")!;
    expect(getComputedStyle(band).paddingBlockEnd).toBe("72px");
  });

  it("joins a hero on the same background, and not a hero with a background of its own", async () => {
    const host = await mount(`<bk-page-hero heading="Hero"></bk-page-hero><bk-page-section id="a">A</bk-page-section>
      <bk-page-hero heading="Hero" style="--bk-page-hero-bg: red"></bk-page-hero><bk-page-section id="b">B</bk-page-section>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    expect(pad("a")).toBe("0px");
    expect(pad("b")).not.toBe("0px");
  });

  it("keeps a clear space above the head of a joined section", async () => {
    const host = await mount(`<div style="--bk-space-section: 48px; --bk-space-6: 24px; --bk-page-section-gap: 32px">
      <bk-page-section size="sm">A</bk-page-section><bk-page-section id="b" heading="After a short band">B</bk-page-section>
      <bk-page-section id="c" heading="After a section band">C</bk-page-section></div>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    // 1.5 × the gap (48px): 24px below the short band, 24px above the head.
    expect(pad("b")).toBe("24px");
    // 48px below the section before: nothing to add.
    expect(pad("c")).toBe("0px");
  });

  it("puts the aside at the end with aside-position, and above the content where it does not fit", async () => {
    const host = await mount(`<bk-page-section width="narrow" aside-position="end" style="--bk-width-narrow: 600px; --bk-page-section-aside-width: 200px; --bk-page-section-aside-gap: 40px">
      <nav slot="aside">Parts</nav><p style="height: 2000px">Text</p></bk-page-section>`);
    const el = host.querySelector("bk-page-section")!;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const nav = () => host.querySelector("nav")!.getBoundingClientRect();
    const text = () => host.querySelector("p")!.getBoundingClientRect();
    expect(Math.round(text().width)).toBe(600);
    expect(nav().left).toBeGreaterThanOrEqual(text().right);
    host.style.width = "500px";
    expect(nav().bottom).toBeLessThanOrEqual(text().top);
  });
  describe("align", () => {
    const buttons = Array.from({ length: 9 }, (_, i) => `<bk-button>Category ${i}</bk-button>`).join("");
    const markup = (attrs = "", dir = "") => `<div ${dir ? `dir="${dir}"` : ""}><bk-page-section ${attrs} width="narrow" heading="Title" description="Intro"><bk-text>Short text</bk-text><bk-cluster>${buttons}</bk-cluster></bk-page-section></div>`;
    const rows = (host: Element) => {
      const kids = [...host.querySelectorAll("bk-cluster > bk-button")].map((b) => b.getBoundingClientRect());
      const map = new Map<number, DOMRect[]>();
      for (const r of kids) map.set(Math.round(r.top), [...(map.get(Math.round(r.top)) ?? []), r]);
      return [...map.values()];
    };

    it("defaults to start: the rows start at the edge", async () => {
      const host = await mount(markup());
      const s = host.querySelector("bk-page-section")!;
      expect(s.align).toBe("start");
      expect(getComputedStyle(host.querySelector("bk-cluster")!).justifyContent).toBe("normal");
      const rs = rows(host);
      expect(rs.length).toBeGreaterThan(1);
      const edge = host.querySelector("bk-cluster")!.getBoundingClientRect().left;
      expect(Math.abs(rs[0][0].left - edge)).toBeLessThanOrEqual(1);
    });

    it("centres the text and every wrapped row of a cluster within 1px", async () => {
      const host = await mount(markup(`align="center"`));
      const cluster = host.querySelector("bk-cluster")!.getBoundingClientRect();
      const mid = cluster.left + cluster.width / 2;
      const rs = rows(host);
      expect(rs.length).toBeGreaterThan(1);
      for (const row of rs) {
        const left = Math.min(...row.map((r) => r.left)), right = Math.max(...row.map((r) => r.right));
        expect(Math.abs((left + right) / 2 - mid)).toBeLessThanOrEqual(1);
      }
      const s = host.querySelector("bk-page-section")!;
      expect(getComputedStyle(s).textAlign).toBe("center");
      expect(getComputedStyle(host.querySelector("bk-text")!).textAlign).toBe("center");
      const heading = s.shadowRoot!.querySelector(".heading")!.getBoundingClientRect();
      expect(Math.abs(heading.left + heading.width / 2 - 800)).toBeLessThanOrEqual(1);
    });

    it("centres right to left too", async () => {
      const host = await mount(markup(`align="center"`, "rtl"));
      const cluster = host.querySelector("bk-cluster")!.getBoundingClientRect();
      const mid = cluster.left + cluster.width / 2;
      for (const row of rows(host)) {
        const left = Math.min(...row.map((r) => r.left)), right = Math.max(...row.map((r) => r.right));
        expect(Math.abs((left + right) / 2 - mid)).toBeLessThanOrEqual(1);
      }
    });
  });
});
