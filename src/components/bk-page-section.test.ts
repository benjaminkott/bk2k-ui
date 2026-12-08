import { afterEach, describe, expect, it } from "vitest";
import "./bk-page-hero.js";
import "./bk-page-section.js";
import { settled } from "../testing.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-alert.js";
import "./bk-prose.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-feature.js";
import "./bk-stat.js";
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

const scoped = (el: Element) => (el as unknown as { internals: ElementInternals }).internals.states.has("bk-scope");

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

  it("divider draws a line of 1px at the bottom of the band, and no line without the attribute", async () => {
    const host = await mount(`<bk-page-section divider>a</bk-page-section><bk-page-section>b</bk-page-section><bk-page-section divider sticky>c</bk-page-section>`);
    const [line, plain, sticky] = [...host.querySelectorAll("bk-page-section")].map((e) => getComputedStyle(e));
    expect(line.borderBottomWidth).toBe("1px");
    expect(line.borderBottomStyle).toBe("solid");
    expect(line.borderTopWidth).toBe("0px");
    expect(plain.borderBottomWidth).toBe("0px");
    expect(sticky.borderBottomWidth).toBe("1px");
    expect(sticky.position).toBe("sticky");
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
            expect(scoped(el)).toBe(true);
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
    expect(scoped(el)).toBe(true);
    expect(el.getAttributeNames()).toEqual(["band"]);
    el.band = undefined;
    await el.updateComplete;
    expect(scoped(el)).toBe(false);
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

  it("reads the reflected band and an overridden background before settling a join", async () => {
    const host = await mount(`<bk-page-section id="a">A</bk-page-section><bk-page-section id="b">B</bk-page-section>`);
    const a = host.querySelector<BkPageSection>("#a")!;
    const b = host.querySelector<BkPageSection>("#b")!;
    const joined = () => b.shadowRoot!.querySelector(".band")!.classList.contains("joined");
    a.band = "accent";
    b.band = "accent";
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect(joined()).toBe(true);
    a.style.setProperty("--bk-page-section-bg", "var(--bk-layer-raised-bg)");
    a.requestUpdate();
    await a.updateComplete;
    await b.updateComplete;
    expect(joined()).toBe(false);
    a.style.removeProperty("--bk-page-section-bg");
    a.requestUpdate();
    await a.updateComplete;
    await b.updateComplete;
    expect(joined()).toBe(true);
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

  it("a sticky band after a band on the same background is its toolbar: it moves up to the head gap", async () => {
    const host = await mount(`<div style="--bk-space-section: 48px; --bk-space-2: 8px; --bk-page-section-gap: 24px">
      <bk-page-section id="a"><p id="pa" style="margin:0">A</p></bk-page-section>
      <bk-page-section id="bar" sticky><p id="pb" style="margin:0">B</p></bk-page-section>
      <bk-page-section id="c"><p style="margin:0">C</p></bk-page-section>
      <bk-page-section id="own" sticky layer="raised"><p id="po" style="margin:0">D</p></bk-page-section></div>`);
    await settled();
    const r = (id: string) => host.querySelector(`#${id}`)!.getBoundingClientRect();
    expect(r("pb").top - r("pa").bottom).toBeCloseTo(24, 0);
    // A sticky band with a background of its own stands apart: it keeps both spaces.
    expect(getComputedStyle(host.querySelector("#own")!).marginBlockStart).toBe("0px");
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
    // A scale above 1 grows with the width (6cqi): a wide page gets the whole scale, a phone keeps the base step.
    const host = await mount(`<div style="container-type: inline-size; width: 1400px"><div data-bk-scope style="--bk-section-scale: 1.5; --bk-space-scale: 1"><bk-page-section>A</bk-page-section></div></div>
      <div style="container-type: inline-size; width: 390px"><div data-bk-scope style="--bk-section-scale: 1.5; --bk-space-scale: 1"><bk-page-section>B</bk-page-section></div></div>`);
    const [wide, phone] = [...host.querySelectorAll("bk-page-section")].map((el) => getComputedStyle(el.shadowRoot!.querySelector(".band")!).paddingBlockEnd);
    expect(wide).toBe("72px");
    expect(phone).toBe("48px");
  });

  it("joins a hero on the same background, and not a hero with a background of its own", async () => {
    const host = await mount(`<bk-page-hero heading="Hero"></bk-page-hero><bk-page-section id="a">A</bk-page-section>
      <bk-page-hero heading="Hero" style="--bk-page-hero-bg: red"></bk-page-hero><bk-page-section id="b">B</bk-page-section>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    expect(pad("a")).toBe("0px");
    expect(pad("b")).not.toBe("0px");
  });

  it("keeps the full space above the head of a joined section: two topics read as two bands", async () => {
    const host = await mount(`<div style="--bk-space-section: 48px; --bk-space-6: 24px; --bk-page-section-gap: 32px">
      <bk-page-section size="sm">A</bk-page-section><bk-page-section id="b" heading="After a short band">B</bk-page-section>
      <bk-page-section id="c" heading="After a section band">C</bk-page-section><bk-page-section id="d">D</bk-page-section></div>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    // A head: its own section space above it, as on another background.
    expect(pad("b")).toBe("48px");
    expect(pad("c")).toBe("48px");
    // No head: the section continues the one before it.
    expect(pad("d")).toBe("0px");
  });

  it("ends a section of only a head at its head: the same space above and below", async () => {
    const host = await mount(`<bk-page-section align="center" heading="Start now" style="--bk-space-section: 48px">
      <bk-button slot="actions">Start</bk-button></bk-page-section>`);
    const el = host.querySelector("bk-page-section")!;
    const band = el.shadowRoot!.querySelector(".band")!.getBoundingClientRect();
    const head = el.shadowRoot!.querySelector(".head")!.getBoundingClientRect();
    expect(Math.round(head.top - band.top)).toBe(48);
    expect(Math.round(band.bottom - head.bottom)).toBe(48);
  });

  it("gives a small joined section the space of a group above its head", async () => {
    const host = await mount(`<div style="--bk-space-6: 24px; --bk-page-section-gap: 32px">
      <bk-page-section size="sm" heading="Needs you">A</bk-page-section><bk-page-section id="b" size="sm" heading="Running">B</bk-page-section></div>`);
    // 1.5 × 32px from the content before it: 24px below the group before, 24px above the head.
    expect(getComputedStyle(host.querySelector("#b")!.shadowRoot!.querySelector(".band")!).paddingBlockStart).toBe("24px");
  });

  it("measures the space between the content of a section and the heading of the next one on the same background", async () => {
    const markup = (style = "") => `<div style="--bk-space-section: 48px; --bk-space-8: 32px; ${style}">
      <bk-page-section layout="split" heading="Reasons"><p style="margin: 0">Content</p></bk-page-section>
      <bk-page-section heading="Next topic"><p style="margin: 0">More</p></bk-page-section></div>`;
    const gap = (host: Element) => {
      // The end of the content of the first band: the taller one of the head column and the content column.
      const content = host.querySelector("bk-page-section")!.shadowRoot!.querySelector(".layout")!.getBoundingClientRect();
      const heading = host.querySelectorAll("bk-page-section")[1].shadowRoot!.querySelector(".heading")!.getBoundingClientRect();
      return heading.top - content.bottom;
    };
    // The full section space below the first band and above the second one.
    expect(gap(await mount(markup()))).toBe(96);
    document.body.innerHTML = "";
    // The token sets a smaller space, counted from the content before it.
    expect(gap(await mount(markup("--bk-page-section-joined-space: 48px")))).toBe(48);
  });

  it("joined-space counts from the content before it", async () => {
    const host = await mount(`<div style="--bk-space-section: 48px; --bk-space-6: 24px; --bk-page-section-joined-space: 48px">
      <bk-page-section size="sm">A</bk-page-section><bk-page-section id="b" heading="After a short band">B</bk-page-section>
      <bk-page-section id="c" heading="After a section band">C</bk-page-section></div>`);
    const pad = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!.shadowRoot!.querySelector(".band")!).paddingBlockStart;
    // 48px: 24px below the short band, 24px above the head.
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

  describe("the reading ramp", () => {
    // A band of a site as Examples/Marketing has it: a scope root with the knobs of the reading ramp, in a container.
    const band = (width: number, knobs = "--bk-text-scale: 1.143; --bk-type-fluid: 1") => mount(`<div style="container-type: inline-size; width: ${width}px">
      <bk-page-section data-bk-scope style="${knobs}" heading="Everything around the pay run" description="The tasks before and after the pay run are in the same place.">
        <bk-feature heading="Time off">Employees ask for leave in the app.</bk-feature>
        <bk-stat size="xl" value="72" label="less time"></bk-stat>
      </bk-page-section></div>`);
    const size = (el: Element) => getComputedStyle(el).fontSize;
    const sizes = (host: Element) => {
      const s = host.querySelector("bk-page-section")!;
      const f = host.querySelector("bk-feature")!;
      const stat = host.querySelector("bk-stat")!;
      const token = (name: string) => {
        const probe = document.createElement("span");
        probe.style.fontSize = `var(${name})`;
        s.append(probe);
        const v = getComputedStyle(probe).fontSize;
        probe.remove();
        return v;
      };
      return {
        heading: size(s.shadowRoot!.querySelector(".heading")!),
        description: size(s.shadowRoot!.querySelector(".description")!),
        featureHeading: size(f.shadowRoot!.querySelector("[part=heading]")!),
        featureBody: size(f.shadowRoot!.querySelector("[part=body]")!),
        stat: size(stat.shadowRoot!.querySelector(".value")!),
        display: token("--bk-type-display"),
        h1: token("--bk-type-h1"),
        small: token("--bk-type-small"),
      };
    };

    it("keeps the ramp of the app without the knobs", async () => {
      expect(sizes(await band(1280, ""))).toEqual({
        heading: "24px", description: "16px", featureHeading: "16px", featureBody: "14px", stat: "80px", display: "40px", h1: "30px", small: "13px",
      });
    });

    it("scales the whole ramp in whole pixels, and the large headings grow with the width up to a cap", async () => {
      expect(sizes(await band(1280))).toEqual({
        heading: "37px", description: "18px", featureHeading: "18px", featureBody: "16px", stat: "91px", display: "59px", h1: "46px", small: "15px",
      });
      document.body.innerHTML = "";
      expect(sizes(await band(1920))).toMatchObject({ heading: "40px", display: "59px", stat: "91px" });
      document.body.innerHTML = "";
      // On a phone the headings keep the smallest size of the ramp.
      expect(sizes(await band(375))).toMatchObject({ heading: "27px", display: "46px", featureBody: "16px" });
    });

    it("a knob on an element that is not a scope root does not change the ramp", async () => {
      const host = await mount(`<div style="--bk-text-scale: 1.143; --bk-type-body: 20px"><bk-feature heading="A">Text</bk-feature></div>`);
      const f = host.querySelector("bk-feature")!;
      // The register reaches the feature; the knob needs a scope root.
      expect(size(f.shadowRoot!.querySelector("[part=body]")!)).toBe("20px");
      expect(size(f.shadowRoot!.querySelector("[part=heading]")!)).toBe("16px");
    });

    it("measures the head in the size of the heading: a larger heading keeps its words per line", async () => {
      const lines = (host: Element) => {
        const h = host.querySelector("bk-page-section")!.shadowRoot!.querySelector(".heading")!;
        return Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight));
      };
      const heading = "Run your next pay run with Paylark and keep the final say";
      const at = (knobs: string) => mount(`<div style="container-type: inline-size; width: 1920px"><bk-page-section data-bk-scope style="${knobs}" heading="${heading}">x</bk-page-section></div>`);
      const small = lines(await at(""));
      document.body.innerHTML = "";
      const large = lines(await at("--bk-text-scale: 1.143; --bk-type-fluid: 1"));
      expect(small).toBe(2);
      expect(large).toBe(small);
    });
  });
});
