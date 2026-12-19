// The knobs of the customizer (partials/customizer.html), on the site pages and on the example pages.
// Each knob sets one token (data-token) on the root of the look: :root on the site, the root element of an example there.
// A preset of the library (a palette, a shape, a density, a font of the headings or of the text) sets the knobs of its kind (data-kind) and its other tokens. A knob that
// the preset does not set goes back to the default of the library (data-default). The visitor can then change each knob.
import { html } from "lit";
import "./customizer.css";
import { densities, looks, shapes } from "@bk2k/ui/looks.js";
import { fonts, headingTokens, textTokens } from "@bk2k/ui/typefaces.js";
import "./fonts.css";
import { palettes, paletteVars } from "@bk2k/ui/palettes.js";
import { getTheme, setTheme, THEME_CHANGE_EVENT } from "@bk2k/ui/theme.js";

const STORE = "bk2k-site-look";
/** The theme of the site and of the examples (partials/head.html applies it before the first paint). */
const THEME = "bk2k-site-theme";
/** A look changes the colours, the shapes and the fonts. The sizes stay, so the page does not move under the pointer. */
const SIZES = new Set(["--bk-space-scale", "--bk-control-scale", "--bk-text-scale"]);

/** The value of a knob as a CSS value, or null when the knob is off. */
const valueOf = (k) => {
  if (k.localName === "bk-switch") return k.checked ? k.dataset.on : null;
  const v = String(k.value ?? "");
  return v && k.dataset.unit ? v + k.dataset.unit : v || null;
};
/** Puts a CSS value into a knob. */
const setKnob = (k, value) => {
  if (k.localName === "bk-switch") k.checked = value === k.dataset.on;
  else k.value = k.dataset.unit ? String(value ?? "").replace(k.dataset.unit, "") : value ?? "";
};
/** Adds the options of a preset select: the own look first, then each preset. The rows show the descriptions. */
const fill = (select, own, entries) => {
  if (!select) return;
  select.append(new Option(own, ""), ...entries.map(([name, p]) => new Option(p.label, name)));
};

/** The edge of a preview: the same hairline in each row. */
const EDGE = "rgb(128 128 128 / 0.55)";

/**
 * A row of a preset select: the preview in a column of one width, then the name and the description below each other.
 * So the names and the descriptions of all selects start on one edge. The own look shows an icon in the column. In the
 * closed select the row has a fixed height and sits on the middle of the line: a preview without text (the rows of a
 * density) gives the row no baseline, so a baseline alignment would move its name down.
 */
const row = (preview, label, description) => html`<span style="display: inline-flex; vertical-align: middle; min-block-size: 1.5rem; align-items: center; gap: 0.625rem">
  <span style="inline-size: 4rem; flex: none; display: inline-flex; align-items: center; gap: 0.25rem">${preview}</span>
  <span style="display: flex; flex-direction: column; min-inline-size: 0; max-inline-size: 20rem">${label}${description
    ? html`<span style="color: var(--bk-text-muted); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body); white-space: normal">${description}</span>`
    : ""}</span></span>`;

/**
 * The renderOption and renderValue of a preset select. `preview(name)` draws the preview of a preset; `source` has the
 * description of each preset. The list shows the descriptions, the closed select only the name.
 */
const presetRows = (preview, source) => {
  const draw = (option, label, withDescription) => option.value
    ? row(preview(option.value), label, withDescription ? source[option.value]?.description : "")
    : row(html`<bk-icon name="history"></bk-icon>`, label);
  return { renderOption: (o, label) => draw(o, label, true), renderValue: (o) => draw(o, o.label, false) };
};

/** A palette: three swatches (accent, second accent, grey). */
const palettePreview = (name) => {
  const c = palettes[name].colors;
  const dot = (color) => html`<span style="inline-size: 1rem; block-size: 1rem; border-radius: 50%; background: ${color}; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12)"></span>`;
  return html`${dot(c.accent)}${dot(c["accent-2"] ?? c.accent)}${dot(c.neutral)}`;
};

