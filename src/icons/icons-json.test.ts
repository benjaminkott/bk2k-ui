import { describe, expect, it } from "vitest";
import data from "./icons.json";
import { coreIcons } from "./core.js";

// @bk2k/ui/icons.json gives the raw SVG of each core icon to tools that draw without the library (a native UI).
describe("icons.json", () => {
  it("contains every icon of the core set with the same SVG", () => {
    expect(Object.keys(data.icons).sort()).toEqual(Object.keys(coreIcons).sort());
    for (const [name, svg] of Object.entries(coreIcons)) expect(data.icons[name as keyof typeof data.icons], name).toBe(svg);
  });

  it("names the source, the version and the licence", () => {
    expect(data).toMatchObject({ source: "Material Symbols Rounded", license: "Apache-2.0", viewBox: "0 -960 960 960" });
    expect(data.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("draws each icon with paths in the viewBox only: no style, no size, no colour", () => {
    for (const [name, svg] of Object.entries(data.icons)) {
      expect(svg, name).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 -960 960 960">(<path d="[^"]+"\/>)+<\/svg>$/);
    }
  });

  it("contains the icons of a device on a game table", () => {
    for (const name of ["wifi", "wifi-off", "wifi-0-bar", "wifi-4-bar", "battery-full", "battery-charging", "casino", "timer",
      "hourglass", "qr-code", "qr-code-scanner", "shuffle", "leaderboard", "trophy", "groups", "person-add", "smartphone",
      "sd-card", "volume-up", "volume-off"]) {
      expect(data.icons, name).toHaveProperty([name]);
    }
  });

  it("contains the icons of an editor of films: text, its alignment and the formats", () => {
    for (const name of ["format-text", "format-align-left", "format-align-center", "format-align-right", "ratio-16-9", "ratio-4-3", "ratio-1-1", "ratio-4-5", "ratio-9-16"]) {
      expect(data.icons, name).toHaveProperty([name]);
    }
  });
});
