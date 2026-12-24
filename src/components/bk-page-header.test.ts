import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./bk-page-header.js";
import type { BkPageHeader } from "./bk-page-header.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "800px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector<BkPageHeader>("bk-page-header")!;
  await el.updateComplete;
  return el;
}
const box = (el: Element) => el.getBoundingClientRect();
const mid = (r: DOMRect) => r.top + r.height / 2;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-page-header", () => {
  it("a heading alone sits on the middle of the start visual", async () => {
    const el = await mount(`<bk-page-header heading="History"><bk-icon-tile slot="start" icon="history"></bk-icon-tile></bk-page-header>`);
    const tile = box(el.querySelector("bk-icon-tile")!);
    const heading = box(el.shadowRoot!.querySelector("[part=heading]")!);
    expect(Math.abs(mid(tile) - mid(heading))).toBeLessThanOrEqual(1);
  });

  it("with a description the start visual sits on the middle of the heading, the description lines up with it", async () => {
    const el = await mount(`<bk-page-header heading="Usage" description="${"A long description that runs over several lines. ".repeat(6)}">
      <bk-icon-tile slot="start" icon="monitoring"></bk-icon-tile></bk-page-header>`);
    const tile = box(el.querySelector("bk-icon-tile")!);
    const heading = box(el.shadowRoot!.querySelector("[part=heading]")!);
    const desc = box(el.shadowRoot!.querySelector("[part=description]")!);
    expect(Math.abs(mid(tile) - mid(heading))).toBeLessThanOrEqual(1);
    expect(Math.abs(desc.left - heading.left)).toBeLessThanOrEqual(1);
    expect(desc.top).toBeGreaterThanOrEqual(tile.bottom - 1);
  });

  it("with an eyebrow the start visual sits on the heading, not on the eyebrow", async () => {
    const el = await mount(`<bk-page-header eyebrow="Reports" heading="Usage" description="Last 30 days">
      <bk-icon-tile slot="start" icon="monitoring"></bk-icon-tile></bk-page-header>`);
    const tile = box(el.querySelector("bk-icon-tile")!);
    const heading = box(el.shadowRoot!.querySelector("[part=heading]")!);
    expect(Math.abs(mid(tile) - mid(heading))).toBeLessThanOrEqual(1);
  });

  it("wide actions move below a description instead of squeezing it", async () => {
    // The actions leave the titles 336px: more than a heading needs (320px), less than the description keeps (400px here).
    const el = await mount(`<bk-page-header style="--bk-page-header-min-measure: 400px" heading="Usage" description="${"A long description that runs over several lines. ".repeat(6)}">
      <bk-button slot="actions" style="width: 440px">Actions</bk-button></bk-page-header>`);
    const desc = box(el.shadowRoot!.querySelector(".desc")!);
    const acts = box(el.shadowRoot!.querySelector(".actions")!);
    expect(acts.top).toBeGreaterThanOrEqual(desc.bottom);
  });

  it("actions stay beside a heading without a description", async () => {
    const actions = Array.from({ length: 4 }, (_, i) => `<bk-button slot="actions">Action ${i}</bk-button>`).join("");
    const el = await mount(`<bk-page-header heading="History">${actions}</bk-page-header>`);
    const heading = box(el.shadowRoot!.querySelector("[part=heading]")!);
    const acts = box(el.shadowRoot!.querySelector(".actions")!);
    expect(acts.top).toBeLessThan(heading.bottom);
  });

  it("on a phone the actions stay beside a heading alone while both fit, else they move below it", async () => {
    const el = await mount(`<bk-page-header heading="Overview"><bk-button slot="actions" icon="more-horiz" label="More"></bk-button></bk-page-header>`);
    el.style.width = "358px";
    const at = async () => { await new Promise((r) => requestAnimationFrame(r)); return { heading: box(el.shadowRoot!.querySelector("[part=heading]")!), acts: box(el.shadowRoot!.querySelector(".actions")!) }; };
    const beside = await at();
    expect(Math.abs(mid(beside.acts) - mid(beside.heading))).toBeLessThanOrEqual(1);
    expect(Math.abs(beside.acts.right - box(el).right)).toBeLessThanOrEqual(1);
    el.heading = "The overview of a model with a long name";
    await el.updateComplete;
    const below = await at();
    expect(below.acts.top).toBeGreaterThanOrEqual(below.heading.bottom);
  });

  it("a short description keeps the actions beside it", async () => {
    const el = await mount(`<bk-page-header style="--bk-page-header-min-measure: 400px" heading="Artifacts" description="Newest first.">
      <bk-button slot="actions" style="width: 440px">Actions</bk-button></bk-page-header>`);
    const heading = box(el.shadowRoot!.querySelector("[part=heading]")!);
    const acts = box(el.shadowRoot!.querySelector(".actions")!);
    expect(acts.top).toBeLessThan(heading.bottom);
  });
});

