import { afterEach, describe, expect, it } from "vitest";
import { cdp, userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-surface.js";
import type { BkCard } from "./bk-card.js";
import { mount } from "../charts/test-utils.js";
import { toggle } from "../testing.js";

afterEach(() => (document.body.innerHTML = ""));
const part = (el: BkCard, name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`) as HTMLElement;
const img = `<img slot="media" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'/%3E">`;

describe("bk-card", () => {
  it("focus() goes to the link of a card with href; without href only a tabindex takes the focus", async () => {
    const el = await mount<BkCard>(`<bk-card href="#a" heading="Plan"></bk-card>`, "bk-card");
    el.focus();
    expect(document.activeElement).toBe(el);
    expect(el.shadowRoot!.activeElement).toBe(part(el, "link"));
    const plain = await mount<BkCard>(`<bk-card heading="Plan"></bk-card>`, "bk-card");
    plain.focus();
    expect(document.activeElement).not.toBe(plain);
    plain.tabIndex = -1;
    plain.focus();
    expect(document.activeElement).toBe(plain);
  });

  it("padding none frees the body only: the heading and the footer keep the padding of the card", async () => {
    const el = await mount<BkCard>(`<bk-card padding="none" heading="All years"><div class="t">Table</div><span slot="footer">Sum</span></bk-card>`, "bk-card");
    const card = el.getBoundingClientRect();
    const heading = el.shadowRoot!.querySelector("[part=heading]")!.getBoundingClientRect();
    const body = el.querySelector(".t")!.getBoundingClientRect();
    const footer = el.querySelector("[slot=footer]")!.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(el.shadowRoot!.querySelector("[part=header]")!).paddingInlineStart);
    expect(pad).toBeGreaterThan(8);
    expect(heading.left - card.left).toBeGreaterThanOrEqual(pad);
    expect(heading.top - card.top).toBeGreaterThanOrEqual(pad);
    expect(footer.left - card.left).toBeGreaterThanOrEqual(pad);
    expect(Math.round(body.left - card.left)).toBeLessThanOrEqual(1);
    expect(Math.round(card.right - body.right)).toBeLessThanOrEqual(1);
  });

  it("padding none: the first and the last column of a table line up with the heading", async () => {
    await import("./bk-table.js");
    const el = await mount<BkCard>(`<bk-card padding="none" heading="All years"><bk-table><table><thead><tr><th>Year</th><th>Salary</th></tr></thead>
      <tbody><tr><td>2024</td><td>4,200</td></tr></tbody></table></bk-table></bk-card>`, "bk-card");
    const heading = el.shadowRoot!.querySelector("[part=heading]")!.getBoundingClientRect();
    const first = el.querySelector("td")!;
    const text = document.createRange();
    text.selectNodeContents(first);
    expect(Math.round(text.getBoundingClientRect().left)).toBe(Math.round(heading.left));
  });

  it("gives a heading in the header slot the card's heading type", async () => {
    const el = await mount<BkCard>(`<bk-card heading="Plain">Body</bk-card>`, "bk-card");
    const own = await mount<BkCard>(`<bk-card><h2 slot="header">Rich <b>title</b></h2>Body</bk-card>`, "bk-card");
    const built = getComputedStyle(el.shadowRoot!.querySelector(".heading")!), h2 = getComputedStyle(own.querySelector("h2")!);
    for (const p of ["fontSize", "fontWeight", "lineHeight", "marginTop"] as const) expect(h2[p]).toBe(built[p]);
  });

  it("puts the description directly under the heading and describes the link with it", async () => {
    const el = await mount<BkCard>(`<bk-card href="#" heading="Storage" description="Shared by all projects">Body</bk-card>`, "bk-card");
    const desc = part(el, "description");
    expect(desc.textContent).toBe("Shared by all projects");
    const heading = part(el, "heading").getBoundingClientRect(), line = desc.getBoundingClientRect();
    expect(line.top - heading.bottom).toBeGreaterThanOrEqual(0);
    expect(line.top - heading.bottom).toBeLessThanOrEqual(4);
    expect(line.bottom).toBeLessThanOrEqual(part(el, "body").getBoundingClientRect().top);
    expect(part(el, "link").getAttribute("aria-describedby")).toBe(desc.id);
    const rich = await mount<BkCard>(`<bk-card description="Hidden"><h3 slot="header">Rich</h3>Body</bk-card>`, "bk-card");
    expect(part(rich, "description")).toBeNull();
  });

  it("puts a start visual before the heading, on its line, and hides the region without one", async () => {
    const el = await mount<BkCard>(`<bk-card heading="Display"><bk-icon slot="start" name="palette"></bk-icon>Body</bk-card>`, "bk-card");
    const start = part(el, "start");
    expect(start.hidden).toBe(false);
    const icon = el.querySelector("bk-icon")!.getBoundingClientRect();
    const heading = part(el, "heading").getBoundingClientRect();
    expect(icon.right).toBeLessThanOrEqual(heading.left);
    expect(Math.abs(icon.top + icon.height / 2 - (heading.top + heading.height / 2))).toBeLessThan(2);
    const plain = await mount<BkCard>(`<bk-card heading="Plain">Body</bk-card>`, "bk-card");
    expect(part(plain, "start").hidden).toBe(true);
  });

  it("reads one padding token per size, so a theme value for md leaves sm alone", async () => {
    const md = await mount<BkCard>(`<bk-card style="--bk-card-padding: 10px; --bk-card-padding-sm: 6px">Body</bk-card>`, "bk-card");
    expect(getComputedStyle(md.shadowRoot!.querySelector(".inner")!).paddingTop).toBe("10px");
    const sm = await mount<BkCard>(`<bk-card padding="sm" style="--bk-card-padding: 10px; --bk-card-padding-sm: 6px">Body</bk-card>`, "bk-card");
    expect(getComputedStyle(sm.shadowRoot!.querySelector(".inner")!).paddingTop).toBe("6px");
  });

  it("hides the media region without media and sizes it with media-ratio", async () => {
    const plain = await mount<BkCard>(`<bk-card media-ratio="1">Body</bk-card>`, "bk-card");
    expect(part(plain, "media").hidden).toBe(true);
    const el = await mount<BkCard>(`<bk-card media-ratio="2/1" style="width: 300px">${img}Body</bk-card>`, "bk-card");
    const media = part(el, "media");
    expect(media.hidden).toBe(false);
    expect(Math.round(media.getBoundingClientRect().height)).toBe(149);
  });

  it("shows one border: a surface in the media has none of its own and fills the region", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="2/1" style="width: 300px"><bk-surface slot="media" tone="accent" radius="none"><bk-surface>Tile</bk-surface></bk-surface>Body</bk-card>`, "bk-card");
    const [surface, tile] = el.querySelectorAll("bk-surface");
    expect(getComputedStyle(surface).borderTopWidth).toBe("0px");
    expect(getComputedStyle(surface).boxShadow).toBe("none");
    expect(getComputedStyle(tile).borderTopWidth).toBe("1px");
    expect(surface.getBoundingClientRect().height).toBeCloseTo(part(el, "media").getBoundingClientRect().height, 1);
  });

  it("places the overlays in the top corners of the media", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="2/1" style="width: 300px">${img}
      <span slot="media-start">A</span><span slot="media-end">B</span>Body</bk-card>`, "bk-card");
    const media = part(el, "media").getBoundingClientRect();
    const start = part(el, "media-start").getBoundingClientRect();
    const end = part(el, "media-end").getBoundingClientRect();
    expect(start.left).toBeGreaterThan(media.left);
    expect(start.left - media.left).toBeLessThan(20);
    expect(media.right - end.right).toBeLessThan(20);
    expect(start.top - media.top).toBeLessThan(20);
  });

  it("the actions go under the heading before the heading gets narrower than its minimum", async () => {
    const wide = await mount<BkCard>(`<bk-card style="width: 480px"><h3 slot="header">Project</h3>
      <button slot="actions" style="width: 200px">Continue</button>Body</bk-card>`, "bk-card");
    const top = (el: Element) => el.getBoundingClientRect().top;
    const part = (c: BkCard, cls: string) => c.shadowRoot!.querySelector(`.${cls}`)!;
    expect(Math.abs(top(part(wide, "actions")) - top(part(wide, "titles")))).toBeLessThan(8);
    document.body.innerHTML = "";
    const narrow = await mount<BkCard>(`<bk-card style="width: 300px"><h3 slot="header">Project</h3>
      <button slot="actions" style="width: 240px">Continue</button>Body</bk-card>`, "bk-card");
    const titles = part(narrow, "titles").getBoundingClientRect();
    const actions = part(narrow, "actions").getBoundingClientRect();
    expect(actions.top).toBeGreaterThanOrEqual(titles.bottom);
    expect(titles.width).toBeGreaterThan(90);
    expect(Math.abs(actions.right - titles.right)).toBeLessThan(1);
  });

  it("puts the eyebrow row above the header", async () => {
    const el = await mount<BkCard>(`<bk-card heading="Add Storybook"><span slot="eyebrow">backoffice · ~/projects/backoffice</span>Body</bk-card>`, "bk-card");
    expect(part(el, "eyebrow").hidden).toBe(false);
    expect(el.querySelector("[slot=eyebrow]")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(part(el, "heading").getBoundingClientRect().top);
    const plain = await mount<BkCard>(`<bk-card heading="Plain">Body</bk-card>`, "bk-card");
    expect(part(plain, "eyebrow").hidden).toBe(true);
  });

  it("an action with data-reveal shows on hover and focus and keeps its room; a click on its icon opens the card", async () => {
    const el = await mount<BkCard>(`<bk-card href="#open" heading="Add Storybook" style="--bk-duration-fast: 0ms">
      <bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>Body</bk-card>`, "bk-card");
    const arrow = el.querySelector("bk-icon")!;
    await userEvent.unhover(el);
    expect(getComputedStyle(arrow).opacity).toBe("0");
    expect(arrow.getBoundingClientRect().width).toBeGreaterThan(0);
    await userEvent.hover(el);
    expect(getComputedStyle(arrow).opacity).toBe("1");
    const r = arrow.getBoundingClientRect();
    expect(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)).not.toBe(arrow);
  });

  it("in a linked card, a decorative icon and the empty area of the actions and the footer let a click through to the link; a button keeps it", async () => {
    const el = await mount<BkCard>(`<bk-card href="#open" heading="Team" style="max-inline-size: 20rem">
      <bk-icon slot="actions" name="edit"></bk-icon>Body<bk-button slot="footer" size="sm">Invite</bk-button></bk-card>`, "bk-card");
    const hit = (x: number, y: number) => el.shadowRoot!.elementFromPoint(x, y);
    const icon = el.querySelector("bk-icon")!.getBoundingClientRect();
    expect(hit(icon.left + icon.width / 2, icon.top + icon.height / 2)?.matches("a.cover")).toBe(true);
    const actions = el.shadowRoot!.querySelector<HTMLElement>("[part=actions]")!.getBoundingClientRect();
    expect(hit(actions.left + 1, actions.top + 1)?.matches("a.cover")).toBe(true);
    const footer = el.shadowRoot!.querySelector<HTMLElement>("[part=footer]")!.getBoundingClientRect();
    const button = el.querySelector("bk-button")!;
    const b = button.getBoundingClientRect();
    expect(hit(footer.left + 2, footer.top + footer.height / 2)?.matches("a.cover")).toBe(true);
    expect(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)).toBe(button);
  });

  it("a card with a set height stays inside its host, also when the CSS of the app makes boxes content-box", async () => {
    const reset = document.createElement("style");
    reset.textContent = "*, *::before, *::after { box-sizing: content-box; }";
    document.head.append(reset);
    try {
      const el = await mount<BkCard>(`<bk-card href="#" heading="Tall" style="block-size: 300px">Body</bk-card>`, "bk-card");
      const card = el.shadowRoot!.querySelector(".card")!;
      expect(card.getBoundingClientRect().height).toBe(el.getBoundingClientRect().height);
    } finally { reset.remove(); }
  });

  it("--bk-card-ring shows a ring at rest; a selected card shows its own ring instead", async () => {
    const el = await mount<BkCard>(`<bk-card heading="Ring" style="--bk-card-ring: linear-gradient(red, blue)">Body</bk-card>`, "bk-card");
    const ring = getComputedStyle(el, "::before");
    expect(ring.backgroundImage).toContain("linear-gradient");
    expect(ring.borderRadius).toBe(getComputedStyle(el).borderRadius);
    expect(getComputedStyle(el, "::after").content).toBe("none");
    el.selected = true;
    await el.updateComplete;
    expect(getComputedStyle(el, "::before").display).toBe("none");
    const plain = await mount<BkCard>(`<bk-card heading="Plain">Body</bk-card>`, "bk-card");
    expect(getComputedStyle(plain, "::before").backgroundImage).toBe("none");
  });

  it("a link card moves up and shows a gradient ring on hover; the tokens change or switch off both; a selected card does neither", async () => {
    const el = await mount<BkCard>(`<bk-card href="#open" heading="Lift" style="--bk-duration: 0ms; --bk-card-lift-hover: 2px;
      --bk-card-ring-hover: linear-gradient(red, blue)">Body</bk-card>`, "bk-card");
    const card = el.shadowRoot!.querySelector(".card")!;
    const ring = getComputedStyle(el, "::after");
    await userEvent.unhover(el);
    expect(getComputedStyle(card).translate).toBe("none");
    expect(ring.opacity).toBe("0");
    expect(ring.backgroundImage).toContain("linear-gradient");
    await userEvent.hover(el);
    expect(getComputedStyle(card).translate).toBe("0px -2px");
    expect(ring.opacity).toBe("1");
    expect(ring.translate).toBe("0px -2px");
    const plain = await mount<BkCard>(`<bk-card href="#plain" heading="Plain" style="--bk-duration: 0ms">Body</bk-card>`, "bk-card");
    await userEvent.hover(plain);
    expect(getComputedStyle(plain.shadowRoot!.querySelector(".card")!).translate).toBe("0px -2px");
    expect(getComputedStyle(plain, "::after").backgroundImage).toContain("linear-gradient");
    expect(getComputedStyle(plain, "::after").opacity).toBe("1");
    const off = await mount<BkCard>(`<bk-card href="#off" heading="Off" style="--bk-duration: 0ms; --bk-card-lift-hover: 0px; --bk-card-ring-hover: none">Body</bk-card>`, "bk-card");
    await userEvent.hover(off);
    expect(getComputedStyle(off.shadowRoot!.querySelector(".card")!).translate).toBe("0px");
    expect(getComputedStyle(off, "::after").backgroundImage).toBe("none");
    const chosen = await mount<BkCard>(`<bk-card href="#chosen" selected heading="Chosen" style="--bk-duration: 0ms">Body</bk-card>`, "bk-card");
    await userEvent.hover(chosen);
    expect(getComputedStyle(chosen.shadowRoot!.querySelector(".card")!).translate).toBe("none");
    expect(getComputedStyle(chosen, "::after").opacity).toBe("0");
  });

  it("a ring is a surface behind the card, which ends at the inner radius of its border; a transparent card shows no ring", async () => {
    const card = (tokens: string) => mount<BkCard>(`<bk-card href="#open" heading="Ring" style="--bk-duration: 0ms; --bk-card-border-hover: rgb(4, 5, 6); ${tokens}">Body</bk-card>`, "bk-card");
    const clip = (el: BkCard) => getComputedStyle(part(el, "base")).backgroundClip;
    const el = await card("");
    expect(getComputedStyle(el).isolation).toBe("isolate");
    expect(getComputedStyle(el, "::after").zIndex).toBe("-1");
    await userEvent.unhover(el);
    expect(clip(el)).toBe("border-box");
    await userEvent.hover(el);
    expect(clip(el)).toBe("padding-box");
    // The ring has the shadow: the shadow of the card would darken the ring below it.
    expect(getComputedStyle(part(el, "base")).boxShadow).toBe("none");
    expect(getComputedStyle(el, "::after").boxShadow).not.toBe("none");
    const rest = await card("--bk-card-ring: linear-gradient(red, blue)");
    expect(clip(rest)).toBe("padding-box");
    expect(getComputedStyle(part(rest, "base")).boxShadow).toBe("none");
    expect(getComputedStyle(rest, "::before").boxShadow).not.toBe("none");
    const none = await card("--bk-card-ring-hover: none");
    await userEvent.hover(none);
    expect(clip(none)).toBe("border-box");
    expect(getComputedStyle(part(none, "base")).boxShadow).not.toBe("none");
    const clear = await card("--bk-card-bg: transparent; --bk-card-ring: linear-gradient(red, blue)");
    await userEvent.hover(clear);
    expect(getComputedStyle(part(clear, "base")).borderTopColor).toBe("rgb(4, 5, 6)");
    for (const pseudo of ["::before", "::after"]) expect(getComputedStyle(clear, pseudo).display).toBe("none");
  });

  it("after hover the card covers the ring only when the ring is gone", async () => {
    const el = await mount<BkCard>(`<bk-card href="#open" heading="Fade" style="--bk-duration: 400ms">Body</bk-card><p id="beside">Beside the card</p>`, "bk-card");
    const base = getComputedStyle(part(el, "base")), ring = getComputedStyle(el, "::after");
    const beside = document.querySelector("#beside")!;
    await userEvent.hover(beside);
    await userEvent.hover(el);
    await expect.poll(() => ring.opacity).toBe("1");
    const seen: [number, string][] = [];
    // Vitest sends the action when something waits for it.
    const left = userEvent.hover(beside).then(() => undefined);
    for (const start = performance.now(); performance.now() - start < 3000;) {
      await new Promise((r) => requestAnimationFrame(r));
      seen.push([Number(ring.opacity), base.backgroundClip]);
      if (ring.opacity === "0") break;
    }
    await left;
    const fading = seen.filter(([opacity]) => opacity > 0.05 && opacity < 1);
    expect(fading.length).toBeGreaterThan(0);
    for (const [, clip] of fading) expect(clip).toBe("padding-box");
    await expect.poll(() => base.backgroundClip).toBe("border-box");
  });

  it("the lift on hover is a whole number of device pixels", async () => {
    const own = Object.getOwnPropertyDescriptor(window, "devicePixelRatio")!;
    try {
      for (const ratio of [1.1, 1.25, 1.5, 1.75]) {
        Object.defineProperty(window, "devicePixelRatio", { configurable: true, value: ratio });
        const el = await mount<BkCard>(`<bk-card href="#open" heading="Lift" style="--bk-duration: 0ms">Body</bk-card>`, "bk-card");
        await userEvent.unhover(el);
        await userEvent.hover(el);
        for (const style of [getComputedStyle(part(el, "base")), getComputedStyle(el, "::after")]) {
          const pixels = -parseFloat(style.translate.split(" ")[1]) * ratio;
          expect(pixels).toBeGreaterThan(1.9);
          expect(pixels).toBeCloseTo(Math.round(pixels), 2);
        }
      }
    } finally {
      Object.defineProperty(window, "devicePixelRatio", own);
    }
  });

  it("with reduced motion a link card stays in place on hover and still shows the ring", async () => {
    const session = cdp() as unknown as { send(method: string, params: object): Promise<unknown> };
    await session.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    try {
      const el = await mount<BkCard>(`<bk-card href="#open" heading="Still" style="--bk-duration: 0ms">Body</bk-card>`, "bk-card");
      await userEvent.hover(el);
      expect(getComputedStyle(el, "::after").opacity).toBe("1");
      expect(getComputedStyle(part(el, "base")).translate).toBe("none");
      expect(getComputedStyle(el, "::after").translate).toBe("none");
    } finally {
      await session.send("Emulation.setEmulatedMedia", { features: [] });
    }
  });

  it("a ring replaces the border; a ring of none and a selected card keep it", async () => {
    const clear = "rgba(0, 0, 0, 0)";
    const card = (attrs: string, tokens = "") => mount<BkCard>(`<bk-card heading="Ring" ${attrs} style="--bk-duration: 0ms; --bk-card-border: rgb(1, 2, 3);
      --bk-card-border-hover: rgb(4, 5, 6); --bk-card-selected-border: rgb(7, 8, 9); ${tokens}">Body</bk-card>`, "bk-card");
    const border = (el: BkCard) => getComputedStyle(part(el, "base")).borderTopColor;
    const rest = "--bk-card-ring: linear-gradient(red, blue)";
    // At rest.
    expect(border(await card(""))).toBe("rgb(1, 2, 3)");
    expect(border(await card("", "--bk-card-ring: none"))).toBe("rgb(1, 2, 3)");
    expect(border(await card("", rest))).toBe(clear);
    expect(border(await card(`tone="success"`, rest))).toBe(clear);
    expect(border(await card("selected", rest))).toBe("rgb(7, 8, 9)");
    // On hover.
    const hovered = async (attrs: string, tokens = "") => {
      const el = await card(`href="#open" ${attrs}`, tokens);
      await userEvent.unhover(el);
      const before = border(el);
      await userEvent.hover(el);
      return [before, border(el)];
    };
    expect(await hovered("")).toEqual(["rgb(1, 2, 3)", clear]);
    expect((await hovered(`tone="success"`))[1]).toBe(clear);
    expect(await hovered("", "--bk-card-ring-hover: none")).toEqual(["rgb(1, 2, 3)", "rgb(4, 5, 6)"]);
    expect(await hovered("", `--bk-card-ring-hover: none; ${rest}`)).toEqual([clear, clear]);
    expect(await hovered("selected")).toEqual(["rgb(7, 8, 9)", "rgb(7, 8, 9)"]);
  });

  it("an overlay item with data-reveal shows on hover and focus only; the others stay", async () => {
    const el = await mount<BkCard>(`<bk-card style="--bk-duration-fast: 0ms">${img}
      <span slot="media-end" id="keep">View</span><button slot="media-end" data-reveal>Delete</button>Body</bk-card>`, "bk-card");
    const opacity = (sel: string) => getComputedStyle(el.querySelector(sel)!).opacity;
    await userEvent.unhover(el);
    expect(opacity("#keep")).toBe("1");
    expect(opacity("button")).toBe("0");
    await userEvent.hover(el);
    expect(opacity("button")).toBe("1");
    await userEvent.unhover(el);
    expect(opacity("button")).toBe("0");
    el.querySelector("button")!.focus();
    expect(opacity("button")).toBe("1");
  });

  it("media runs a little into the border, so no background shows between them in a round corner", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="2/1">${img}Body</bk-card>`, "bk-card");
    const base = getComputedStyle(part(el, "base"));
    expect(base.overflow).toBe("clip");
    expect(base.getPropertyValue("overflow-clip-margin")).toBe("0.25px");
    const plain = await mount<BkCard>(`<bk-card>Body</bk-card>`, "bk-card");
    expect(getComputedStyle(part(plain, "base")).overflow).toBe("hidden");
  });

  it("the plate of the checkbox over the media has the same space on each side of the box", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="1" selectable heading="Harbour" style="width: 300px">${img}</bk-card>`, "bk-card");
    const check = part(el, "select") as HTMLElement & { updateComplete: Promise<boolean> };
    await check.updateComplete;
    const plate = check.getBoundingClientRect(), box = check.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    const space = [box.left - plate.left, box.top - plate.top, plate.right - box.right, plate.bottom - box.bottom];
    expect(space[0]).toBeGreaterThan(0);
    expect(space).toEqual([space[0], space[0], space[0], space[0]]);
  });

  it("a revealed item keeps its room: the visible items do not move, and it shows at the same place on each card", async () => {
    for (const slot of ["media-start", "media-end", "media-bottom-start", "media-bottom-end"]) for (const dir of ["ltr", "rtl"]) {
      const el = await mount<BkCard>(`<bk-card dir="${dir}" media-ratio="1" style="width: 300px; --bk-duration-fast: 0ms">${img}
        <span slot="${slot}" id="chip" style="inline-size: 40px; block-size: 20px"></span>
        <button slot="${slot}" data-reveal id="act" style="inline-size: 30px; block-size: 30px"></button>Body</bk-card><p id="beside">Beside</p>`, "bk-card");
      const box = (sel: string) => { const r = el.querySelector(sel)!.getBoundingClientRect(), card = el.getBoundingClientRect(); return [r.x - card.x, r.y - card.y, r.width, r.height]; };
      await userEvent.hover(document.querySelector("#beside")!);
      const before = box("#chip");
      await userEvent.hover(el);
      expect(getComputedStyle(el.querySelector("#act")!).opacity).toBe("1");
      expect(box("#chip"), `${slot} ${dir}`).toEqual(before);
      // The item has the same place in the corner on a card without the chip.
      const place = box("#act").slice(0, 2);
      if (!slot.endsWith("end")) continue;
      const alone = await mount<BkCard>(`<bk-card dir="${dir}" media-ratio="1" style="width: 300px">${img}
        <button slot="${slot}" data-reveal style="inline-size: 30px; block-size: 30px"></button>Body</bk-card>`, "bk-card");
      const other = alone.querySelector("button")!.getBoundingClientRect(), card = alone.getBoundingClientRect();
      expect([other.x - card.x, other.y - card.y], `${slot} ${dir}`).toEqual(place);
    }
  });

  it("a hidden revealed item takes no pointer; Tab reaches it and shows it", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="2/1" style="width: 300px; --bk-duration-fast: 0ms">${img}
      <button slot="media-end" id="star" data-reveal="false">Star</button><button slot="media-end" data-reveal id="del">Delete</button>Body</bk-card>`, "bk-card");
    await userEvent.unhover(el);
    const del = el.querySelector<HTMLElement>("#del")!;
    expect(getComputedStyle(del).pointerEvents).toBe("none");
    del.focus();
    expect(document.activeElement).toBe(del);
    expect(getComputedStyle(del).opacity).toBe("1");
    expect(getComputedStyle(del).pointerEvents).toBe("auto");
  });

  it("tints with tone and marks selected", async () => {
    const plain = await mount<BkCard>(`<bk-card>Body</bk-card>`, "bk-card");
    const tone = await mount<BkCard>(`<bk-card tone="success">Body</bk-card>`, "bk-card");
    const base = (el: BkCard) => getComputedStyle(part(el, "base"));
    expect(base(tone).backgroundImage).not.toBe("none");
    expect(base(tone).borderTopColor).not.toBe(base(plain).borderTopColor);
    const sel = await mount<BkCard>(`<bk-card selected>Body</bk-card>`, "bk-card");
    expect(base(sel).borderTopColor).not.toBe(base(plain).borderTopColor);
    expect(base(sel).boxShadow).not.toBe(base(plain).boxShadow);
  });

  it("with href a link covers the card; actions, footer and marked body parts stay clickable above it", async () => {
    const el = await mount<BkCard>(`<bk-card href="#s1" heading="Fix the tests" style="width:320px">
      <button slot="actions" class="act">Pin</button>
      <p class="text">Working on it</p>
      <ul data-card-control class="list"><li>one</li></ul>
      <button slot="footer" class="stop">Stop</button></bk-card>`, "bk-card");
    const link = part(el, "link") as HTMLAnchorElement;
    expect(link.localName).toBe("a");
    expect(link.getAttribute("href")).toBe("#s1");
    expect(link.getAttribute("aria-label")).toBe("Fix the tests");
    const hit = (sel: string) => {
      const r = el.querySelector(sel)!.getBoundingClientRect();
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)!;
      return at === el ? el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : at;
    };
    expect(hit(".text")).toBe(link);
    expect(hit(".act")).toBe(el.querySelector(".act"));
    expect(hit(".stop")).toBe(el.querySelector(".stop"));
    expect(el.querySelector(".list")!.contains(hit(".list li"))).toBe(true);
    // Tab reaches the link first, then the controls; label names the link.
    el.label = "Open the session";
    await el.updateComplete;
    expect(link.getAttribute("aria-label")).toBe("Open the session");
    link.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(el.querySelector(".act"));
  });

  it("draws a line over the footer with --bk-card-footer-divider", async () => {
    const el = await mount<BkCard>(`<bk-card style="--bk-card-footer-divider: 1px solid red">Body<span slot="footer">Foot</span></bk-card>`, "bk-card");
    expect(getComputedStyle(part(el, "footer"), "::before").borderTopWidth).toBe("1px");
  });

  it("a heading alone sits on the middle of a taller start visual", async () => {
    const el = await mount<BkCard>(`<bk-card heading="Costs"><bk-icon-tile slot="start" icon="payments"></bk-icon-tile>Body</bk-card>`, "bk-card");
    const tile = el.querySelector("bk-icon-tile")!.getBoundingClientRect();
    const heading = part(el, "heading").getBoundingClientRect();
    expect(Math.abs(tile.top + tile.height / 2 - (heading.top + heading.height / 2))).toBeLessThanOrEqual(1);
  });
  it("media-bottom-start, media-bottom-end and media-bottom sit at the bottom of the media; empty ones take no space", async () => {
    const el = await mount<BkCard>(`<bk-card media-ratio="2">${img}
      <span slot="media-bottom-start" id="bs">A</span><span slot="media-bottom-end" id="be">B</span>Body</bk-card>`, "bk-card");
    const media = part(el, "media").getBoundingClientRect();
    const bs = part(el, "media-bottom-start").getBoundingClientRect();
    const be = part(el, "media-bottom-end").getBoundingClientRect();
    expect(media.bottom - bs.bottom).toBeGreaterThan(0);
    expect(media.bottom - bs.bottom).toBeLessThan(16);
    expect(bs.left - media.left).toBeLessThan(16);
    expect(media.right - be.right).toBeLessThan(16);
    expect(part(el, "media-bottom").hidden).toBe(true);
    const strip = await mount<BkCard>(`<bk-card media-ratio="2">${img}<div slot="media-bottom">Name</div>Body</bk-card>`, "bk-card");
    const m = part(strip, "media").getBoundingClientRect();
    const r = part(strip, "media-bottom").getBoundingClientRect();
    expect([r.left, r.right, r.bottom]).toEqual([m.left, m.right, m.bottom]);
  });

  it("selectable: a named checkbox over the media sets selected and fires change", async () => {
    const el = await mount<BkCard>(`<bk-card selectable heading="Harbour">${img}Body</bk-card>`, "bk-card");
    const box = part(el, "select") as HTMLElement & { checked: boolean };
    expect(part(el, "media-start").contains(box)).toBe(true);
    expect(part(el, "media-start").hidden).toBe(false);
    expect(box.getAttribute("aria-label")).toBe("Select Harbour");
    let changes = 0, inputs = 0;
    el.addEventListener("change", () => changes++);
    el.addEventListener("input", () => inputs++);
    await toggle(box);
    await el.updateComplete;
    expect(el.selected).toBe(true);
    expect(el.hasAttribute("selected")).toBe(true);
    expect(changes).toBe(1);
    expect(inputs).toBe(0);
    el.selected = false;
    await el.updateComplete;
    expect(box.checked).toBe(false);
  });

  it("selectable without media: the checkbox sits at the start of the header row; select-label names it", async () => {
    const el = await mount<BkCard>(`<bk-card selectable select-label="Choose the plan" heading="Pro">Body</bk-card>`, "bk-card");
    const box = part(el, "select");
    expect(part(el, "header").contains(box)).toBe(true);
    expect(box.getAttribute("aria-label")).toBe("Choose the plan");
    expect(box.getBoundingClientRect().right).toBeLessThanOrEqual(part(el, "heading").getBoundingClientRect().left);
  });

  it("selectable with href: the checkbox lies above the link", async () => {
    const el = await mount<BkCard>(`<bk-card selectable href="#a" heading="Harbour">${img}Body</bk-card>`, "bk-card");
    const r = part(el, "select").getBoundingClientRect();
    const hit = el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    expect(hit?.closest?.("[part=select]") ?? (hit as Element | null)?.localName).toBeTruthy();
    expect(hit?.classList.contains("cover")).toBe(false);
  });

  describe("a start visual and rows", () => {
    const markup = (attrs = "") => `<bk-card heading="Plan" description="For small teams" ${attrs}>
      <bk-icon-tile slot="start" variant="outline" icon="bolt"></bk-icon-tile>
      <bk-item-group>
        <bk-item icon="check" description="Up to five people">Shared projects</bk-item>
        <bk-item icon="check">Comments</bk-item>
      </bk-item-group>
      <bk-button slot="footer">Choose</bk-button>
    </bk-card>`;
    const measure = async (attrs = "") => {
      await import("./bk-item-group.js");
      await import("./bk-button.js");
      const el = await mount<BkCard>(markup(attrs), "bk-card");
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await el.updateComplete;
      const card = el.getBoundingClientRect();
      const heading = part(el, "heading").getBoundingClientRect();
      const tile = el.querySelector("bk-icon-tile")!.getBoundingClientRect();
      const items = [...el.querySelectorAll("bk-item")];
      const rows = items.map((item) => {
        const title = item.shadowRoot!.querySelector("[part=title]")!.getBoundingClientRect();
        const icon = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
        return { text: title.left - card.left, icon: icon.left - card.left, iconCentre: icon.left + icon.width / 2 - card.left };
      });
      return { text: heading.left - card.left, tileCentre: tile.left + tile.width / 2 - card.left, rows };
    };

    it("lines up the text of the rows with the heading and centres their icons under the visual", async () => {
      const m = await measure();
      for (const row of m.rows) {
        expect(Math.abs(row.text - m.text)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(row.iconCentre - m.tileCentre)).toBeLessThanOrEqual(0.5);
        // Whole pixels: the icon and the text start on a pixel.
        expect(row.icon).toBe(Math.round(row.icon));
        expect(row.text).toBe(Math.round(row.text));
      }
    });

    it("lines up the rows with a large tile too", async () => {
      const m = await measure();
      const el = document.querySelector("bk-card")!;
      el.querySelector("bk-icon-tile")!.setAttribute("size", "lg");
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await el.updateComplete;
      const card = el.getBoundingClientRect();
      const tile = el.querySelector("bk-icon-tile")!.getBoundingClientRect();
      const heading = part(el, "heading").getBoundingClientRect();
      const item = el.querySelector("bk-item")!;
      const title = item.shadowRoot!.querySelector("[part=title]")!.getBoundingClientRect();
      const icon = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
      expect(heading.left - card.left).toBeGreaterThan(m.text);
      expect(Math.abs(title.left - heading.left)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(icon.left + icon.width / 2 - (tile.left + tile.width / 2))).toBeLessThanOrEqual(0.5);
    });

    it("keeps the rows of a card without a start visual as they are", async () => {
      await import("./bk-item-group.js");
      const el = await mount<BkCard>(`<bk-card heading="Plan"><bk-item-group><bk-item icon="check">Comments</bk-item></bk-item-group></bk-card>`, "bk-card");
      const item = el.querySelector("bk-item")!;
      const icon = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
      const title = item.shadowRoot!.querySelector("[part=title]")!.getBoundingClientRect();
      const heading = part(el, "heading").getBoundingClientRect();
      expect(Math.round(icon.left)).toBe(Math.round(heading.left));
      expect(Math.round(title.left - icon.right)).toBe(parseFloat(getComputedStyle(item.shadowRoot!.querySelector(".lead")!).columnGap));
      expect(getComputedStyle(item.shadowRoot!.querySelector(".lead")!).columnGap).toBe("12px");
    });

    it("does not pass the column into a card inside the card", async () => {
      await import("./bk-item-group.js");
      const el = await mount<BkCard>(`<bk-card heading="Outer"><bk-icon-tile slot="start" icon="bolt"></bk-icon-tile>
        <bk-card heading="Inner"><bk-item icon="check">Comments</bk-item></bk-card></bk-card>`, "bk-card");
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const item = el.querySelector("bk-item")!;
      expect(getComputedStyle(item.shadowRoot!.querySelector(".start")!).minInlineSize).toBe("0px");
    });
  });
});
