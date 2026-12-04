import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-diagram.js";
import type { BkDiagram } from "./bk-diagram.js";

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
});