describe("bk-page-header snap", () => {
  it("sets collapsed and fires toggle when it scrolls out of view, without a scroll listener", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-page-header heading="Orders" snap></bk-page-header><div style="height:3000px"></div>`;
    document.body.append(host);
    const el = host.querySelector("bk-page-header") as BkPageHeader;
    await el.updateComplete;
    const states: string[] = [];
    el.addEventListener("toggle", (e) => states.push((e as ToggleEvent).newState));
    window.scrollTo(0, 1500);
    await new Promise((r) => setTimeout(r, 150));
    expect(el.collapsed).toBe(true);
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 150));
    expect(el.collapsed).toBe(false);
    expect(states).toEqual(["closed", "open"]);
    expect(el.headingText).toBe("Orders");
    host.remove();
  });

  it("does nothing without snap", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-page-header heading="Orders"></bk-page-header><div style="height:3000px"></div>`;
    document.body.append(host);
    const el = host.querySelector("bk-page-header") as BkPageHeader;
    await el.updateComplete;
    window.scrollTo(0, 1500);
    await new Promise((r) => setTimeout(r, 150));
    expect(el.collapsed).toBe(false);
    window.scrollTo(0, 0);
    host.remove();
  });

  it("a long word in the heading breaks with a hyphen in the language of the page; the knob turns it off", async () => {
    const el = await mount(`<bk-page-header lang="de" heading="Datenschutzerklärung"></bk-page-header>`);
    const heading = el.shadowRoot!.querySelector<HTMLElement>("[part=heading]")!;
    expect(getComputedStyle(heading).hyphens).toBe("auto");
    el.style.setProperty("--bk-hyphens-heading", "manual");
    expect(getComputedStyle(heading).hyphens).toBe("manual");
  });

  it("a soft hyphen in a long word is the only place where the heading breaks it", async () => {
    const el = await mount(`<bk-page-header lang="de" heading="Datenschutz\u00ADerklärung" style="width: 360px; --bk-page-header-heading-size: 36px"></bk-page-header>`);
    const heading = el.shadowRoot!.querySelector<HTMLElement>("[part=heading]")!;
    const text = [...heading.childNodes].find((n): n is Text => n instanceof Text && n.data.includes("Daten"))!;
    const shy = text.data.indexOf("\u00AD");
    const rects = (start: number, end: number) => {
      const r = document.createRange();
      r.setStart(text, start);
      r.setEnd(text, end);
      return [...r.getClientRects()].filter((b) => b.width > 0);
    };
    // "Datenschutz" and the hyphen fill the first line; "erklärung" is one piece at the start of the second line.
    // (The range of the second part also reports the hyphen that the break inserts at the end of the first line.)
    const first = rects(0, shy), second = rects(shy + 1, text.data.length);
    expect(first).toHaveLength(1);
    const word = second.at(-1)!;
    expect(word.top).toBeGreaterThan(first[0].top);
    expect(word.left).toBe(first[0].left);
    expect(second.slice(0, -1).every((b) => b.top === first[0].top && b.width < 36 / 2)).toBe(true);
  });

  it("the tokens with the suffix -page size only the start of a page; a header of level 2 keeps its own sizes", async () => {
    const host = document.createElement("div");
    host.style.cssText = "--bk-page-header-heading-size-page: 36px; --bk-page-header-description-size-page: 18px; --bk-page-header-padding-page: 0 0 8px; --bk-page-header-title-gap-page: 12px";
    host.innerHTML = `<bk-page-header heading="Page" description="Intro"></bk-page-header><bk-page-header level="2" heading="Part" description="About the part"></bk-page-header>`;
    document.body.append(host);
    const [page, part] = [...host.querySelectorAll<BkPageHeader>("bk-page-header")];
    await Promise.all([page.updateComplete, part.updateComplete]);
    const css = (el: BkPageHeader, sel: string) => getComputedStyle(el.shadowRoot!.querySelector(sel)!);
    expect(css(page, "[part=heading]").fontSize).toBe("36px");
    expect(css(page, "[part=description]").fontSize).toBe("18px");
    expect(css(page, "[part=base]").paddingBottom).toBe("8px");
    expect(css(page, ".lead").rowGap).toBe("12px");
    expect(css(part, "[part=heading]").fontSize).not.toBe("36px");
    expect(css(part, "[part=description]").fontSize).not.toBe("18px");
    expect(css(part, "[part=base]").paddingBottom).toBe("0px");
    expect(css(part, ".lead").rowGap).not.toBe("12px");
    // The plain token sizes every level.
    host.style.setProperty("--bk-page-header-description-size", "13px");
    expect(css(part, "[part=description]").fontSize).toBe("13px");
    expect(css(page, "[part=description]").fontSize).toBe("18px");
  });
});

