/**
 * Contrast guarantees of the derived colour tokens, checked in the real browser.
 *
 * For a sweep of base colours (12 hues × 3 lightness/chroma combinations, extreme light and dark
 * brand colours, greys) and several neutrals, in light and dark, every derived token is resolved by
 * Chromium (probe elements with `color: var(--token)`), converted to sRGB, alpha colours are
 * composited over the surface they sit on, and the WCAG 2 contrast ratios are asserted.
 *
 * Every base colour X (accent, success, warning, danger, info) is set to the swept colour at once,
 * so each formula is proven for any input, not just for its default.
 */
import { afterAll, describe, expect, it } from "vitest";
import { adoptTokens, defaultBaseColors } from "./tokens.js";
import { palettes, hueDistanceWarnings, applyPalette, paletteFromColors, lightValue, darkValue, chartSeries, type BaseColors } from "./palettes.js";
import { contrast, hueDistance, over, parseColor, srgbToOklch, type Rgba } from "./internal/color/oklch.js";

adoptTokens();

const HUES = [0, 30, 60, 90, 105, 140, 175, 210, 240, 264, 300, 330];
const COMBOS = [
  { name: "mid", l: 0.55, c: 0.2 },
  { name: "light", l: 0.9, c: 0.17 },
  { name: "dark", l: 0.28, c: 0.1 },
];
const SWEEP: [string, string][] = [
  ...HUES.flatMap((h) => COMBOS.map((k): [string, string] => [`h${h} ${k.name}`, `oklch(${k.l} ${k.c} ${h})`])),
  ["very light yellow #fff176", "#fff176"],
  ["neon yellow #ffeb00", "#ffeb00"],
  ["very dark navy #0b1f4d", "#0b1f4d"],
  ["pure grey #808080", "#808080"],
  ["white", "#ffffff"],
  ["black", "#000000"],
];
const NEUTRALS: [string, string][] = [
  ["default", defaultBaseColors.neutral],
  ["pure grey", "oklch(0.55 0 0)"],
  ["warm", "oklch(0.55 0.03 60)"],
  ["strong violet", "oklch(0.5 0.06 300)"],
  ["slate #64748b", "#64748b"],
];
const THEMES = ["light", "dark"] as const;
const TONES = ["accent", "success", "warning", "danger", "info", "attention"] as const;
const HUE_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];

const TOKENS = [
  "--bk-bg", "--bk-surface", "--bk-surface-2", "--bk-surface-float",
  "--bk-text", "--bk-text-heading", "--bk-text-muted", "--bk-text-faint", "--bk-line-strong", "--bk-field-surface", "--bk-on-solid",
  "--bk-media-backdrop", "--bk-on-media", "--bk-on-media-muted", "--bk-on-media-success", "--bk-on-media-danger", "--bk-accent-ring",
  "--bk-on-accent-2",
  ...[...TONES, "neutral", "accent-2", "accent-3"].flatMap((x) => [`--bk-${x}-solid`, `--bk-${x}-hover`, `--bk-on-${x}`, `--bk-${x}-text`, `--bk-${x}-soft`]),
  ...HUE_SLOTS.flatMap((n) => [`--bk-hue-${n}-solid`, `--bk-on-hue-${n}`, `--bk-hue-${n}-text`, `--bk-hue-${n}-soft`]),
];

const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
/** Any computed colour → sRGB. Falls back to painting it on a canvas for formats parseColor doesn't know. */
function toRgba(value: string): Rgba {
  const parsed = parseColor(value);
  if (parsed) return parsed;
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = value;
  canvas.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
}

const SENTINEL = "rgb(1, 2, 3)";
const host = document.createElement("div");
document.body.append(host);
afterAll(() => host.remove());

