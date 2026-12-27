const inter = '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
const jetbrains = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const plex = '"IBM Plex Sans", system-ui, sans-serif';
const plexMono = '"IBM Plex Mono", ui-monospace, monospace';
const figtree = '"Figtree Variable", "Figtree", system-ui, sans-serif';
const serif = '"Source Serif 4 Variable", Georgia, serif';
const condensed = '"Barlow Condensed", "Arial Narrow", sans-serif';
const bagel = '"Bagel Fat One", system-ui, sans-serif';
const headingBase = {
  "--bk-font-display": "var(--bk-font)",
  "--bk-font-heading": "var(--bk-font)",
  "--bk-font-label": "var(--bk-font)",
  "--bk-weight-display": "var(--bk-weight-semibold)",
  "--bk-weight-heading": "var(--bk-weight-semibold)",
  "--bk-transform-display": "none",
  "--bk-transform-heading": "none",
  "--bk-style-display": "normal",
  "--bk-style-heading": "normal",
  "--bk-tracking-display": "-0.02em",
  "--bk-tracking-heading": "-0.02em",
  "--bk-label-transform": "none",
  "--bk-label-tracking": "normal"
};
const textBase = { "--bk-font": inter, "--bk-font-mono": jetbrains };
const fonts = {
  inter: {
    label: "Inter",
    description: "Neutral and clear: the font of the library.",
    heading: { "--bk-font-display": inter, "--bk-font-heading": inter },
    text: {}
  },
  plex: {
    label: "IBM Plex Sans",
    description: "Technical and calm, with IBM Plex Mono for code.",
    heading: { "--bk-font-display": plex, "--bk-font-heading": plex, "--bk-tracking-display": "-0.01em", "--bk-tracking-heading": "-0.01em" },
    text: { "--bk-font": plex, "--bk-font-mono": plexMono }
  },
  figtree: {
    label: "Figtree",
    description: "Friendly and open, with bold headings: a service, a shop, a community.",
    heading: {
      "--bk-font-display": figtree,
      "--bk-font-heading": figtree,
      "--bk-weight-display": "var(--bk-weight-bold)",
      "--bk-weight-heading": "var(--bk-weight-bold)"
    },
    text: { "--bk-font": figtree }
  },
  serif: {
    label: "Source Serif",
    description: "A serif for a magazine, a journal or long texts.",
    heading: {
      "--bk-font-display": serif,
      "--bk-font-heading": serif,
      "--bk-tracking-display": "-0.01em",
      "--bk-tracking-heading": "-0.01em"
    },
    text: { "--bk-font": serif }
  },
  condensed: {
    label: "Barlow Condensed",
    description: "Narrow capitals for the headings and the labels: sport, events, news, a shop.",
    heading: {
      "--bk-font-display": condensed,
      "--bk-font-heading": condensed,
      "--bk-font-label": condensed,
      "--bk-weight-display": "var(--bk-weight-bold)",
      "--bk-weight-heading": "var(--bk-weight-bold)",
      "--bk-transform-display": "uppercase",
      "--bk-transform-heading": "uppercase",
      "--bk-tracking-display": "0.01em",
      "--bk-tracking-heading": "0.02em",
      "--bk-label-transform": "uppercase",
      "--bk-label-tracking": "0.08em"
    }
  },
  bagel: {
    label: "Bagel Fat One",
    description: "Heavy round capitals: loud and friendly.",
    heading: {
      "--bk-font-display": bagel,
      "--bk-font-heading": bagel,
      "--bk-weight-display": "var(--bk-weight-regular)",
      "--bk-weight-heading": "var(--bk-weight-regular)",
      "--bk-transform-display": "uppercase",
      "--bk-transform-heading": "uppercase",
      "--bk-tracking-display": "0",
      "--bk-tracking-heading": "0.01em",
      "--bk-label-transform": "uppercase",
      "--bk-label-tracking": "0.06em"
    }
  },
  mono: {
    label: "JetBrains Mono",
    description: "A code font for the headings: a developer tool or a technical site.",
    heading: { "--bk-font-display": jetbrains, "--bk-font-heading": jetbrains, "--bk-tracking-heading": "-0.01em" }
  },
  "plex-mono": {
    label: "IBM Plex Mono",
    description: "The code font of IBM Plex for the headings: goes with IBM Plex Sans.",
    heading: { "--bk-font-display": plexMono, "--bk-font-heading": plexMono, "--bk-tracking-heading": "-0.01em" }
  }
};
function headingTokens(font) {
  return { ...headingBase, ...fonts[font].heading };
}
function textTokens(font) {
  return { ...textBase, ...fonts[font].text };
}
function fontTokens({ heading, text }) {
  return { ...text ? textTokens(text) : {}, ...heading ? headingTokens(heading) : {} };
}
const applied = /* @__PURE__ */ new WeakMap();
function applyFonts(choice, el = document.documentElement) {
  const tokens = fontTokens(choice);
  for (const name of applied.get(el) ?? [])
    el.style.removeProperty(name);
  for (const [name, value] of Object.entries(tokens))
    el.style.setProperty(name, value);
  applied.set(el, Object.keys(tokens));
  if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme"))
    el.setAttribute("data-bk-scope", "");
  return tokens;
}
export {
  applyFonts,
  fontTokens,
  fonts,
  headingTokens,
  textTokens
};
//# sourceMappingURL=typefaces.js.map
