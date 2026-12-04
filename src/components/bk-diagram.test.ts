import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-diagram.js";
import "./bk-card.js";
import "./bk-dialog.js";
import { registerDiagramFonts, type BkDiagram } from "./bk-diagram.js";
import { CHARS } from "../diagram/text.js";
import { draw } from "../diagram/draw.js";
import { parse } from "../diagram/parse.js";
import { diagrams } from "../stories/diagrams.js";

const flow = `flow
  columns 1,1
title "Asked and agreed"
description "A wish of the team becomes an agreed raise."
wish "Wish" at=0,0
agreed "Agreed" at=1,0
  ink
wish -> agreed "talk"
`;

async function mount(markup: string, source?: string): Promise<BkDiagram> {
  const host = document.createElement("div");
  host.style.width = "800px";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-diagram")!;
  if (source !== undefined) el.source = source;
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector("svg, .error")).not.toBeNull());
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-diagram", () => {
  it("draws the text as an img named by its title and described by its description", async () => {
    const el = await mount(`<bk-diagram></bk-diagram>`, flow);
    const svg = el.shadowRoot!.querySelector("svg")!;
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.querySelector("title")!.textContent).toBe("Asked and agreed");
    expect(svg.querySelector("desc")!.textContent).toBe("A wish of the team becomes an agreed raise.");
    expect([...svg.querySelectorAll("text")].map((t) => t.textContent)).toEqual(expect.arrayContaining(["Wish", "Agreed", "talk"]));
  });

  it("reads the text between the tags, indented with the markup", async () => {
    const el = await mount(`<bk-diagram>
      ${flow.split("\n").join("\n      ")}
    </bk-diagram>`);
    expect(el.shadowRoot!.querySelector("svg title")!.textContent).toBe("Asked and agreed");
  });

  it("draws in the styles of the package: token colours, the fonts of the app and the radius scale", async () => {
    const round = await mount(`<bk-diagram style="--bk-radius-scale: 2"></bk-diagram>`, flow);
    const rx = (el: BkDiagram) => Math.max(...[...el.shadowRoot!.querySelectorAll("rect[rx]")].map((r) => Number(r.getAttribute("rx"))));
    const angular = await mount(`<bk-diagram name="b" style="--bk-radius-scale: 0"></bk-diagram>`, flow);
    expect(rx(round)).toBeGreaterThan(0);
    expect(angular.shadowRoot!.querySelectorAll("rect[rx]").length).toBe(0);
    const fills = [...round.shadowRoot!.querySelectorAll("[fill]")].map((n) => n.getAttribute("fill")!).filter((f) => f !== "none");
    expect(fills.every((f) => f.startsWith("var(--bk-diagram-"))).toBe(true);
    const text = round.shadowRoot!.querySelector("svg text")!;
    expect(getComputedStyle(text).fontFamily).toBe(getComputedStyle(round).fontFamily);
  });

  it("the halo of a label takes the ground of the card that holds the drawing", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-card style="--bk-card-bg: rgb(250, 240, 200)"><bk-diagram></bk-diagram></bk-card>`;
    document.body.append(host);
    const el = host.querySelector("bk-diagram")!;
    el.source = flow;
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector("svg")).not.toBeNull());
    // Every part painted in the ground (a halo, a cut in a line) reads the background of the card.
    const grounded = [...el.shadowRoot!.querySelectorAll<SVGElement>("svg *")].filter((n) => /bk-ground/.test(`${n.getAttribute("fill")} ${n.getAttribute("stroke")}`) && !/diagram-canvas/.test(n.getAttribute("fill") ?? ""));
    expect(grounded.length).toBeGreaterThan(0);
    for (const n of grounded) {
      const cs = getComputedStyle(n);
      expect([cs.fill, cs.stroke]).toContain("rgb(250, 240, 200)");
    }
  });

  it("the server lays out as the browser: the tables of the fonts of the library match the measure of the page", async () => {
    await document.fonts.ready;
    const el = await mount(`<bk-diagram name="same"></bk-diagram>`, flow);
    await document.fonts.ready;
    const widths = (svg: string) => [...svg.matchAll(/<rect [^>]*width="([\d.]+)"/g)].map((m) => Math.round(Number(m[1])));
    const browser = widths(el.shadowRoot!.querySelector("svg")!.outerHTML);
    const server = widths(draw(parse(flow), { name: "same" }).svg);
    expect(server.length).toBe(browser.length);
    server.forEach((w, i) => expect(Math.abs(w - browser[i])).toBeLessThanOrEqual(2));
  });

  it("registerDiagramFonts: the server lays out with the measures of the fonts of an app", () => {
    // A wide font wraps the long title of a box into more lines: the drawing grows.
    const text = `flow\n  columns 1,1\ntitle "Own fonts"\ndescription "Two boxes."\na "A long name of a part that wraps" at=0,0\nb "Store" at=1,0\na -> b\n`;
    const height = (svg: string) => Number(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(svg)![1]);
    const before = draw(parse(text), { name: "own" }).svg;
    const wide = Array.from(CHARS, () => 2000);
    registerDiagramFonts({ "sans-400": wide, "sans-600": wide });
    try {
      expect(height(draw(parse(text), { name: "own" }).svg)).toBeGreaterThan(height(before));
    } finally {
      registerDiagramFonts(undefined);
    }
    expect(draw(parse(text), { name: "own" }).svg).toBe(before);
  });

  it("bars: a long axis text wraps in the column of the labels and does not run into the first band", async () => {
    const el = await mount(`<bk-diagram name="axis"></bk-diagram>`, `bars
  bands "Gehalt bisher,Werterhalt,Bonus"
  axis "Woraus das neue Gehalt besteht"
title "Werterhalt ist keine Erhöhung"
description "Drei Fälle."
row "Unter dem Werterhalt"
  sub "real eine Kürzung"
  segments 1 absent=1
row "Nur Werterhalt"
  segments 2
row "Werterhalt und Bonus"
  segments 3
`);
    const texts = [...el.shadowRoot!.querySelectorAll("text")];
    const band = texts.find((t) => t.textContent === "Gehalt bisher")!.getBBox();
    const axis = texts.filter((t) => "Woraus das neue Gehalt besteht".includes(t.textContent!.trim()) && t.textContent!.trim().length > 3);
    expect(axis.length).toBeGreaterThan(0);
    expect(axis.map((t) => t.textContent).join(" ")).toBe("Woraus das neue Gehalt besteht");
    for (const t of axis) expect(t.getBBox().x + t.getBBox().width).toBeLessThan(band.x - 8);
  });

  it("follows source: a new text draws again", async () => {
    const el = await mount(`<bk-diagram></bk-diagram>`, flow);
    el.source = flow.replace("Agreed", "Paid");
    await vi.waitFor(() => expect([...el.shadowRoot!.querySelectorAll("svg text")].map((t) => t.textContent)).toContain("Paid"));
  });

  it("a text that the grammar refuses shows the refusal as an alert and fires error", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const el = document.createElement("bk-diagram");
    const failed = new Promise<CustomEvent>((r) => el.addEventListener("error", (e) => r(e as unknown as CustomEvent)));
    el.source = `funnel\ntitle "Broken"\ndescription "No such kind."`;
    host.append(el);
    const e = await failed;
    expect(e.detail.message).toContain("funnel");
    await el.updateComplete;
    const alert = el.shadowRoot!.querySelector("[role=alert]")!;
    expect(alert.textContent).toContain("Cannot draw the diagram");
  });

  it("writes the legend of the signs in the language of the page", async () => {
    const el = await mount(`<bk-diagram lang="de"></bk-diagram>`, `matrix\ntitle "t"\ndescription "d"\ncolumn "A"\nrow "R": yes`);
    expect([...el.shadowRoot!.querySelectorAll("svg text")].map((t) => t.textContent)).toContain("ja, vorhanden");
  });

  it("zoomable: its button opens the drawing large in a dialog, with ids of its own", async () => {
    const el = await mount(`<bk-diagram zoomable></bk-diagram>`, flow);
    const button = el.shadowRoot!.querySelector<HTMLElement & { label: string }>("[part=open]")!;
    expect(button.label).toBe("Open the diagram large: Asked and agreed");
    button.click();
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector<HTMLElement & { open: boolean }>("bk-dialog")!.open).toBe(true));
    const ids = [...el.shadowRoot!.querySelectorAll("[id]")].map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(el.shadowRoot!.querySelectorAll("svg").length).toBe(2);
  });

  it("names a flow without columns plainly", async () => {
    const el = await mount(`<bk-diagram></bk-diagram>`, `flow\ntitle "t"\ndescription "d"\na "A" at=0,0`);
    expect(el.shadowRoot!.querySelector("[role=alert]")!.textContent).toContain("a flow needs its columns");
  });

  it("speaks German in its message", async () => {
    const el = await mount(`<bk-diagram lang="de"></bk-diagram>`, `funnel\ntitle "x"\ndescription "y"`);
    expect(el.shadowRoot!.querySelector("[role=alert]")!.textContent).toContain("Das Diagramm lässt sich nicht zeichnen");
  });

  /* Every layout: no text runs over the edge of the drawing or of the box that holds it. The box of a text is the
     smallest rect around the start of its line. A text of a box that its own box cuts is a fault of the layout. */
  for (const [name, source] of Object.entries(diagrams)) {
    it(`${name}: every text stays inside the drawing and inside its box`, async () => {
      await document.fonts.ready;
      const el = await mount(`<bk-diagram name="t-${name}"></bk-diagram>`, source);
      const svg = el.shadowRoot!.querySelector("svg")!;
      const [, , vw, vh] = svg.getAttribute("viewBox")!.split(" ").map(Number);
      const rects = [...svg.querySelectorAll("rect")].map((r) => r.getBBox()).filter((b) => b.width > 0 && b.height > 0 && !(b.width >= vw - 1 && b.height >= vh - 1));
      const circles = [...svg.querySelectorAll("circle")].map((c) => c.getBBox());
      const faults: string[] = [];
      for (const t of svg.querySelectorAll("text")) {
        if (!t.textContent!.trim()) continue;
        const b = t.getBBox();
        if (b.x < -1 || b.y < -1 || b.x + b.width > vw + 1 || b.y + b.height > vh + 1) faults.push(`"${t.textContent}" leaves the drawing`);
        const x = Number(t.getAttribute("x")), y = Number(t.getAttribute("y"));
        const anchor = t.getAttribute("text-anchor") ?? "start";
        const at = anchor === "middle" ? b.x + b.width / 2 : anchor === "end" ? b.x + b.width - 1 : x + 1;
        const box = rects.filter((r) => at >= r.x && at <= r.x + r.width && y - 2 >= r.y && y - 2 <= r.y + r.height)
          .sort((p, q) => p.width * p.height - q.width * q.height)[0];
        // A number in a circle (a marker) sits on the edge of its field on purpose: its box is the circle.
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const inCircle = circles.some((c) => cx >= c.x && cx <= c.x + c.width && cy >= c.y && cy <= c.y + c.height);
        if (box && !inCircle && (b.x < box.x - 1 || b.x + b.width > box.x + box.width + 1)) faults.push(`"${t.textContent}" runs over its box`);
      }
      expect(faults).toEqual([]);
    });
  }
});