/** Resolves every token for one theme and set of base colours, the way the browser paints them. */
function resolve(theme: (typeof THEMES)[number], bases: Partial<BaseColors>) {
  const root = document.createElement("div");
  root.dataset.theme = theme;
  root.style.color = SENTINEL; // an invalid token would inherit this
  for (const [k, v] of Object.entries(bases)) if (typeof v === "string") root.style.setProperty(`--bk-${k}`, v);
  const probes = TOKENS.map((t) => {
    const s = document.createElement("span");
    s.style.color = `var(${t})`;
    root.append(s);
    return s;
  });
  host.append(root);
  const out = new Map<string, Rgba>();
  TOKENS.forEach((t, i) => {
    const value = getComputedStyle(probes[i]).color;
    if (value === SENTINEL) throw new Error(`${t} is invalid at computed-value time (${theme}, ${JSON.stringify(bases)})`);
    out.set(t, toRgba(value));
  });
  root.remove();
  return (name: string) => out.get(name)!;
}

/** Every failed guarantee as "what: ratio < min". Empty means all pass. */
function check(get: (name: string) => Rgba) {
  const sameOn = contrast(get("--bk-on-accent"), get("--bk-on-accent-2")) < 2;
  const fails: string[] = [];
  const need = (what: string, fg: Rgba, bg: Rgba, min: number) => {
    const r = contrast(fg[3] < 1 ? over(fg, bg) : fg, bg);
    if (r < min) fails.push(`${what}: ${r.toFixed(2)} < ${min}`);
  };
  const surface = get("--bk-surface");
  need("text on surface", get("--bk-text"), surface, 7);
  for (const s of ["--bk-bg", "--bk-surface", "--bk-surface-2"]) need(`text-heading on ${s}`, get("--bk-text-heading"), get(s), 4.5);
  for (const level of ["--bk-text-muted", "--bk-text-faint"])
    for (const s of ["--bk-bg", "--bk-surface", "--bk-surface-2", "--bk-surface-float"]) need(`${level} on ${s}`, get(level), get(s), 4.5);
  for (const n of HUE_SLOTS) {
    need(`on-hue-${n} on hue-${n}-solid`, get(`--bk-on-hue-${n}`), get(`--bk-hue-${n}-solid`), 4.5);
    need(`hue-${n}-text on surface`, get(`--bk-hue-${n}-text`), surface, 4.5);
    need(`hue-${n}-text on hue-${n}-soft over surface`, get(`--bk-hue-${n}-text`), over(get(`--bk-hue-${n}-soft`), surface), 4.5);
  }
  for (const x of [...TONES, "neutral", "accent-2", "accent-3"]) {
    need(`on-${x} on ${x}-solid`, get(`--bk-on-${x}`), get(`--bk-${x}-solid`), 4.5);
    need(`on-${x} on ${x}-hover`, get(`--bk-on-${x}`), get(`--bk-${x}-hover`), 4.5);
    need(`${x}-text on surface`, get(`--bk-${x}-text`), surface, 4.5);
    need(`${x}-text on ${x}-soft over surface`, get(`--bk-${x}-text`), over(get(`--bk-${x}-soft`), surface), 4.5);
    // An accent fill carries --bk-on-accent (a colourful accent keeps its colour in dark, with white text).
    if (x !== "warning" && !x.startsWith("accent")) need(`on-solid on ${x}-solid`, get("--bk-on-solid"), get(`--bk-${x}-solid`), 4.5);
  }
  // The accent gradient carries --bk-on-accent text on both ends when both accents take the same text colour
  // (two colourful accents, or two greys); a gradient from a colour to a grey is not a supported pair.
  if (sameOn) {
    need("on-accent on accent-2-solid (gradient end)", get("--bk-on-accent"), get("--bk-accent-2-solid"), 4.5);
    need("on-accent on accent-2-hover (gradient end)", get("--bk-on-accent"), get("--bk-accent-2-hover"), 4.5);
  }
  // Non-text contrast (WCAG 1.4.11): focus ring and input borders.
  need("focus ring (accent-ring) vs bg", get("--bk-accent-ring"), get("--bk-bg"), 3);
  need("focus ring (accent-ring) vs surface", get("--bk-accent-ring"), surface, 3);
  need("line-strong vs surface", get("--bk-line-strong"), surface, 3);
  // Field and switch borders default to --bk-line-strong: it must hold on the field background too (default --bk-field-fill).
  need("field border (line-strong) vs field-surface", get("--bk-line-strong"), get("--bk-field-surface"), 3);
  // Media viewer: dark in both themes, whatever is behind it.
  for (const [name, behind] of [["white", [1, 1, 1, 1]], ["black", [0, 0, 0, 1]]] as [string, Rgba][]) {
    const backdrop = over(get("--bk-media-backdrop"), behind);
    need(`on-media on media-backdrop over ${name}`, get("--bk-on-media"), backdrop, 4.5);
    need(`on-media-muted on media-backdrop over ${name}`, get("--bk-on-media-muted"), backdrop, 4.5);
    need(`on-media-success on media-backdrop over ${name}`, get("--bk-on-media-success"), backdrop, 4.5);
    need(`on-media-danger on media-backdrop over ${name}`, get("--bk-on-media-danger"), backdrop, 4.5);
  }
  return fails;
}

