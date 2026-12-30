/** Controls and icons are whole, even pixels at every scale, so an icon sits on whole pixels in its control. */
import { afterEach, describe, expect, it } from "vitest";
import "./components/bk-calendar-week.js";
import "./components/bk-nav.js";
import "./components/bk-nav-item.js";
import "./components/bk-sequence.js";
import "./components/bk-sequence-track.js";
import { settled } from "./testing.js";
import { adoptTokens } from "./tokens.js";

adoptTokens();
afterEach(() => (document.body.innerHTML = ""));

const TOKENS = ["--bk-control-sm", "--bk-control-md", "--bk-control-lg", "--bk-icon-xs", "--bk-icon-sm", "--bk-icon-md", "--bk-icon-lg"];

function sizes(style: string) {
  const scope = document.createElement("div");
  scope.setAttribute("data-bk-scope", "");
  scope.style.cssText = style;
  document.body.append(scope);
  return Object.fromEntries(TOKENS.map((t) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = `var(${t})`;
    scope.append(probe);
    return [t, parseFloat(getComputedStyle(probe).inlineSize)];
  }));
}

describe("control and icon sizes", () => {
  it("keep their values at the default scale", () => {
    expect(sizes("")).toEqual({ "--bk-control-sm": 28, "--bk-control-md": 36, "--bk-control-lg": 44,
      "--bk-icon-xs": 12, "--bk-icon-sm": 16, "--bk-icon-md": 20, "--bk-icon-lg": 24 });
  });

  it.each([1.1, 1.2, 1.25, 0.9, 1.33])("are whole, even pixels at a text scale of %s", (scale) => {
    for (const [token, px] of Object.entries(sizes(`--bk-text-scale: ${scale}`))) expect(px % 2, `${token}: ${px}px`).toBe(0);
  });

  it("an icon in a control sits on whole pixels at a scale of 1.2", () => {
    const s = sizes("--bk-text-scale: 1.2");
    expect(s["--bk-icon-sm"]).toBe(20);
    expect(s["--bk-control-sm"]).toBe(34);
    expect(((s["--bk-control-sm"] - s["--bk-icon-sm"]) / 2) % 1).toBe(0);
  });
});

describe("the root font size", () => {
  /** The px of the design at the root font size of 16px, and the step that the token rounds to. */
  const DESIGN: Record<string, [number, number]> = {
    "--bk-text-2xs": [11, 1], "--bk-text-xs": [12, 1], "--bk-text-sm": [13, 1], "--bk-text-md": [14, 1], "--bk-text-lg": [16, 1], "--bk-text-xl": [20, 1], "--bk-text-2xl": [24, 1], "--bk-text-3xl": [30, 1],
    "--bk-type-display": [40, 1], "--bk-type-h1": [30, 1], "--bk-type-h2": [24, 1], "--bk-type-h3": [20, 1], "--bk-type-page": [24, 1], "--bk-type-lead": [16, 1], "--bk-type-body": [14, 1], "--bk-type-small": [13, 1], "--bk-type-eyebrow": [12, 1],
    "--bk-control-sm": [28, 2], "--bk-control-md": [36, 2], "--bk-control-lg": [44, 2],
    "--bk-icon-xs": [12, 2], "--bk-icon-sm": [16, 2], "--bk-icon-md": [20, 2], "--bk-icon-lg": [24, 2], "--bk-icon-xl": [32, 2],
  };
  const read = (scope: Element) => Object.fromEntries(Object.keys(DESIGN).concat("--bk-row-height", "--bk-count-size", "--bk-space-4").map((t) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = `var(${t})`;
    scope.append(probe);
    return [t, parseFloat(getComputedStyle(probe).inlineSize)];
  }));
  const expected = (scale: number, root: number) => Object.fromEntries(Object.entries(DESIGN).map(([t, [px, step]]) => [t, Math.round((px * scale * root) / 16 / step) * step]));
  afterEach(() => document.documentElement.removeAttribute("style"));

  it.each([[1, 16], [1.2, 16], [1.143, 16], [1, 32], [1.2, 32], [1, 20]])("at a text scale of %s and a root of %spx, text, controls and icons have the px of the design times both", (scale, root) => {
    document.documentElement.style.fontSize = `${root}px`;
    document.documentElement.style.setProperty("--bk-text-scale", String(scale));
    document.body.innerHTML = `<div data-bk-scope><div data-theme="dark"><div data-bk-scope></div></div></div>`;
    // The scopes compute the tokens again. They do not multiply twice.
    for (const at of [document.body, document.querySelector("[data-bk-scope]")!, document.querySelector("[data-bk-scope] [data-bk-scope]")!]) {
      const all = read(at);
      expect(all).toMatchObject(expected(scale, root));
      expect(all["--bk-row-height"]).toBeCloseTo((32 * scale * root) / 16, 1);
      expect(all["--bk-count-size"]).toBe(Math.round((18 * root) / 16));
      // The room goes to the text: the spacing stays, as it does with --bk-text-scale.
      expect(all["--bk-space-4"]).toBe(16);
    }
  });

  it("the fluid headings keep their px at 16px", () => {
    document.body.innerHTML = `<div style="container-type: inline-size; inline-size: 800px"><div data-bk-scope style="--bk-type-fluid: 1"></div></div>`;
    expect(read(document.querySelector("[data-bk-scope]")!)).toMatchObject({ "--bk-type-display": 46, "--bk-type-h1": 34, "--bk-type-h2": 28 });
  });

  it("--bk-text-px makes the text independent of a root font size of the app", () => {
    document.documentElement.style.cssText = "font-size: 62.5%; --bk-text-px: 0.1rem";
    expect(read(document.body)).toMatchObject({ "--bk-text-md": 14, "--bk-control-md": 36, "--bk-icon-sm": 16, "--bk-count-size": 18 });
  });

  it("a height from the spacing that contains text grows with the text, and is the space step at 16px", async () => {
    const heights = async (root: number) => {
      document.documentElement.style.fontSize = `${root}px`;
      document.body.innerHTML = `<bk-calendar-week value="2026-03-04"></bk-calendar-week><bk-nav stacked label="Main"><bk-nav-item href="#a">Settings</bk-nav-item></bk-nav>
        <bk-sequence label="Film" duration="9"><bk-sequence-track label="Film"></bk-sequence-track><bk-sequence-track label="Film" size="lg"></bk-sequence-track></bk-sequence>`;
      document.querySelector("bk-sequence")!.marks = [{ from: 1, label: "Chorus" }];
      await settled();
      const px = (el: Element, value: string) => { const probe = document.createElement("div"); probe.style.blockSize = value; el.shadowRoot!.append(probe); return parseFloat(getComputedStyle(probe).blockSize); };
      const week = document.querySelector("bk-calendar-week")!, [md, lg] = document.querySelectorAll("bk-sequence-track");
      return {
        week: [px(week, "var(--_bk-calendar-week-slot)"), px(week, "var(--_bk-calendar-week-head-h)")],
        nav: document.querySelector("bk-nav")!.getBoundingClientRect().width,
        tracks: [md, lg].map((track) => track.getBoundingClientRect().height),
        marks: px(document.querySelector("bk-sequence")!, "var(--_bk-sequence-marks)"),
      };
    };
    expect(await heights(16)).toEqual({ week: [32, 48], nav: 72, tracks: [48, 64], marks: 20 });
    expect(await heights(32)).toEqual({ week: [64, 96], nav: 120, tracks: [84, 100], marks: 35 });
  });
});