/** A shape: a small card with a button in its corners, its line and its shadow. */
const shapePreview = (name) => {
  const t = shapes[name].tokens;
  const scale = Number(t["--bk-radius-scale"]);
  const line = Number(t["--bk-line-strength"]);
  const shadow = Number(t["--bk-shadow-strength"]);
  const pill = /radius-full/.test(t["--bk-radius-control"]);
  return html`<span style="display: inline-flex; align-items: end; padding: 0.25rem; inline-size: 3rem; block-size: 1.5rem; border: ${line >= 1.3 ? 2 : 1}px solid ${`rgb(128 128 128 / ${Math.min(1, 0.25 + 0.4 * line)})`}; border-radius: ${(scale * 6).toFixed(1)}px;
      box-shadow: 0 1px ${(shadow * 2).toFixed(1)}px rgb(0 0 0 / ${(shadow * 0.2).toFixed(2)}); background: var(--bk-layer-raised-bg, Canvas)">
      <span style="inline-size: 1.5rem; block-size: 0.625rem; border-radius: ${pill ? "999px" : `${(scale * 2).toFixed(1)}px`}; background: var(--bk-accent-solid, currentColor)"></span>
    </span>`;
};

/** A density: three rows whose height and gap follow the density. */
const densityPreview = (name) => {
  const t = densities[name].tokens;
  const space = Number(t["--bk-space-scale"]);
  const control = Number(t["--bk-control-scale"]);
  const bar = html`<span style="block-size: ${(4 * control).toFixed(1)}px; border-radius: 2px; background: ${EDGE}"></span>`;
  return html`<span style="display: inline-flex; flex-direction: column; justify-content: center; gap: ${((space - 0.7) * 12).toFixed(1)}px; inline-size: 3rem; block-size: 1.5rem">${bar}${bar}${bar}</span>`;
};

/** A font: "Ag" in the font, in the case and the weight of its role. */
const fontPreview = (role) => (name) => {
  const t = role === "heading" ? headingTokens(name) : textTokens(name);
  const family = role === "heading" ? t["--bk-font-heading"] : t["--bk-font"];
  const style = role === "heading" ? `font-weight: ${t["--bk-weight-heading"]}; text-transform: ${t["--bk-transform-heading"]}` : "";
  return html`<span style="font-family: ${family}; font-size: 1.125rem; ${style}">Ag</span>`;
};

/**
 * @param {{ target: () => HTMLElement, selector: string, persist?: boolean, own?: string }} o
 * `persist` keeps the look in localStorage for every page of the site. On the site the CSS tab lists each value that
 * differs from the library; on an example (`persist` false) only what the visitor changed.
 */