/** Fails with the complete list (vitest truncates long arrays in its diff). */
const expectAll = (fails: string[]) => expect(fails, `\n  ${fails.join("\n  ")}\n`).toEqual([]);

for (const theme of THEMES)
  for (const [neutralName, neutral] of NEUTRALS)
    describe(`${theme}, neutral ${neutralName}`, () => {
      it.each(SWEEP)("base colours = %s", (_, colour) => {
        const other = SWEEP[(SWEEP.findIndex(([, c]) => c === colour) + 7) % SWEEP.length][1];
        const hues = Object.fromEntries(HUE_SLOTS.map((n) => [`hue-${n}`, colour]));
        const bases = { ...Object.fromEntries(TONES.map((x) => [x, colour])), ...hues, "accent-2": other, "accent-3": colour, canvas: colour, ink: other } as Partial<BaseColors>;
        expectAll(check(resolve(theme, { ...bases, neutral })));
      });
      it("default base colours", () => {
        expectAll(check(resolve(theme, { neutral })));
      });
      // The knobs that change colour formulas keep the same guarantees (white on-solid text on a
      // light accent fill is not one of them: --bk-on-accent turns dark there).
      it.each(SWEEP)("knobs tint, accent-light, translucent lines; base colours = %s", (_, colour) => {
        const bases = Object.fromEntries(TONES.map((x) => [x, colour])) as Partial<BaseColors>;
        const knobs = { tint: "1", "accent-light": "1", "line-translucent": "1" } as Partial<BaseColors>;
        expectAll(check(resolve(theme, { ...bases, neutral, ...knobs })));
      });
      // More contrast (prefers-contrast: more sets --bk-contrast: 1): the same guarantees with the stronger tints,
      // and muted text reaches 7:1 on the surface.
      it.each(SWEEP)("knob contrast; base colours = %s", (_, colour) => {
        const bases = Object.fromEntries(TONES.map((x) => [x, colour])) as Partial<BaseColors>;
        const get = resolve(theme, { ...bases, neutral, contrast: "1" } as Partial<BaseColors>);
        const fails = check(get);
        const muted = contrast(get("--bk-text-muted"), get("--bk-surface"));
        if (muted < 7) fails.push(`text-muted on surface: ${muted.toFixed(2)} < 7`);
        expectAll(fails);
      });
      it("knob contrast with tint 1 keeps the tone texts readable on their soft tints", () => {
        const get = resolve(theme, { neutral, contrast: "1", tint: "1" } as Partial<BaseColors>);
        expectAll(check(get));
      });
    });

