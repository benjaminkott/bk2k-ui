// The knobs of the customizer (partials/customizer.html), on the site pages and on the example pages.
// Each knob sets one token (data-token) on the root of the look: :root on the site, the root element of an example there.
// A preset of the library (a palette, a look) sets the knobs of its kind (data-kind) and its other tokens. A knob that
// the preset does not set goes back to the default of the library (data-default). The visitor can then change each knob.
import { html } from "lit";
import { looks } from "@bk2k/ui/looks.js";
import { palettes, paletteVars } from "@bk2k/ui/palettes.js";

const STORE = "bk2k-site-look";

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
/** Adds the options of a preset select: the own look first, then each preset with its description. */
const fill = (select, own, entries) => {
  if (!select) return;
  select.append(new Option(own, ""), ...entries.map(([name, p]) => {
    const o = new Option(p.label, name);
    o.dataset.description = p.description;
    return o;
  }));
};

/** The row of a palette in the select: three swatches (accent, second accent, grey) before the name. */
const paletteRow = (option, label) => {
  const c = palettes[option.value]?.colors;
  if (!c) return label;
  const dot = (color) => html`<span style="inline-size: 0.875rem; block-size: 0.875rem; border-radius: 50%; background: ${color}; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12)"></span>`;
  return html`<span style="display: inline-flex; align-items: center; gap: 0.5rem">
    <span style="display: inline-flex; gap: 0.125rem">${dot(c.accent)}${dot(c["accent-2"] ?? c.accent)}${dot(c.neutral)}</span>${label}</span>`;
};
/** The row of a look in the select: a small card with a control in its corners, lines and shadow, and "Aa" in its type. */
const lookRow = (option, label) => {
  const t = looks[option.value]?.tokens;
  if (!t) return label;
  const scale = Number(t["--bk-radius-scale"] ?? 1.4);
  const line = Number(t["--bk-line-strength"] ?? 1);
  const shadow = Number(t["--bk-shadow-strength"] ?? 1.5);
  const pill = /radius-full/.test(t["--bk-radius-control"] ?? "") || /radius-full/.test(t["--bk-radius-chip"] ?? "");
  const edge = `rgb(128 128 128 / ${Math.min(1, 0.3 + 0.35 * line)})`;
  const font = t["--bk-font-heading"] ?? t["--bk-font-display"] ?? t["--bk-font"] ?? "inherit";
  const weight = t["--bk-weight-heading"] ?? "var(--bk-weight-semibold)";
  return html`<span style="display: inline-flex; align-items: center; gap: 0.5rem">
    <span style="position: relative; inline-size: 3rem; block-size: 1.875rem; flex: none; border: 1px solid ${edge}; border-radius: ${(scale * 6).toFixed(1)}px;
      box-shadow: 0 1px ${(shadow * 2).toFixed(1)}px rgb(0 0 0 / ${(shadow * 0.18).toFixed(2)}); background: var(--bk-layer-raised-bg, Canvas)">
      <span style="position: absolute; inset-inline-start: 0.3125rem; inset-block-end: 0.3125rem; inline-size: 1.5rem; block-size: 0.625rem; border-radius: ${pill ? "999px" : `${(scale * 2.5).toFixed(1)}px`}; background: var(--bk-accent-solid, currentColor)"></span>
    </span>
    <span style="inline-size: 1.5rem; flex: none; font-family: ${font}; font-weight: ${weight}">Aa</span>${label}</span>`;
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
  const lookSelect = document.getElementById("preset-look");
  fill(paletteSelect, own, Object.entries(palettes));
  fill(lookSelect, own, Object.entries(looks).filter(([name]) => name !== "default"));
  // Each preset shows a small preview in its row and in the closed box.
  if (paletteSelect) Object.assign(paletteSelect, { renderOption: paletteRow, renderValue: (o) => paletteRow(o, o.label) });
  if (lookSelect) Object.assign(lookSelect, { renderOption: lookRow, renderValue: (o) => lookRow(o, o.label) });

  let saved = {};
  try { saved = persist ? JSON.parse(localStorage.getItem(STORE) || "{}") : {}; } catch {}
  const state = { palette: saved.palette ?? "", look: saved.look ?? "", changes: new Map(Object.entries(saved.changes ?? {})) };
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
    if (state.look) {
      for (const k of knobs) if (k.dataset.kind === "look") tokens[k.dataset.token] = k.dataset.default ?? null;
      Object.assign(tokens, looks[state.look].tokens);
    }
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
    if (lookSelect) lookSelect.value = state.look;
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
      localStorage.setItem(STORE, JSON.stringify({ palette: state.palette, look: state.look, changes: Object.fromEntries(state.changes), tokens: kept }));
    } else {
      for (const [token, value] of Object.entries(tokens)) if (value) lines.push(`  ${token}: ${value};`);
    }
    if (bridge) bridge.textContent = `${selector} {\n${lines.join("\n") || "  /* No change yet. */"}\n}`;
    await Promise.all(knobs.map((k) => k.updateComplete));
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

  const parts = [...knobs, paletteSelect, lookSelect].filter(Boolean);
  const started = Promise.all(parts.map((k) => customElements.whenDefined(k.localName))).then(() => {
    for (const k of knobs) {
      k.addEventListener("input", onKnob);
      k.addEventListener("change", onKnob);
    }
    /** A preset replaces the changes of its kind. */
    const choose = (key, kind) => (e) => {
      if (rendering) return;
      state[key] = e.currentTarget.value;
      for (const [token] of state.changes) if (byToken.get(token)?.dataset.kind === kind) state.changes.delete(token);
      queue();
    };
    paletteSelect?.addEventListener("change", choose("palette", "palette"));
    lookSelect?.addEventListener("change", choose("look", "look"));
    document.getElementById("reset-look")?.addEventListener("click", () => {
      Object.assign(state, { palette: "", look: "", changes: new Map() });
      queue();
    });
    return queue();
  });
  return {
    /** Writes the look again, for example on a new root element after the example rendered another screen. */
    apply: () => started.then(() => { written = []; return queue(); }),
  };
}
