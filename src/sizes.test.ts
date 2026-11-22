/** Controls and icons are whole, even pixels at every scale, so an icon sits on whole pixels in its control. */
import { afterEach, describe, expect, it } from "vitest";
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
