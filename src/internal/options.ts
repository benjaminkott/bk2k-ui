import { css, html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "./style-map.js";
import { groupLabel } from "./styles.js";
import type { VirtualController } from "./virtual.js";
import "../components/bk-avatar.js";
import "../components/bk-icon.js";
import "../components/bk-skeleton.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
// end of icons

/*
 * Shared option rows: the option model, keyboard steps, the text match, the row template and its styles.
 * Used by <bk-listbox>, by the popups of <bk-select> and <bk-combobox>, and by <bk-command-menu>.
 * This module registers no element besides <bk-icon>, <bk-avatar> (the picture of a person in a row) and
 * <bk-skeleton> (the loading row).
 */

/** One option of a `<bk-listbox>` or `<bk-select>`. */
export interface ListboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Icon name shown before the label (`data-icon` on an `<option>`). */
  icon?: string;
  /**
   * The picture of a person before the label (`data-avatar` on an `<option>`): the address of an image, or `""` for the
   * initials of the label. A picture that does not load gives the initials too.
   */
  avatar?: string;
  /** Second line under the label (`data-description` on an `<option>`). */
  description?: string;
  /** Group heading this option belongs to (the `<optgroup>` label). */
  group?: string;
  /** Quiet text at the end of the row, for example where an item lives (`data-meta`). */
  meta?: string;
  /** A short tag at the end of the row, for example the kind of a command (`data-badge`). */
  badge?: string;
  /** A status dot before the label in this tone (`data-status`). */
  status?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** @internal The "Select all" row of a multi-select list (`OptionRenderContext.allState`). */
  all?: boolean;
}

function optionData(o: HTMLOptionElement, group?: string, groupDisabled = false): ListboxOption {
  return {
    value: o.value, label: o.label || o.textContent?.trim() || o.value, disabled: o.disabled || groupDisabled,
    icon: o.dataset.icon, avatar: o.dataset.avatar, description: o.dataset.description, group,
    meta: o.dataset.meta, badge: o.dataset.badge, status: o.dataset.status as ListboxOption["status"],
  };
}

/** Reads the `<option>` and `<optgroup>` children of `host` as option data. */
export function readOptions(host: Element): ListboxOption[] {
  const list: ListboxOption[] = [];
  for (const el of host.children) {
    if (el instanceof HTMLOptionElement) list.push(optionData(el));
    else if (el instanceof HTMLOptGroupElement) for (const o of el.querySelectorAll("option")) list.push(optionData(o, el.label, el.disabled));
  }
  return list;
}

/** Next enabled option index from `from` in direction `dir`, `count` steps; stays put at the ends. */
export function stepOption(opts: ListboxOption[], from: number, dir: 1 | -1, count = 1) {
  let i = from;
  let result = from;
  while (count > 0) {
    i += dir;
    if (i < 0 || i >= opts.length) break;
    if (!opts[i].disabled) {
      result = i;
      count--;
    }
  }
  return result;
}

/** First (`dir` 1) or last (`dir` -1) enabled option index, or -1. */
export function edgeOption(opts: ListboxOption[], dir: 1 | -1) {
  return stepOption(opts, dir === 1 ? -1 : opts.length, dir);
}

/* ---------- text match ---------- */

const collators = new Map<string, Intl.Collator>();

/** The search collator of a locale: case and accents do not count, but letters of their own in the locale do (å in Swedish). */
function collator(locale?: string) {
  const key = locale || "";
  let c = collators.get(key);
  if (!c) {
    c = new Intl.Collator(locale || undefined, { sensitivity: "base", usage: "search" });
    collators.set(key, c);
  }
  return c;
}

/** Languages in which a search collation reads "ü" as "ue": the plain letter ("zurich") must find it too. */
const lenientLanguages = new Set(["de"]);
const root = new Intl.Collator("en", { sensitivity: "base" });
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");

/**
 * Whether `a` and `b` match for a search in `locale`: the collator of the locale says so, or, in a language that
 * spells "ü" as "ue" (German), both are the same once the function removes the diacritics.
 */
function equal(a: string, b: string, locale?: string) {
  if (collator(locale).compare(a, b) === 0) return true;
  const language = (locale || "").split("-")[0].toLowerCase();
  return lenientLanguages.has(language) && root.compare(fold(a), fold(b)) === 0;
}

/** Characters with their combining marks: a match never splits "u" from its "¨". */
const units = (s: string) => s.match(/\P{M}\p{M}*/gu) ?? [];

/** Words of a query. */
const words = (query: string) => query.trim().split(/\s+/).filter(Boolean);

/** Whether `a` and `b` are the same text for a search in `locale` (case and accents ignored). */
export function sameText(a: string, b: string, locale?: string) {
  return equal(a.trim(), b.trim(), locale);
}

