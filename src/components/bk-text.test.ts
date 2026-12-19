import { afterEach, describe, expect, it } from "vitest";
import { html, render } from "lit";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-text.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-facts.js";
import "./bk-facts-item.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "600px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}

describe("bk-text, bk-icon-tile, bk-facts", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("bk-text: the variant sets the register, muted and tone the colour", async () => {
    const host = await mount(`<bk-text id="a">a</bk-text><bk-text id="b" variant="eyebrow">b</bk-text><bk-text id="c" muted>c</bk-text><bk-text id="d" tone="danger">d</bk-text><bk-text id="e" faint>e</bk-text>`);
    const css = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    expect(css("b").textTransform).toBe("uppercase");
    expect(parseFloat(css("b").fontSize)).toBeLessThan(parseFloat(css("a").fontSize));
    expect(css("c").color).not.toBe(css("a").color);
    expect(css("d").color).not.toBe(css("a").color);
    expect(css("e").color).not.toBe(css("a").color);
    expect(css("e").color).not.toBe(css("c").color);
  });

  it("bk-text: shimmer sweeps a band over the text in its own colour; an icon in start stays visible", async () => {
    const host = await mount(`<bk-text id="s" tone="info" shimmer><bk-icon slot="start" name="neurology"></bk-icon>Thinking…</bk-text><bk-text id="p" tone="info">Thinking…</bk-text>`);
    const css = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    expect(css("s").color).toBe(css("p").color);
    expect(css("s").backgroundImage).toContain("linear-gradient");
    expect(css("s").animationName).toBe("bk-text-shimmer");
    expect(css("s").webkitTextFillColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(host.querySelector("bk-icon")!).color).toBe(css("p").color);
  });

  it("bk-text: start content leads the text with a gap, centred on the line, in the text colour", async () => {
    const host = await mount(`<bk-text id="s" variant="small" tone="danger"><bk-icon slot="start" name="warning"></bk-icon>Text after the icon</bk-text>`);
    const text = host.querySelector<HTMLElement>("#s")!;
    const icon = text.querySelector("bk-icon")!;
    await (icon as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(text.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=start]")!.assignedElements()).toEqual([icon]);
    expect(parseFloat(getComputedStyle(icon).marginInlineEnd)).toBeGreaterThan(0);
    expect(getComputedStyle(icon).color).toBe(getComputedStyle(text).color);
    // Centred on the line: the icon's middle lies on the middle of the text box, within 2px.
    const range = document.createRange();
    range.selectNodeContents(text.lastChild!);
    const line = range.getBoundingClientRect();
    const box = icon.getBoundingClientRect();
    expect(Math.abs(box.top + box.height / 2 - (line.top + line.height / 2))).toBeLessThanOrEqual(2);
    expect(box.right).toBeLessThan(line.left);
  });

  it("bk-text: the start icon hangs; the wrapped lines keep the edge of the text, the icon sits on whole pixels", async () => {
    const host = await mount(`<div style="width: 160px"><bk-text id="s" variant="small"><bk-icon slot="start" name="warning" size="sm"></bk-icon>A long text that wraps over several lines in a narrow column</bk-text></div>`);
    const text = host.querySelector<HTMLElement>("#s")!;
    await new Promise((r) => requestAnimationFrame(r));
    await (text as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    const icon = text.querySelector("bk-icon")!;
    const range = document.createRange();
    range.selectNodeContents(text.lastChild!);
    const lines = [...range.getClientRects()];
    expect(new Set(lines.map((r) => Math.round(r.top))).size).toBeGreaterThan(1);
    // Every line starts on one edge, after the icon.
    const starts = [...new Set(lines.map((r) => Math.round(r.left)))];
    expect(starts).toHaveLength(1);
    const box = icon.getBoundingClientRect();
    expect(box.right).toBeLessThan(starts[0]);
    // The icon sits on the middle of the first line, on whole pixels.
    const first = lines[0];
    expect(Math.abs(box.top + box.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1);
    const offset = box.top - text.getBoundingClientRect().top;
    expect(offset).toBe(Math.round(offset));
  });

  it("bk-text: overflow=ellipsis keeps one line, lines clamps, level makes a heading", async () => {
    const long = "word ".repeat(200);
    const host = await mount(`<bk-text id="t" overflow="ellipsis">${long}</bk-text><bk-text id="l" overflow="lines" lines="2">${long}</bk-text><bk-text id="h" variant="h3" level="2">Title</bk-text>`);
    const box = (id: string) => host.querySelector(`#${id}`)!.getBoundingClientRect();
    const lh = (id: string) => parseFloat(getComputedStyle(host.querySelector(`#${id}`)!).lineHeight);
    expect(box("t").height).toBeLessThan(lh("t") * 1.5);
    expect(box("l").height).toBeLessThan(lh("l") * 2.5);
    expect(box("l").height).toBeGreaterThan(lh("l") * 1.5);
    expect(getComputedStyle(host.querySelector("#h")!).display).toBe("block");
  });

  it("bk-text: overflow=nowrap stays on one line uncut, overflow=pre keeps typed line breaks and breaks long words", async () => {
    const host = await mount(`<div style="width: 120px"><bk-text id="n" overflow="nowrap">three short words here</bk-text>
      <bk-text id="v" overflow="pre">one\ntwo\n\nfour ${"x".repeat(80)}</bk-text></div>`);
    const n = host.querySelector<HTMLElement>("#n")!;
    const v = host.querySelector<HTMLElement>("#v")!;
    const lh = parseFloat(getComputedStyle(v).lineHeight);
    expect(n.getClientRects().length).toBe(1);
    expect(getComputedStyle(n).textOverflow).not.toBe("ellipsis");
    expect(getComputedStyle(v).display).toBe("block");
    expect(v.getBoundingClientRect().height).toBeGreaterThan(lh * 4.5);
    expect(v.scrollWidth).toBeLessThanOrEqual(v.clientWidth);
  });

  it("bk-text: tabular gives digits one width, in the normal font", async () => {
    const host = await mount(`<bk-text id="a">1</bk-text><bk-text id="t" tabular>1</bk-text>`);
    const css = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    expect(css("t").fontVariantNumeric).toBe("tabular-nums");
    expect(css("a").fontVariantNumeric).toBe("normal");
    expect(css("t").fontFamily).toBe(css("a").fontFamily);
  });

  it("bk-icon-tile: --bk-icon-tile-border draws a border inside the size", async () => {
    const host = await mount(`<bk-icon-tile id="a" icon="folder"></bk-icon-tile><bk-icon-tile id="b" icon="folder" style="--bk-icon-tile-border: rgb(1, 2, 3)"></bk-icon-tile>`);
    const a = host.querySelector("#a")!, b = host.querySelector("#b")!;
    expect(getComputedStyle(a).borderTopColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(b).borderTopColor).toBe("rgb(1, 2, 3)");
    expect(b.getBoundingClientRect().width).toBe(a.getBoundingClientRect().width);
  });

  it("bk-icon-tile: a square in the control size; decorative without a label", async () => {
    const host = await mount(`<bk-icon-tile id="a" icon="folder"></bk-icon-tile><bk-icon-tile id="b" icon="folder" size="lg" variant="solid" label="Files"></bk-icon-tile>`);
    const a = host.querySelector("#a")!.getBoundingClientRect(), b = host.querySelector("#b")!.getBoundingClientRect();
    expect(a.width).toBe(a.height);
    expect(b.width).toBeGreaterThan(a.width);
    expect(getComputedStyle(host.querySelector("#a")!).backgroundColor).not.toBe(getComputedStyle(host.querySelector("#b")!).backgroundColor);
  });

  it("bk-facts: facts go in columns, a wide fact takes the full width", async () => {
    const host = await mount(`<bk-facts min="xs"><bk-facts-item id="a" label="A">1</bk-facts-item><bk-facts-item id="b" label="B">2</bk-facts-item><bk-facts-item id="w" label="W" wide>3</bk-facts-item></bk-facts>`);
    const box = (id: string) => host.querySelector(`#${id}`)!.getBoundingClientRect();
    expect(box("b").left).toBeGreaterThan(box("a").left);
    expect(box("b").top).toBe(box("a").top);
    expect(box("w").width).toBeGreaterThan(box("a").width * 1.9);
    expect(host.querySelector("#a")!.shadowRoot!.querySelector(".label")!.textContent).toBe("A");
  });
});

describe("bk-text ellipsis", () => {
  it('ellipsis="start" cuts the start of a long line and keeps its end in view', async () => {
    const host = document.createElement("div");
    host.innerHTML = `<div style="width: 120px"><bk-text overflow="ellipsis" ellipsis="start">~/projects/backoffice/web/src/components/order-detail-view.ts</bk-text></div>`;
    document.body.append(host);
    const el = host.querySelector("bk-text")!;
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const text = el.firstChild as Text;
    const box = el.getBoundingClientRect();
    const rect = (from: number, to: number) => {
      const r = document.createRange();
      r.setStart(text, from);
      r.setEnd(text, to);
      return r.getBoundingClientRect();
    };
    const n = text.length;
    const last = rect(n - 1, n);
    const first = rect(0, 1);
    // The file name at the end is inside the box, the start is cut away (left of it).
    expect(last.right).toBeLessThanOrEqual(box.right + 1);
    expect(last.left).toBeGreaterThanOrEqual(box.left);
    expect(first.left).toBeLessThan(box.left);
    // Characters keep their order: "~" comes before "/".
    expect(rect(0, 1).left).toBeLessThan(rect(1, 2).left);
  });

  it("bk-text variant=inherit takes the colour of the text around it, not a parent's private variables", async () => {
    const host = await mount(`<div style="color: rgb(10, 20, 30); --_c: rgb(200, 0, 0); --_w: 900"><bk-text variant="inherit">a</bk-text>
      <bk-text variant="inherit" muted>b</bk-text></div>`);
    const [plain, muted] = host.querySelectorAll("bk-text");
    expect(getComputedStyle(plain).color).toBe("rgb(10, 20, 30)");
    expect(getComputedStyle(plain).fontWeight).toBe("400");
    expect(getComputedStyle(muted).color).not.toBe("rgb(10, 20, 30)");
  });

  it("bk-text variant=inherit takes the font of the heading around it", async () => {
    const host = await mount(`<h1 style="font-family: serif"><bk-text variant="inherit" gradient>a</bk-text><bk-text variant="inherit" mono>b</bk-text></h1>`);
    const [plain, mono] = host.querySelectorAll("bk-text");
    expect(getComputedStyle(plain).fontFamily).toBe("serif");
    expect(getComputedStyle(mono).fontFamily).toContain("mono");
  });
});

describe("bk-text wrapping and cut text", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("balances headings and prettifies body text", async () => {
    const host = await mount(`<bk-text id="h" variant="h2" level="2">Heading</bk-text><bk-text id="b">Body</bk-text>`);
    expect(getComputedStyle(host.querySelector("#h")!).textWrapStyle).toBe("balance");
    expect(getComputedStyle(host.querySelector("#b")!).textWrapStyle).toBe("pretty");
  });

  it("offers the full text as title when it is cut, and only then", async () => {
    const host = await mount(`<div style="width: 60px"><bk-text id="a" overflow="ellipsis">A text that does not fit into the box</bk-text></div><bk-text id="b" overflow="ellipsis">Short</bk-text>`);
    const a = host.querySelector("#a")!;
    const b = host.querySelector("#b")!;
    a.dispatchEvent(new PointerEvent("pointerenter"));
    b.dispatchEvent(new PointerEvent("pointerenter"));
    expect(a.getAttribute("title")).toBe("A text that does not fit into the box");
    expect(b.hasAttribute("title")).toBe(false);
  });
});

describe("bk-text expandable and highlight", () => {
  afterEach(() => (document.body.innerHTML = ""));
  const tick = () => new Promise((r) => setTimeout(r, 60));
  const toggle = (el: Element) => el.shadowRoot!.querySelector<HTMLButtonElement>("button.toggle");

  it("shows the toggle only when the text is cut; it opens and closes the text and fires toggle", async () => {
    const host = await mount(`<div style="width: 200px"><bk-text id="a" overflow="lines" lines="2" expandable>${"word ".repeat(100)}</bk-text>
      <bk-text id="b" overflow="lines" lines="2" expandable>Short</bk-text></div>`);
    await tick();
    const a = host.querySelector<HTMLElement>("#a") as HTMLElement & { updateComplete: Promise<boolean> };
    const b = host.querySelector("#b")!;
    expect(toggle(b)).toBeNull();
    const button = toggle(a)!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const clamp = a.shadowRoot!.querySelector<HTMLElement>(".clamp")!;
    const cutHeight = clamp.clientHeight;
    let state = "";
    a.addEventListener("toggle", (e) => (state = (e as ToggleEvent).newState));
    button.click();
    await a.updateComplete;
    expect(state).toBe("open");
    expect(toggle(a)!.getAttribute("aria-expanded")).toBe("true");
    expect(clamp.clientHeight).toBeGreaterThan(cutHeight * 2);
    toggle(a)!.click();
    await a.updateComplete;
    expect(toggle(a)!.getAttribute("aria-expanded")).toBe("false");
    expect(clamp.clientHeight).toBe(cutHeight);
  });

  it("highlight marks text that Lit renders with an expression (comment markers do not count)", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    render(html`<bk-text highlight="tokens">${"Set the tokens"}</bk-text>`, host);
    const el = host.querySelector("bk-text")!;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("mark")?.textContent).toBe("tokens");
    host.remove();
  });

  it("highlight marks matches without case and accents; the text stays equal", async () => {
    const host = await mount(`<bk-text id="a" highlight="resume">Résumé of Alex, RESUME.pdf</bk-text><bk-text id="b" highlight="zzz">No match here</bk-text>`);
    const a = host.querySelector("#a")!;
    const marks = [...a.shadowRoot!.querySelectorAll("mark")].map((m) => m.textContent);
    expect(marks).toEqual(["Résumé", "RESUME"]);
    expect(a.shadowRoot!.textContent!.replace(/\s+/g, " ").trim()).toBe("Résumé of Alex, RESUME.pdf");
    expect(a.textContent).toBe("Résumé of Alex, RESUME.pdf");
    expect(host.querySelector("#b")!.shadowRoot!.querySelector("mark")).toBeNull();
  });
  it("bk-text: type role knobs reach display and heading separately, and display falls back to heading", async () => {
    const host = await mount(`<div id="w"><bk-text id="d" variant="display">d</bk-text><bk-text id="h" variant="h2">h</bk-text></div>`);
    const w = host.querySelector<HTMLElement>("#w")!;
    const css = (id: string) => getComputedStyle(host.querySelector(`#${id}`)!);
    w.style.setProperty("--bk-font-display", "Georgia, serif");
    expect(css("d").fontFamily).toContain("Georgia");
    expect(css("h").fontFamily).not.toContain("Georgia");
    w.style.removeProperty("--bk-font-display");
    w.style.setProperty("--bk-font-heading", "Courier New, monospace");
    expect(css("d").fontFamily).toContain("Courier New");
    expect(css("h").fontFamily).toContain("Courier New");
    w.style.setProperty("--bk-style-heading", "italic");
    expect(css("h").fontStyle).toBe("italic");
    expect(css("d").fontStyle).toBe("italic");
  });
});
