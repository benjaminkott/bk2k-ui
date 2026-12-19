// The same card in four finished looks, in the hero of the home page and of the theming page. vite.config.js writes the cards
// and their CSS into the page, so they have their look in the first paint. The home page only shows the looks. On the
// theming page a button applies the look of its card to the whole site (page.js, customize.js).
import { looks } from "../src/looks.ts";
import { palettes, paletteVars } from "../src/palettes.ts";
import { headingTokens, textTokens } from "../src/typefaces.ts";
import { defaultBaseColors } from "../src/tokens.ts";

/** The looks of the library of the cards, next to the look of this site: the name on the card, the palette, the font of the headings and of the text. */
const SHOWN = {
  editorial: ["Editorial", "fiery-ocean", "serif", "serif"],
  rounded: ["Round", "summer-fields", "figtree", "figtree"],
  sharp: ["Sharp", "ocean", "condensed", "plex"],
};

/** A look changes the colours, the shapes and the fonts. The sizes stay (SIZES in customize.js). */
const withoutSizes = (tokens) => Object.fromEntries(Object.entries(tokens).filter(([name]) => !/^--bk-(space|control|text)-scale$/.test(name)));

/** The knobs with the values of the library. A card starts from them, so it does not inherit the look that the visitor gave the page. */
const BASE = {
  ...Object.fromEntries(Object.entries(defaultBaseColors).map(([name, value]) => [`--bk-${name}`, value])),
  "--bk-bg-light": "0.985", "--bk-bg-dark": "0.15",
  "--bk-radius-scale": "1.4", "--bk-line-strength": "1", "--bk-shadow-strength": "1.5", "--bk-control-shadow-strength": "1",
  "--bk-space-scale": "1", "--bk-control-scale": "1", "--bk-text-scale": "1", "--bk-motion": "1", "--bk-field-fill": "0", "--bk-line-translucent": "0",
  "--bk-gradient": "0", "--bk-glow-strength": "0", "--bk-tint": "0", "--bk-current-tint": "0", "--bk-accent-light": "0", "--bk-type-fluid": "0",
  ...textTokens("inter"), ...headingTokens("inter"),
};
/** The optional knobs have no value in the library: `initial` gives the components their own default again. */
const OPTIONAL = ["radius-control", "radius-chip", "label-weight", "group-label-transform", "control-weight"];

const rule = (selector, tokens) => `${selector} { ${Object.entries(tokens).map(([name, value]) => `${name}: ${value};`).join(" ")} }`;
const colours = (colors) => Object.fromEntries(Object.entries(paletteVars(colors, true)).map(([name, value]) => [name, value || BASE[name] || "initial"]));

export const lookStyles = () => [
  rule(".look", { ...BASE, ...Object.fromEntries(OPTIONAL.map((name) => [`--bk-${name}`, "initial"])) }),
  // The values of bk.css.
  rule(".look-site", { ...colours({ ...palettes.indigo.colors, accent: "#4f46e5", "accent-2": "#ec4899" }), "--bk-gradient": "1" }),
  ...Object.entries(SHOWN).map(([name, [, palette, heading, text]]) => rule(`.look-${name}`, { ...colours(palettes[palette].colors), ...withoutSizes(looks[name].tokens), ...textTokens(text), ...headingTokens(heading) })),
].join("\n");

/** The cards. With `apply` each one has a button. */
export const lookCards = (apply) => `<bk-grid slot="media" cols="2"${apply ? ' id="look-choice"' : ""} class="looks">
${[["", ["This site", "", "", ""]], ...Object.entries(SHOWN)].map(([look, [label, palette, heading, text]]) => `      <bk-card class="look look-${look || "site"}" data-bk-scope data-look="${look}" data-palette="${palette}" data-heading-font="${heading}" data-text-font="${text}" heading="${label}" level="2" padding="sm">
        ${apply ? `<bk-button slot="actions" size="sm" variant="solid" tone="accent" aria-label="Apply: ${label}">Apply</bk-button>` : '<bk-chip slot="actions" tone="accent">New</bk-chip>'}
        <bk-stat label="Signups" value="1284" delta="0.18" delta-format='{"style":"percent"}'></bk-stat>
        <bk-chart-sparkline label="Signups per day" variant="bar" values="12,18,21,19,24,15,14,17,22,26,23,29"></bk-chart-sparkline>
      </bk-card>`).join("\n")}
    </bk-grid>`;