/**
 * Where the words of `query` occur in `label`, as ranges of `label`; null when a word is missing.
 * The match uses `Intl.Collator(locale, { sensitivity: "base", usage: "search" })`: "zurich" finds
 * "Zürich", and the rules of the locale apply (in Swedish "a" does not find "å"). In German the
 * plain letter also finds the umlaut: "zurich", "zuerich" and "zürich" all find "Zürich". The one text
 * match of the option lists (`<bk-combobox>`) and of the menus.
 */
export function matchRanges(label: string, query: string, locale?: string): [number, number][] | null {
  const q = words(query);
  if (!q.length) return [];
  const parts = units(label);
  const at: number[] = [0];
  for (const p of parts) at.push(at[at.length - 1] + p.length);
  const ranges: [number, number][] = [];
  for (const w of q) {
    const n = units(w).length;
    // A unit can stand for two letters ("ß" for "ss") or two units for one: try the lengths around the word's.
    const lengths = [n, n - 1, n + 1].filter((l) => l > 0);
    let found: [number, number] | null = null;
    for (let s = 0; s < parts.length && !found; s++) {
      for (const l of lengths) {
        if (s + l > parts.length) continue;
        if (equal(label.slice(at[s], at[s + l]), w, locale)) {
          found = [at[s], at[s + l]];
          break;
        }
      }
    }
    if (!found) return null;
    ranges.push(found);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

/** Whether every word of `query` occurs in `text` (see `matchRanges`). */
export function matchesText(text: string, query: string, locale?: string) {
  return matchRanges(text, query, locale) !== null;
}

/* ---------- rows ---------- */

/**
 * The rows of a list in order: an option index, or the heading of a group (its label) before the
 * first option of a group. A virtual list renders them all as rows of one height.
 */
export type OptionRow = number | { group: string; n: number };

/** The rows of `opts`: options and the headings of their groups. */
export function optionRows(opts: ListboxOption[]): OptionRow[] {
  const rows: OptionRow[] = [];
  let group: string | undefined;
  let n = 0;
  opts.forEach((o, i) => {
    if (i === 0 || o.group !== group) {
      group = o.group;
      if (group !== undefined) rows.push({ group, n: n++ });
      else n++;
    }
    rows.push(i);
  });
  return rows;
}

/** The row of option `i` in `rows`, or -1. */
export function rowOfOption(rows: OptionRow[], i: number) {
  if (i < 0) return -1;
  // Rows come in option order: the row is at `i` plus the headings before it.
  for (let r = Math.min(i, rows.length - 1); r < rows.length; r++) if (rows[r] === i) return r;
  return -1;
}

/**
 * The content of an option row that an app draws (`renderOption` of `<bk-listbox>`, `<bk-select>` and
 * `<bk-combobox>`). It gets the option and the default content of the label (the label text, in a combobox with
 * the matched text marked) and returns what the label part shows. The row keeps its role, id, icon, description,
 * selection mark and keyboard model. Keep the label text in the result: the option takes its accessible name from it.
 */
export type OptionTemplate = (option: ListboxOption, label: unknown) => unknown;

/** What the option template needs from its host. */
export interface OptionRenderContext {
  /** Id prefix: options get `${prefix}-opt-${i}`, group headings `${prefix}-group-${n}`. */
  prefix: string;
  /** Highlighted (active descendant) index, -1 for none. */
  active: number;
  selected: (o: ListboxOption) => boolean;
  pick: (i: number, e: MouseEvent) => void;
  /** Pointer moved over an option (popups let the highlight follow the pointer). */
  hover?: (i: number) => void;
  /** Content of the label (default: the plain label), for example with the matched text marked. */
  label?: (o: ListboxOption) => unknown;
  /** State of the "Select all" row (the option with `all`): all, some or none of the options are chosen. */
  allState?: "true" | "mixed" | "false";
  /** A virtual list: render only the window of this controller (the rows of `optionRows`). */
  virtual?: VirtualController;
  /** The rows of `optionRows(opts)` when the host has them already. */
  rows?: OptionRow[];
  /** `false`: the rows have no check column (a list that never shows a selection, for example a search). */
  check?: boolean;
}

/**
 * Renders option rows (role=option), grouped into role=group blocks with a heading. Shared by
 * `<bk-listbox>` and `<bk-select>`, so both look and behave the same; style them with `optionStyles`.
 * Each row carries the value of its option in `data-value` (not the "Select all" row), so a test can find it.
 *
 * With `virtual` (a long list) it renders the window of the controller in a track of the full
 * height. The headings of groups are then rows of their own (no role=group blocks: a window cuts
 * them), and each option says its place in the list (`aria-posinset`, `aria-setsize`).
 */
export function renderOptions(opts: ListboxOption[], c: OptionRenderContext): TemplateResult {
  const real = opts.length - (opts[0]?.all ? 1 : 0);
  const described = opts.some((o) => o.description);
  const row = (i: number, place = false) => {
    const o = opts[i];
    const all = !!o.all;
    const pos = place && !all ? i + 1 - (opts[0]?.all ? 1 : 0) : undefined;
    return html`<div role="option" part="option" id="${c.prefix}-opt-${i}" data-value=${all ? nothing : o.value}
        class="option ${i === c.active ? "active" : ""} ${o.group ? "grouped" : ""} ${all ? "all" : ""}"
        aria-selected=${all ? nothing : c.selected(o) ? "true" : "false"} aria-checked=${all ? c.allState ?? "false" : nothing}
        aria-disabled=${ifDefined(o.disabled ? "true" : undefined)}
        aria-posinset=${ifDefined(pos)} aria-setsize=${ifDefined(pos === undefined ? undefined : real)}
        @click=${(e: MouseEvent) => c.pick(i, e)} @mousemove=${c.hover ? () => c.hover!(i) : nothing}>
      ${o.icon ? html`<bk-icon class="icon" name=${o.icon}></bk-icon>` : nothing}
      ${o.avatar !== undefined ? html`<bk-avatar class="avatar" size="sm" name=${o.label} src=${ifDefined(o.avatar || undefined)} decorative></bk-avatar>` : nothing}
      ${o.status ? html`<span class="status" style=${styleMap({ "--_bk-options-status": `var(--bk-${o.status}-solid)` })}></span>` : nothing}
      <span class="text"><span class="label">${c.label && !all ? c.label(o) : o.label}</span>${o.description ? html`<span class="description" part="description">${o.description}</span>` : nothing}</span>
      ${o.meta ? html`<span class="meta" part="meta">${o.meta}</span>` : nothing}
      ${o.badge ? html`<span class="badge" part="badge">${o.badge}</span>` : nothing}
      ${c.check === false ? nothing : html`<bk-icon class="check" part="check" name=${all && c.allState === "mixed" ? "remove" : "check"}></bk-icon>`}
    </div>`;
  };

  const v = c.virtual;
  if (v?.active) {
    const rows = c.rows ?? optionRows(opts);
    const out: unknown[] = [];
    for (let r = v.start; r < v.end && r < rows.length; r++) {
      const it = rows[r];
      out.push(typeof it === "number" ? row(it, true)
        : html`<div class="group-label" part="group" id="${c.prefix}-group-${it.n}" role="presentation">${it.group}</div>`);
    }
    return html`<div class="vtrack ${described ? "described" : ""}" style=${styleMap({ blockSize: `${v.total}px` })}>
      <div class="vwindow" style=${styleMap({ transform: `translateY(${v.offset}px)` })}>${out}</div>
    </div>`;
  }

  const blocks: { group?: string; items: number[] }[] = [];
  opts.forEach((o, i) => {
    const last = blocks.at(-1);
    if (last && last.group === o.group) last.items.push(i);
    else blocks.push({ group: o.group, items: [i] });
  });
  return html`${blocks.map((b, n) => b.group === undefined
    ? b.items.map((i) => row(i))
    : html`<div role="group" aria-labelledby="${c.prefix}-group-${n}">
        <div class="group-label" part="group" id="${c.prefix}-group-${n}" role="presentation">${b.group}</div>
        ${b.items.map((i) => row(i))}
      </div>`)}`;
}

/**
 * The end of a list that loads more: a skeleton row while `loading`, and the sentinel that the
 * `LoadMoreController` watches. Both are hidden from assistive technology: the list sets
 * `aria-busy` and the host announces the loading in a status region.
 */
export function renderListEnd(loading: boolean): TemplateResult {
  return html`${loading ? html`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : nothing}<div class="sentinel" aria-hidden="true"></div>`;
}

/**
 * Styles of the option rows from `renderOptions` (and of `<bk-command-menu>` rows), with the group
 * headings (`groupLabel`). They read the --bk-listbox-option-* tokens. Hosts tune them with private
 * variables: --_bk-opt-height, --_bk-opt-pad-block, --_bk-opt-font, --_bk-opt-active, --_bk-opt-pressed, --_bk-opt-hover,
 * --_bk-opt-selected-fg, --_bk-opt-selected-bg, --_bk-opt-selected-weight, and --_bk-options-gap (the space
 * between the rows of a virtual list).
 */
export const optionStyles = css`
  ${groupLabel}
  .group-label { --_bk-group-label-color: var(--bk-listbox-group-color); }
  [role="option"] {
    display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
    min-height: var(--_bk-opt-height, var(--bk-row-height));
    padding: var(--_bk-opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
    border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius));
    font-size: var(--_bk-opt-font, var(--bk-listbox-option-font-size, var(--bk-type-body))); line-height: var(--bk-line-height-tight);
    cursor: pointer; white-space: nowrap; user-select: none; -webkit-tap-highlight-color: transparent;
    transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
  }
  [role="option"].grouped { padding-inline-start: var(--bk-space-4); }
  [role="option"] .text { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
  [role="option"] .label, [role="option"] .description { overflow: hidden; text-overflow: ellipsis; }
  [role="option"] .description {
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-description-color, var(--bk-text-muted));
  }
  [role="option"] .check { flex: none; visibility: hidden; color: var(--_bk-opt-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"] .status {
    flex: none; inline-size: var(--bk-listbox-option-status-size, var(--bk-space-2)); aspect-ratio: 1;
    /* The dot stands in the column of an icon, so rows with a dot and rows with an icon share a start edge. */
    margin-inline: calc((var(--bk-icon-sm) - var(--bk-listbox-option-status-size, var(--bk-space-2))) / 2);
    border-radius: var(--bk-radius-full); background: var(--_bk-options-status);
  }
  @media (forced-colors: active) { [role="option"] .status { background: CanvasText; } }
  [role="option"] .meta {
    flex: none; max-inline-size: 40%; overflow: hidden; text-overflow: ellipsis;
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-meta-color, var(--bk-text-muted));
  }
  [role="option"] .badge {
    flex: none; padding: 0 var(--bk-space-1-5); line-height: var(--bk-line-height-body);
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-listbox-option-badge-fg, var(--bk-text-muted));
    background: var(--bk-listbox-option-badge-bg, var(--bk-neutral-soft));
    border-radius: var(--bk-radius-chip, var(--bk-radius-sm));
  }
  [role="option"] .avatar { flex: none; }
  [role="option"] .icon { flex: none; color: var(--bk-listbox-option-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"][aria-selected="true"] {
    color: var(--_bk-opt-selected-fg, var(--bk-accent-text)); font-weight: var(--_bk-opt-selected-weight, var(--bk-weight-medium));
    background: var(--_bk-opt-selected-bg, transparent);
  }
  [role="option"][aria-selected="true"] .check, [role="option"]:is([aria-checked="true"], [aria-checked="mixed"]) .check { visibility: inherit; }
  /* "Select all" stands apart from the options it chooses. */
  [role="option"].all { font-weight: var(--bk-listbox-select-all-font-weight, var(--bk-weight-medium)); }
  @media (hover: hover) {
    [role="option"]:not([aria-disabled="true"]):hover { background: var(--_bk-opt-hover, var(--bk-hover)); }
  }
  [role="option"].active { background: var(--_bk-opt-active, var(--bk-hover)); }
  [role="option"]:not([aria-disabled="true"]):active { background: var(--_bk-opt-pressed, var(--bk-pressed)); }
  [role="option"][aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }

  /* A virtual list: a track of the full height, the rendered window moved into place. Every row has one height. */
  .vtrack {
    position: relative;
    --_bk-options-vrow: var(--bk-listbox-virtual-row-height, var(--_bk-opt-height, var(--bk-row-height)));
  }
  .vtrack.described {
    --_bk-options-vrow: var(--bk-listbox-virtual-row-height, calc(var(--_bk-opt-height, var(--bk-row-height)) + round(up, calc(var(--bk-text-xs) * var(--bk-leading-tight)), 1px)));
  }
  .vwindow { position: absolute; inset-inline: 0; inset-block-start: 0; display: grid; gap: var(--_bk-options-gap, 0px); }
  .vwindow > [role="option"], .vwindow > .group-label { block-size: var(--_bk-options-vrow); min-block-size: 0; overflow: hidden; }
  .vwindow > .group-label { display: flex; align-items: flex-end; }

  /* The end of a list that loads more. */
  .loading-row {
    display: flex; align-items: center; min-height: var(--_bk-opt-height, var(--bk-row-height));
    padding: var(--_bk-opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
  }
  .loading-row bk-skeleton { flex: 1; --bk-skeleton-width: var(--bk-listbox-loading-width, 60%); }
  /* It covers the last stretch of the list: the list loads more when that stretch comes into view. */
  .sentinel {
    block-size: var(--_bk-loadmore-distance, var(--bk-space-16)); margin-block-start: calc(-1 * var(--_bk-loadmore-distance, var(--bk-space-16)));
    pointer-events: none;
  }

  @media (forced-colors: active) {
    [role="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    [role="option"]:is([aria-selected="true"], [aria-checked="true"], [aria-checked="mixed"]) .check { color: Highlight; }
    [role="option"][aria-disabled="true"] { color: GrayText; opacity: 1; }
  }
`;
