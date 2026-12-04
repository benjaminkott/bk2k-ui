import { describe, expect, it } from "vitest";
import { setHostVars } from "./host-vars.js";
import "../components/bk-grid.js";

describe("setHostVars", () => {
  it("wins over the :host rules of the component, whatever the order of the stylesheets", async () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    document.body.append(host);
    const own = new CSSStyleSheet();
    own.replaceSync(":host { --x: default; } :host([data-a]) { --x: attribute; }");
    root.adoptedStyleSheets = [own];
    host.dataset.a = "";
    setHostVars(host, { "--x": "set" });
    // The sheet of the component comes after the rule of setHostVars, as with the <style> elements of Lit in Storybook.
    root.adoptedStyleSheets = [...root.adoptedStyleSheets.filter((s) => s !== own), own];
    expect(getComputedStyle(host).getPropertyValue("--x").trim()).toBe("set");
    host.remove();
  });

  it("bk-grid min sets the column width", async () => {
    const host = document.createElement("div");
    host.style.width = "1248px";
    host.innerHTML = `<bk-grid min="200px">${"<div>x</div>".repeat(6)}</bk-grid>`;
    document.body.append(host);
    const grid = host.querySelector("bk-grid") as HTMLElement & { updateComplete: Promise<unknown> };
    await grid.updateComplete;
    expect(getComputedStyle(grid).getPropertyValue("--_bk-grid-min").trim()).toBe("200px");
    expect(getComputedStyle(grid).gridTemplateColumns.split(" ").length).toBe(5);
    host.remove();
  });
});
