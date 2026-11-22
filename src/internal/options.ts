import { css, html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { groupLabel } from "./styles.js";
import "../components/bk-avatar.js";
import "../components/bk-icon.js";

/*
 * Shared option rows: the option model, keyboard steps, the row template and its styles.
 * Used by <bk-listbox>, by the popups of <bk-select> and <bk-combobox>, and by <bk-command-menu>.
 * This module registers no element besides <bk-icon> and <bk-avatar> (the picture of a person in a row).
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
  /** Secondary text under the label (`data-hint` on an `<option>`). */
  hint?: string;
  /** Group heading this option belongs to (the `<optgroup>` label). */
  group?: string;
  /** Quiet text at the end of the row, e.g. where an item lives (`data-meta`). */
  meta?: string;
  /** A short tag at the end of the row, e.g. the kind of a command (`data-badge`). */
  badge?: string;
  /** A status dot before the label in this tone (`data-status`). */
  status?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
}

function optionData(o: HTMLOptionElement, group?: string, groupDisabled = false): ListboxOption {
  return {
    value: o.value, label: o.label || o.textContent?.trim() || o.value, disabled: o.disabled || groupDisabled,
    icon: o.dataset.icon, avatar: o.dataset.avatar, hint: o.dataset.hint, group,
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
  /** Content of the label (default: the plain label), e.g. with the matched text marked. */
  label?: (o: ListboxOption) => unknown;
}

/**
 * Renders option rows (role=option), grouped into role=group blocks with a heading. Shared by
 * `<bk-listbox>` and `<bk-select>`, so both look and behave the same; style them with `optionStyles`.
 */
export function renderOptions(opts: ListboxOption[], c: OptionRenderContext): TemplateResult {
  const blocks: { group?: string; items: number[] }[] = [];
  opts.forEach((o, i) => {
    const last = blocks.at(-1);
    if (last && last.group === o.group) last.items.push(i);
    else blocks.push({ group: o.group, items: [i] });
  });
  const row = (i: number) => {
    const o = opts[i];
    return html`<div role="option" part="option" id="${c.prefix}-opt-${i}"
        class="option ${i === c.active ? "active" : ""} ${o.group ? "grouped" : ""}"
        aria-selected=${c.selected(o) ? "true" : "false"} aria-disabled=${ifDefined(o.disabled ? "true" : undefined)}
        @click=${(e: MouseEvent) => c.pick(i, e)} @mousemove=${c.hover ? () => c.hover!(i) : nothing}>
      ${o.icon ? html`<bk-icon class="icon" name=${o.icon}></bk-icon>` : nothing}
      ${o.avatar !== undefined ? html`<bk-avatar class="avatar" size="sm" name=${o.label} src=${ifDefined(o.avatar || undefined)} decorative></bk-avatar>` : nothing}
      ${o.status ? html`<span class="status" style="--_status: var(--bk-${o.status}-solid)"></span>` : nothing}
      <span class="text"><span class="label">${c.label ? c.label(o) : o.label}</span>${o.hint ? html`<span class="hint" part="hint">${o.hint}</span>` : nothing}</span>
      ${o.meta ? html`<span class="meta" part="meta">${o.meta}</span>` : nothing}
      ${o.badge ? html`<span class="badge" part="badge">${o.badge}</span>` : nothing}
      <bk-icon class="check" name="check"></bk-icon>
    </div>`;
  };
  return html`${blocks.map((b, n) => b.group === undefined
    ? b.items.map(row)
    : html`<div role="group" aria-labelledby="${c.prefix}-group-${n}">
        <div class="group-label" part="group" id="${c.prefix}-group-${n}" role="presentation">${b.group}</div>
        ${b.items.map(row)}
      </div>`)}`;
}

/**
 * Styles of the option rows from `renderOptions` (and of `<bk-command-menu>` rows), with the group
 * headings (`groupLabel`). They read the --bk-listbox-option-* tokens. Hosts tune them with private
 * variables: --_opt-height, --_opt-pad-block, --_opt-font, --_opt-active, --_opt-pressed, --_opt-hover,
 * --_opt-selected-fg, --_opt-selected-bg, --_opt-selected-weight.
 */
export const optionStyles = css`
  ${groupLabel}
  .group-label { --_group-label-color: var(--bk-listbox-group-color); }
  [role="option"] {
    display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
    min-height: var(--_opt-height, var(--bk-row-height));
    padding: var(--_opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
    border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius));
    font-size: var(--_opt-font, var(--bk-listbox-option-font-size, var(--bk-type-body))); line-height: var(--bk-leading-tight);
    cursor: pointer; white-space: nowrap; user-select: none; -webkit-tap-highlight-color: transparent;
    transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
  }
  [role="option"].grouped { padding-inline-start: var(--bk-space-4); }
  [role="option"] .text { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
  [role="option"] .label, [role="option"] .hint { overflow: hidden; text-overflow: ellipsis; }
  [role="option"] .hint {
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-hint-color, var(--bk-text-muted));
  }
  [role="option"] .check { flex: none; visibility: hidden; color: var(--_opt-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"] .status {
    flex: none; inline-size: var(--bk-listbox-option-status-size, var(--bk-space-2)); aspect-ratio: 1;
    border-radius: var(--bk-radius-full); background: var(--_status);
  }
  @media (forced-colors: active) { [role="option"] .status { background: CanvasText; } }
  [role="option"] .meta {
    flex: none; max-inline-size: 40%; overflow: hidden; text-overflow: ellipsis;
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-meta-color, var(--bk-text-muted));
  }
  [role="option"] .badge {
    flex: none; padding: 0 var(--bk-space-1-5); line-height: var(--bk-leading-body);
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-listbox-option-badge-fg, var(--bk-text-muted));
    background: var(--bk-listbox-option-badge-bg, var(--bk-neutral-soft));
    border-radius: var(--bk-radius-chip, var(--bk-radius-sm));
  }
  [role="option"] .avatar { flex: none; }
  [role="option"] .icon { flex: none; color: var(--bk-listbox-option-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"][aria-selected="true"] {
    color: var(--_opt-selected-fg, var(--bk-accent-text)); font-weight: var(--_opt-selected-weight, var(--bk-weight-medium));
    background: var(--_opt-selected-bg, transparent);
  }
  [role="option"][aria-selected="true"] .check { visibility: inherit; }
  @media (hover: hover) {
    [role="option"]:not([aria-disabled="true"]):hover { background: var(--_opt-hover, var(--bk-hover)); }
  }
  [role="option"].active { background: var(--_opt-active, var(--bk-hover)); }
  [role="option"]:not([aria-disabled="true"]):active { background: var(--_opt-pressed, var(--bk-pressed)); }
  [role="option"][aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
  @media (forced-colors: active) {
    [role="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    [role="option"][aria-selected="true"] .check { color: Highlight; }
    [role="option"][aria-disabled="true"] { color: GrayText; opacity: 1; }
  }
`;