export function customize({ target, selector, persist = false, own = "The look of this site" }) {
  const knobs = [...document.querySelectorAll(".knobs [data-token]")];
  const byToken = new Map(knobs.map((k) => [k.dataset.token, k]));
  const bridge = document.getElementById("bridge");
  const paletteSelect = document.getElementById("preset-palette");
  const shapeSelect = document.getElementById("preset-shape");
  const densitySelect = document.getElementById("preset-density");
  const headingSelect = document.getElementById("preset-heading-font");
  const textSelect = document.getElementById("preset-text-font");
  fill(paletteSelect, own, Object.entries(palettes));
  fill(shapeSelect, own, Object.entries(shapes));
  fill(densitySelect, own, Object.entries(densities));
  fill(headingSelect, own, Object.entries(fonts));
  fill(textSelect, own, Object.entries(fonts).filter(([, f]) => "text" in f));
  // Each preset shows a small preview in its row and in the closed box.
  if (paletteSelect) Object.assign(paletteSelect, presetRows(palettePreview, palettes));
  if (shapeSelect) Object.assign(shapeSelect, presetRows(shapePreview, shapes));
  if (densitySelect) Object.assign(densitySelect, presetRows(densityPreview, densities));
  if (headingSelect) Object.assign(headingSelect, presetRows(fontPreview("heading"), fonts));
  if (textSelect) Object.assign(textSelect, presetRows(fontPreview("text"), fonts));

  let saved = {};
  try { saved = persist ? JSON.parse(localStorage.getItem(STORE) || "{}") : {}; } catch {}
  const state = { look: saved.look ?? "", palette: saved.palette ?? "", shape: saved.shape ?? "", density: saved.density ?? "", headingFont: saved.headingFont ?? "", textFont: saved.textFont ?? "", changes: new Map(Object.entries(saved.changes ?? {})) };
  /** The knob values with the presets in place: a knob shows a change against them. */
  const begin = new Map();
  /** The knobs whose token has the value of the library on the target (the minifier can write it another way). */
  const atDefault = new Set();
  /** The tokens that the code wrote on the target, so a new write removes them first. */
  let written = persist ? Object.keys(saved.tokens ?? {}) : [];

  /** The tokens of the chosen presets; a knob of the kind of a preset that it does not set has the library default. */
  const presetTokens = (el) => {
    const tokens = {};
    const scope = el !== document.documentElement;
    if (state.palette) {
      for (const k of knobs) if (k.dataset.kind === "palette") tokens[k.dataset.token] = k.dataset.default ?? null;
      for (const [name, value] of Object.entries(paletteVars(palettes[state.palette].colors, scope))) if (value) tokens[name] = value;
    }
    if (state.look) for (const [name, value] of Object.entries(looks[state.look].tokens)) if (!SIZES.has(name)) tokens[name] = value;
    // The shape, the density and the fonts apply on top of a look.
    // A shape, a density and each font set a complete set of their knobs. The font of the headings comes last: it can
    // name the font of the text.
    if (state.shape) Object.assign(tokens, shapes[state.shape].tokens);
    if (state.density) Object.assign(tokens, densities[state.density].tokens);
    if (state.textFont) Object.assign(tokens, textTokens(state.textFont));
    if (state.headingFont) Object.assign(tokens, headingTokens(state.headingFont));
    return tokens;
  };
  /** Sets the tokens on the target: first the presets, then the changes of the visitor. */
  const paint = (withChanges) => {
    const el = target();
    for (const name of written) el.style.removeProperty(name);
    const tokens = { ...presetTokens(el), ...(withChanges ? Object.fromEntries(state.changes) : {}) };
    for (const [name, value] of Object.entries(tokens)) if (value !== null) el.style.setProperty(name, value);
    written = Object.keys(tokens);
    return tokens;
  };
  /** Reads the value of each knob from the target: a probe resolves colours (light-dark(), relative colours). */
  const readKnobs = async () => {
    const el = target();
    const cs = getComputedStyle(el);
    const probe = document.createElement("span");
    probe.hidden = true;
    el.append(probe);
    for (const k of knobs) {
      const token = k.dataset.token;
      const raw = cs.getPropertyValue(token).trim();
      const d = k.dataset.default;
      const resolve = (v) => ((probe.style.color = v), getComputedStyle(probe).color);
      const same = !raw || raw === d || (k.localName === "bk-input-color" ? d && resolve(raw) === resolve(d) : d && parseFloat(raw) === parseFloat(d) && `${parseFloat(raw)}`.length > 0 && !Number.isNaN(parseFloat(raw)));
      if (same) atDefault.add(k);
      else atDefault.delete(k);
      let value = raw || k.dataset.default || (k.localName === "bk-switch" ? "" : k.getAttribute("value"));
      if (k.localName === "bk-input-color") {
        probe.style.color = `var(${token}, ${k.dataset.default ?? "transparent"})`;
        value = getComputedStyle(probe).color;
      }
      setKnob(k, value);
    }
    probe.remove();
    await Promise.all(knobs.map((k) => k.updateComplete));
  };
  /** Writes the look on the target, the knobs, the rule of the CSS tab and the stored look. */
  const render = async () => {
    // The knobs start from the presets alone, then the changes of the visitor apply on top.
    paint(false);
    await readKnobs();
    for (const k of knobs) begin.set(k, valueOf(k));
    for (const [token, value] of state.changes) if (byToken.has(token)) setKnob(byToken.get(token), value);
    const tokens = paint(true);
    if (paletteSelect) paletteSelect.value = state.palette;
    if (shapeSelect) shapeSelect.value = state.shape;
    if (densitySelect) densitySelect.value = state.density;
    if (headingSelect) headingSelect.value = state.headingFont;
    if (textSelect) textSelect.value = state.textFont;
    const lines = [];
    if (persist) {
      // The site: each value that differs from the library, the knobs in their order, then the other tokens of a preset.
      for (const k of knobs) {
        const token = k.dataset.token;
        // A knob without a change and without a preset: listed when the target has another value than the library.
        const value = token in tokens ? tokens[token] : atDefault.has(k) ? null : valueOf(k);
        if (value !== null && value !== k.dataset.default) lines.push(`  ${token}: ${value};`);
      }
      for (const [token, value] of Object.entries(tokens)) if (!byToken.has(token) && value) lines.push(`  ${token}: ${value};`);
      const kept = Object.fromEntries(Object.entries(tokens).filter(([, v]) => v !== null));
      localStorage.setItem(STORE, JSON.stringify({ ...state, changes: Object.fromEntries(state.changes), tokens: kept }));
    } else {
      for (const [token, value] of Object.entries(tokens)) if (value) lines.push(`  ${token}: ${value};`);
    }
    if (bridge) bridge.textContent = `${selector} {\n${lines.join("\n") || "  /* No change yet. */"}\n}`;
    await Promise.all(knobs.map((k) => k.updateComplete));
    dispatchEvent(new CustomEvent("bk2k-look", { detail: { ...state, changes: Object.fromEntries(state.changes) } }));
  };
  // One render at a time. The events that a render causes when it sets the knobs do not count as changes.
  let busy = Promise.resolve();
  let rendering = false;
  const queue = () => (busy = busy.then(async () => {
    rendering = true;
    try { await render(); } finally { rendering = false; }
  }));
  /** A knob that the visitor moved: a change against the presets, or no change when it is back at its start. */
  const onKnob = (e) => {
    if (rendering) return;
    const k = e.currentTarget;
    const value = valueOf(k);
    if (value === begin.get(k)) state.changes.delete(k.dataset.token);
    else state.changes.set(k.dataset.token, value);
    queue();
  };

  /** A preset replaces the changes of its kind. */
  const preset = (key, kind, name) => {
    state[key] = name;
    for (const [token] of state.changes) if (byToken.get(token)?.dataset.kind === kind) state.changes.delete(token);
    return queue();
  };

  /** A look, its palette and its fonts replace all presets and changes. Without them it is the look of the site. */
  const useLook = ({ look = "", palette = "", headingFont = "", textFont = "" } = {}) => {
    Object.assign(state, { look, palette, shape: "", density: "", headingFont, textFont, changes: new Map() });
    return queue();
  };

  const parts = [...knobs, paletteSelect, shapeSelect, densitySelect, headingSelect, textSelect].filter(Boolean);
  const started = Promise.all(parts.map((k) => customElements.whenDefined(k.localName))).then(() => {
    for (const k of knobs) {
      k.addEventListener("input", onKnob);
      k.addEventListener("change", onKnob);
    }
    const choose = (key, kind) => (e) => { if (!rendering) void preset(key, kind, e.currentTarget.value); };
    paletteSelect?.addEventListener("change", choose("palette", "palette"));
    shapeSelect?.addEventListener("change", choose("shape", "shape"));
    densitySelect?.addEventListener("change", choose("density", "density"));
    headingSelect?.addEventListener("change", choose("headingFont", "heading-font"));
    textSelect?.addEventListener("change", choose("textFont", "text-font"));
    // The theme: the segmented control forces light or dark, or follows the system. A switch elsewhere (the theme
    // button of the site, the theme menu of an example) updates it.
    const themeChoice = document.getElementById("theme-choice");
    if (themeChoice) {
      themeChoice.value = getTheme();
      themeChoice.addEventListener("change", () => setTheme(themeChoice.value, { storageKey: THEME }));
      // The knobs show the values of the new theme (an example can set other colours in the dark theme).
      addEventListener(THEME_CHANGE_EVENT, () => { themeChoice.value = getTheme(); queue(); });
    }
    document.getElementById("reset-look")?.addEventListener("click", () => {
      void useLook();
    });
    return queue();
  });
  return {
    /** Writes the look again, for example on a new root element after the example rendered another screen. */
    apply: () => started.then(() => { written = []; return queue(); }),
    /** Applies a look, a palette and fonts of the library, or nothing for the look of the site. */
    look: (choice) => started.then(() => useLook(choice)),
  };
}