describe("palettes", () => {
  it("chartSeries gives eight series, the first in the hue of the accent, each at 3:1 on the page", () => {
    for (const accent of ["oklch(0.55 0.2 278)", "oklch(0.5 0.1 172)", "oklch(0.56 0.2 355)", "oklch(0.7 0.15 95)"]) {
      const list = chartSeries(accent);
      expect(list).toHaveLength(8);
      expect(new Set(list).size).toBe(8);
      const hue = srgbToOklch(parseColor(accent)!).h;
      expect(hueDistance(srgbToOklch(parseColor(lightValue(list[0]))!).h, hue)).toBeLessThan(5);
      for (const color of list) {
        for (const ground of ["#ffffff", "#f9fafb"]) expect(contrast(parseColor(lightValue(color))!, parseColor(ground)!)).toBeGreaterThanOrEqual(3);
        for (const ground of ["#18191d", "#0e0f12"]) expect(contrast(parseColor(darkValue(color))!, parseColor(ground)!)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("a palette with a chart list sets the chart series", () => {
    const el = document.createElement("div");
    applyPalette("forest", el);
    expect(el.style.getPropertyValue("--bk-chart-1")).toBe(palettes.forest.colors.chart[0]);
    expect(el.style.getPropertyValue("--bk-chart-8")).toBe(palettes.forest.colors.chart[7]);
  });

  for (const [name, p] of Object.entries(palettes))
    for (const theme of THEMES)
      it(`${name} (${theme}) keeps every contrast guarantee`, () => {
        expectAll(check(resolve(theme, p.colors)));
      });

  it("keep their accent away from the status hues", () => {
    for (const [name, p] of Object.entries(palettes)) {
      const statuses = { ...defaultBaseColors, ...p.colors };
      expect(hueDistanceWarnings(p.colors.accent ?? defaultBaseColors.accent, statuses), name).toEqual([]);
    }
  });

  it("paletteFromColors gives a list of colours its roles", () => {
    const p = paletteFromColors(["#780000", "#c1121f", "#fdf0d5", "#003049", "#669bbc"]);
    expect(p.canvas).toBe("#fdf0d5");
    expect(lightValue(p.ink!)).toBe("#003049");
    expect(p.ink).toMatch(/^light-dark\(#003049, oklch\(0\.95 /);
    expect([p.accent, p["accent-2"], p["accent-3"]]).toEqual(["#c1121f", "#780000", "#669bbc"]);
    expect(Number(p["bg-dark"])).toBeLessThanOrEqual(0.18);
    expect(Number(p["ink-lightness"])).toBeGreaterThan(Number(p["bg-dark"]));
    expect(Number(p["bg-light"])).toBeGreaterThanOrEqual(0.93);
    expect(p.neutral).toMatch(/^oklch\(0\.55 /);
    // No light and no dark colour: no canvas and no ink; a light accent gets light fills.
    const pale = paletteFromColors(["#ccd5ae", "#d4a373"]);
    expect(pale.canvas).toBeUndefined();
    expect(pale.ink).toBeUndefined();
    expect(pale["accent-light"]).toBe("1");
    expect(paletteFromColors(["not a colour"])).toEqual({});
  });

  it("paletteFromColors takes the colours of the dark theme in the same roles", () => {
    const p = paletteFromColors(["#780000", "#c1121f", "#fdf0d5", "#003049", "#669bbc"], ["#0b1a26", "#edf1f5", "#e5383b", "#8ab8d6", "#c1121f"]);
    expect(p.canvas).toBe("light-dark(#fdf0d5, #0b1a26)");
    expect(p.ink).toBe("light-dark(#003049, #edf1f5)");
    expect(p.accent).toBe("light-dark(#c1121f, #e5383b)");
    for (const theme of THEMES) expectAll(check(resolve(theme, p)));
  });

  for (const theme of THEMES)
    it(`a palette of colours keeps every contrast guarantee (${theme})`, () => {
      for (const list of [["#ff220c", "#d33e43", "#9b7874", "#666370", "#1c1f33"], ["#8d7471", "#c1b8b3", "#1a7abf", "#125e8a", "#204b57"], ["#606c38", "#283618", "#fefae0", "#dda15e", "#bc6c25"]])
        expectAll(check(resolve(theme, paletteFromColors(list))));
    });

  it("hueDistanceWarnings flags an accent next to a status hue, ignores greys", () => {
    const w = hueDistanceWarnings("oklch(0.55 0.15 150)");
    expect(w.map((x) => x.status)).toEqual(["success"]);
    expect(w[0].message).toMatch(/success/);
    expect(hueDistanceWarnings("#7c3aed")).toEqual([]);
    expect(hueDistanceWarnings("#333333")).toEqual([]);
  });

  it("applyPalette sets the base colours inline, scoping non-root elements", () => {
    const el = document.createElement("div");
    host.append(el);
    applyPalette("forest", el);
    expect(el.hasAttribute("data-bk-scope")).toBe(true);
    expect(el.style.getPropertyValue("--bk-accent")).toBe(palettes.forest.colors.accent);
    applyPalette({ accent: "#e8590c" }, el);
    expect(el.style.getPropertyValue("--bk-accent")).toBe("#e8590c");
    expect(el.style.getPropertyValue("--bk-success")).toBe(""); // left over from forest: removed
    applyPalette("graphite");
    expect(document.documentElement.hasAttribute("data-bk-scope")).toBe(false);
    expect(document.documentElement.style.getPropertyValue("--bk-neutral")).toBe(palettes.graphite.colors.neutral);
    for (const x of ["accent", "neutral", "success", "warning", "danger", "info"]) document.documentElement.style.removeProperty(`--bk-${x}`);
    el.remove();
  });

  it("a palette may set accent-light; one without it sets 0, also in a scope under a page with it", () => {
    const page = document.createElement("div");
    const preview = document.createElement("div");
    page.append(preview);
    host.append(page);
    applyPalette({ accent: "oklch(0.5 0.095 168)", neutral: "oklch(0.46 0.02 165)", "accent-light": "1" }, page);
    expect(page.style.getPropertyValue("--bk-accent-light")).toBe("1");
    applyPalette({ accent: "#e8590c" }, preview);
    expect(getComputedStyle(preview).getPropertyValue("--bk-accent-light").trim()).toBe("0");
    page.remove();
  });
});

describe("quiet base colours", () => {
  // Chromium drops the hue of a colour with little chroma when it converts it to OKLCH, and paints "none" as hue 0
  // (pink). The page and the text of an app with quiet hex colours then turned mauve. The derived colours keep the hue.
  const paint = (theme: "light" | "dark", vars: Record<string, string>, token: string) => {
    const scope = document.createElement("div");
    scope.setAttribute("data-bk-scope", "");
    scope.setAttribute("data-theme", theme);
    for (const [k, v] of Object.entries(vars)) scope.style.setProperty(k, v);
    const probe = document.createElement("div");
    probe.style.backgroundColor = `var(${token})`;
    scope.append(probe);
    host.append(scope);
    const colour = srgbToOklch(toRgba(getComputedStyle(probe).backgroundColor));
    scope.remove();
    return colour;
  };
  const hueGap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

  it("a dark blue, a dark green and a warm light page keep their hue", () => {
    const blue = { "--bk-canvas": "light-dark(#f7f4ee, #12161a)", "--bk-ink": "#1c2a35" };
    const green = { "--bk-canvas": "light-dark(#fefae0, #151811)" };
    for (const [vars, theme, hue] of [[blue, "dark", 248], [green, "dark", 125], [blue, "light", 84]] as const) {
      for (const token of ["--bk-bg", "--bk-surface-2"]) {
        const c = paint(theme, vars, token);
        expect(c.c, `${token} ${theme} keeps some chroma`).toBeGreaterThan(0.002);
        expect(hueGap(c.h, hue), `${token} ${theme} hue ${c.h.toFixed(0)}, expected ${hue}`).toBeLessThan(25);
      }
    }
  });

  it("a quiet hex neutral keeps its hue in the lines and the muted text", () => {
    const vars = { "--bk-neutral": "#6b7280" };
    for (const theme of THEMES) {
      const c = paint(theme, vars, "--bk-text-muted");
      expect(hueGap(c.h, 264), `${theme} hue ${c.h.toFixed(0)}`).toBeLessThan(25);
    }
  });
});

describe("accent text in warm colours", () => {
  const WARM = Array.from({ length: 24 }, (_, i) => 15 + i * 5);

  it.each([["the default contrast", {}], ["more contrast", { contrast: "1" }], ["stronger tints", { tint: "1" }]])("holds 4.5:1 on white and on the soft accent, with %s", (_, knobs) => {
    const fails: string[] = [];
    for (const h of WARM)
      for (const { l, c } of [...COMBOS, { l: 0.65, c: 0.15 }, { l: 0.75, c: 0.1 }]) {
        const colour = `oklch(${l} ${c} ${h})`;
        const get = resolve("light", { accent: colour, "accent-2": colour, "accent-3": colour, ...knobs } as Partial<BaseColors>);
        for (const x of ["accent", "accent-2", "accent-3"]) {
          const text = get(`--bk-${x}-text`);
          for (const [on, bg] of [["white", [1, 1, 1, 1]], ["soft", over(get(`--bk-${x}-soft`), get("--bk-surface"))]] as [string, Rgba][]) {
            const ratio = contrast(text, bg);
            if (ratio < 4.5) fails.push(`${x} ${colour} on ${on}: ${ratio.toFixed(2)}`);
          }
        }
      }
    expectAll(fails);
  });

  it.each([["terracotta", "#c2622d"], ["orange", "#f97316"], ["amber", "#f59e0b"]])("%s keeps its hue as text", (_, colour) => {
    const base = srgbToOklch(toRgba(colour));
    const text = srgbToOklch(resolve("light", { accent: colour })("--bk-accent-text"));
    expect(hueDistance(text.h, base.h), `hue ${text.h.toFixed(1)}, expected ${base.h.toFixed(1)}`).toBeLessThan(7);
    expect(text.l).toBeGreaterThan(0.49);
  });
});

describe("colour lint", () => {
  /**
   * Components take every colour from a token. Literal colours (hex, rgb(), hsl(), hwb(), lab(),
   * lch(), oklch() with literal numbers) are violations. System colours inside forced-colors
   * blocks (CanvasText, Highlight) are fine.
   *
   * KNOWN lists literals that exist today and still need a token; they are reported, not failed.
   * Anything not in it fails with file:line. Remove an entry once the component is fixed.
   */
  const KNOWN: Record<string, string[]> = {
    "bk-avatar.ts": ["oklch(0.9 0.05 var(--_bk-hue-h", "oklch(0.36 0.06 var(--_bk-hue-h", "oklch(0.38 0.09 var(--_bk-hue-h", "oklch(0.9 0.06 var(--_bk-hue-h"], // generated initials colours per name hue
  };
  /**
   * CONTENT lists literals that are the content itself, not a style: the colour model of the colour
   * panel (hue rainbow, saturation and brightness ramps), the chosen colour and the colour text it
   * writes, and its `rgba` getter. They never get a token. Comment lines are not checked.
   */
  const CONTENT: Record<string, string[]> = {
    "bk-color-panel.ts": ["hsl(var(--_bk-color-panel-h", ...[0, 60, 120, 180, 240, 300, 360].map((h) => `hsl(${h} 100% 50%`), "rgb(${byte(r", "hsl(${round(h, 1", "rgb(${r} ${g} ${b}", "rgb(${r} ${g} ${b} / ${a}", "rgba("],
  };
  // Matches the head of a literal up to its first ")" or the end of the line: `oklch(1 0 0 / 0.12`.
  const literal = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch)\([^)]*|\boklch\(\s*[\d.][^)]*/gi;
  const files = import.meta.glob(["./components/*.ts", "!./components/*.stories.ts", "!./components/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;

  it("finds the component sources", () => expect(Object.keys(files).length).toBeGreaterThan(20));

  it("components contain no colour literals", () => {
    const fails: string[] = [], known: string[] = [];
    for (const [path, src] of Object.entries(files)) {
      const file = path.split("/").pop()!;
      src.split("\n").forEach((line, i) => {
        if (/^\s*(\*|\/\/|\/\*)/.test(line)) return;
        for (const [m] of line.matchAll(literal)) {
          if (CONTENT[file]?.includes(m)) continue;
          // `#` followed by hex-looking text in selectors/URLs (`#add`) is not a colour when used as an id.
          if (m.startsWith("#") && !/[:\s,(]#[0-9a-f]{3,8}\b/i.test(` ${line}`)) continue;
          (KNOWN[file]?.includes(m) ? known : fails).push(`${file}:${i + 1}: ${m}`);
        }
      });
    }
    if (known.length) console.warn(`Known colour literals still to replace by tokens:\n  ${known.join("\n  ")}`);
    expectAll(fails);
  });
});
