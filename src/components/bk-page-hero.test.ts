import { afterEach, describe, expect, it } from "vitest";
import "./bk-page-hero.js";
import "./bk-page-cta.js";
import "./bk-button.js";
import "./bk-page-section.js";
import "./bk-stat.js";
import "./bk-stat-group.js";

async function mount(markup: string, width = 1200) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = markup;
  document.body.append(host);
  await new Promise((r) => setTimeout(r, 0));
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`)!;

describe("bk-page-hero", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("headingText reads the attribute, the slot with markup, and the slot before the attribute", async () => {
    const host = await mount(`
      <bk-page-hero id="a" heading="Plain"></bk-page-hero>
      <bk-page-hero id="b"><span slot="heading">Two <em>tone</em></span></bk-page-hero>
      <bk-page-hero id="c" heading="Attribute"><span slot="heading">  Slot
        <em>text</em> </span></bk-page-hero>
      <bk-page-section id="d"><span slot="heading">Section <b>head</b></span></bk-page-section>`);
    const get = (id: string) => (host.querySelector(`#${id}`) as unknown as { headingText: string }).headingText;
    expect(get("a")).toBe("Plain");
    expect(get("b")).toBe("Two tone");
    expect(get("c")).toBe("Slot text");
    expect(get("d")).toBe("Section head");
    expect(part(host.querySelector("#c")!, "heading").querySelector("slot")!.assignedNodes().length).toBe(1);
  });

  it("a background photo covers the band behind a scrim, makes the hero a dark scope and keeps the next section apart", async () => {
    const img = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="#fff"/></svg>`);
    const host = await mount(`<div data-theme="light">
      <bk-page-hero id="photo" heading="On a photo" style="--bk-page-hero-min-height: 400px"><img slot="background" src="${img}" alt="" />Lead</bk-page-hero>
      <bk-page-section id="after">After</bk-page-section>
      <bk-page-hero id="plain" heading="Plain">Lead</bk-page-hero>
    </div>`);
    const hero = host.querySelector<HTMLElement>("#photo")!;
    const plain = host.querySelector<HTMLElement>("#plain")!;
    expect(hero.matches(":state(background)")).toBe(true);
    expect(hero.matches(":state(bk-scope)")).toBe(true);
    expect(plain.matches(":state(background)")).toBe(false);
    expect(part(plain, "background").hidden).toBe(true);
    // The photo covers the band, and the content stays above it.
    const photo = hero.querySelector("img")!.getBoundingClientRect();
    const box = hero.getBoundingClientRect();
    expect([photo.width, photo.height]).toEqual([box.width, box.height]);
    expect(box.height).toBeGreaterThanOrEqual(400);
    // The text uses the light text of the dark theme, also in a light page.
    const text = (el: Element) => getComputedStyle(el).color;
    expect(text(hero)).not.toBe(text(plain));
    expect(getComputedStyle(part(hero, "background"), "::after").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    // The next section has its own space above: it does not join a hero on a photo.
    expect(host.querySelector("#after")!.shadowRoot!.querySelector(".band")!.classList.contains("joined")).toBe(false);
  });

  it("renders a level-1 heading from the attribute and hides empty regions", async () => {
    const host = await mount(`<bk-page-hero heading="Hello">Lead</bk-page-hero>`);
    const hero = host.querySelector("bk-page-hero")!;
    const h = part(hero, "heading");
    expect(h.getAttribute("role")).toBe("heading");
    expect(h.getAttribute("aria-level")).toBe("1");
    expect(h.textContent!.trim()).toBe("Hello");
    expect(part(hero, "eyebrow").hidden).toBe(true);
    expect(part(hero, "actions").hidden).toBe(true);
    expect(part(hero, "media").hidden).toBe(true);
    expect(part(hero, "lead").hidden).toBe(false);
    expect(getComputedStyle(part(hero, "inner")).textAlign).toBe("center");
  });

  it("the heading slot keeps the heading role; level changes it", async () => {
    const host = await mount(`<bk-page-hero level="2"><span slot="heading">Rich <b>title</b></span></bk-page-hero>`);
    const hero = host.querySelector("bk-page-hero")!;
    const h = part(hero, "heading");
    expect(h.hidden).toBe(false);
    expect(h.getAttribute("aria-level")).toBe("2");
  });

  it("lays out the proof points below the actions in a row, centred with the hero or at its start", async () => {
    const proof = `<bk-button slot="actions">Go</bk-button><span slot="proof">One</span><span slot="proof">Two</span>`;
    let host = await mount(`<bk-page-hero heading="Hi">Lead${proof}</bk-page-hero>`);
    let hero = host.querySelector("bk-page-hero")!;
    const box = part(hero, "proof");
    expect(box.hidden).toBe(false);
    expect(box.getBoundingClientRect().top).toBeGreaterThanOrEqual(part(hero, "actions").getBoundingClientRect().bottom);
    const [one, two] = [...hero.querySelectorAll("[slot=proof]")].map((p) => p.getBoundingClientRect());
    expect(two.top).toBe(one.top);
    const copy = part(hero, "copy").getBoundingClientRect();
    expect(Math.abs((one.left - copy.left) - (copy.right - two.right))).toBeLessThanOrEqual(1);
    document.body.innerHTML = "";
    host = await mount(`<bk-page-hero heading="Hi" align="start">Lead${proof}</bk-page-hero>`);
    hero = host.querySelector("bk-page-hero")!;
    expect(hero.querySelector("[slot=proof]")!.getBoundingClientRect().left).toBe(part(hero, "copy").getBoundingClientRect().left);
    document.body.innerHTML = "";
    host = await mount(`<bk-page-hero heading="Hi">Lead</bk-page-hero>`);
    expect(part(host.querySelector("bk-page-hero")!, "proof").hidden).toBe(true);
  });

  it("align=start puts the media beside the text when wide, below it when narrow", async () => {
    const markup = `<bk-page-hero align="start" heading="Hi">Lead<div slot="media" style="height: 100px">M</div></bk-page-hero>`;
    let host = await mount(markup, 1200);
    let hero = host.querySelector("bk-page-hero")!;
    expect(part(hero, "media").getBoundingClientRect().left).toBeGreaterThan(part(hero, "copy").getBoundingClientRect().right - 1);
    document.body.innerHTML = "";
    host = await mount(markup, 500);
    hero = host.querySelector("bk-page-hero")!;
    expect(part(hero, "media").getBoundingClientRect().top).toBeGreaterThanOrEqual(part(hero, "copy").getBoundingClientRect().bottom);
  });

  it("holds the content in --bk-page-hero-width and paints --bk-page-hero-bg edge to edge", async () => {
    const host = await mount(`<bk-page-hero heading="Hi" style="--bk-page-hero-width: 600px; --bk-page-hero-padding-inline: 20px; --bk-page-hero-bg: rgb(1, 2, 3)"></bk-page-hero>`);
    const hero = host.querySelector("bk-page-hero")!;
    expect(part(hero, "inner").getBoundingClientRect().width).toBe(640);
    expect(hero.getBoundingClientRect().width).toBe(1200);
    expect(getComputedStyle(hero).backgroundColor).toBe("rgb(1, 2, 3)");
  });
});

describe("bk-page-cta", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("--bk-page-cta-ring draws an image as a ring in place of the border, in the radius of the box", async () => {
    const host = await mount(`<bk-page-cta heading="Go" style="--bk-page-cta-ring: linear-gradient(red, blue)">Text</bk-page-cta>
      <bk-page-cta heading="Plain">Text</bk-page-cta>`);
    const hosts = [...host.querySelectorAll("bk-page-cta")];
    const [ringed, plain] = hosts.map((c) => c.shadowRoot!.querySelector(".box")!);
    const ring = getComputedStyle(hosts[0], "::after");
    expect(ring.backgroundImage).toContain("linear-gradient");
    expect(ring.borderRadius).toBe(getComputedStyle(ringed).borderRadius);
    expect(ring.zIndex).toBe("-1");
    // The ring has the box of the host, and the host has the size of the box.
    expect(ring.inset).toBe("0px");
    const outer = hosts[0].getBoundingClientRect(), box = ringed.getBoundingClientRect();
    expect([outer.x, outer.y, outer.width, outer.height]).toEqual([box.x, box.y, box.width, box.height]);
    expect(getComputedStyle(ringed).backgroundClip).toBe("padding-box");
    expect(getComputedStyle(plain).backgroundClip).toBe("border-box");
    expect(getComputedStyle(ringed).boxShadow).toBe("none");
    expect(ring.boxShadow).toBe(getComputedStyle(plain).boxShadow);
    expect(getComputedStyle(hosts[1], "::after").backgroundImage).toBe("none");
    expect(getComputedStyle(ringed).borderTopColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(plain).borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("is a narrow, centred surface with a level-2 heading, text and actions", async () => {
    const host = await mount(`<bk-page-cta heading="Go" style="--bk-page-cta-width: 400px">Text<bk-button slot="actions">Do it</bk-button></bk-page-cta>`);
    const cta = host.querySelector("bk-page-cta")!;
    const box = cta.getBoundingClientRect();
    expect(box.width).toBe(400);
    expect(box.left).toBe(400);
    expect(part(cta, "heading").getAttribute("aria-level")).toBe("2");
    expect(part(cta, "actions").hidden).toBe(false);
    expect(getComputedStyle(part(cta, "base")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("centres every row of a stat in a group in it, the value as well as the label", async () => {
    const host = await mount(`<bk-page-cta heading="Go" style="--bk-page-cta-width: 600px"><bk-stat-group><bk-stat label="Wages in a long label" value="4100" unit="€" note="Per month"></bk-stat><bk-stat label="Prices" value="2.3" unit="%"></bk-stat></bk-stat-group></bk-page-cta>`);
    const stat = host.querySelector("bk-stat")!;
    await stat.updateComplete;
    await host.querySelector("bk-stat-group")!.updateComplete;
    // The middle of the text of each row: a range around its content, not its box (a row can be as wide as the stat).
    const centre = (sel: string) => {
      const range = document.createRange();
      range.selectNodeContents(stat.shadowRoot!.querySelector(sel)!);
      const r = range.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    const middle = centre(".label");
    expect(Math.abs(centre(".figure") - middle)).toBeLessThan(2);
    expect(Math.abs(centre(".note") - middle)).toBeLessThan(2);
  });

  it("hides the heading without heading content", async () => {
    const host = await mount(`<bk-page-cta>Text only</bk-page-cta>`);
    expect(part(host.querySelector("bk-page-cta")!, "heading").hidden).toBe(true);
  });
  it("width: a hero and a section of the same width share their edges", async () => {
    for (const width of ["default", "wide", "narrow"]) {
      for (const px of [900, 1440, 1695]) {
        const host = document.createElement("div");
        host.style.width = `${px}px`;
        host.innerHTML = `<bk-page-hero heading="Hero" align="start" width="${width}"></bk-page-hero><bk-page-section heading="Band" width="${width}"><p>Text</p></bk-page-section>`;
        document.body.append(host);
        const [hero, section] = [host.querySelector("bk-page-hero")!, host.querySelector("bk-page-section")!] as (HTMLElement & { updateComplete: Promise<unknown> })[];
        await Promise.all([hero.updateComplete, section.updateComplete]);
        const edge = (el: HTMLElement) => el.shadowRoot!.querySelector<HTMLElement>("[part=inner], .inner")!.getBoundingClientRect();
        expect(Math.abs(edge(hero).left - edge(section).left), `${width} at ${px}px`).toBeLessThan(1);
        expect(Math.abs(edge(hero).right - edge(section).right), `${width} at ${px}px`).toBeLessThan(1);
        host.remove();
      }
    }
  });

  it("gives the media of a centred hero the content width, fills it with a block and centres an image", async () => {
    const host = await mount(`<bk-page-hero heading="Hi" align="center" style="--bk-page-hero-width: 1000px; --bk-page-hero-padding-inline: 0px">Lead
      <div slot="media" id="block">Preview</div>
      <img slot="media" id="img" alt="" width="200" height="100" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
    </bk-page-hero>`, 1200);
    const hero = host.querySelector("bk-page-hero")!;
    const media = part(hero, "media").getBoundingClientRect();
    const inner = part(hero, "inner").getBoundingClientRect();
    expect(Math.abs(media.width - 1000)).toBeLessThanOrEqual(1);
    expect(Math.abs(media.width - inner.width)).toBeLessThanOrEqual(1);
    const block = host.querySelector("#block")!.getBoundingClientRect();
    expect(Math.abs(block.width - media.width)).toBeLessThanOrEqual(1);
    const img = host.querySelector("#img")!.getBoundingClientRect();
    expect(img.width).toBe(200);
    expect(Math.abs(img.left + img.width / 2 - (media.left + media.width / 2))).toBeLessThanOrEqual(1);
    hero.style.setProperty("--bk-page-hero-media-max-width", "600px");
    const narrow = part(hero, "media").getBoundingClientRect();
    expect(Math.abs(narrow.width - 600)).toBeLessThanOrEqual(1);
    expect(Math.abs(narrow.left + narrow.width / 2 - (inner.left + inner.width / 2))).toBeLessThanOrEqual(1);
  });
});
