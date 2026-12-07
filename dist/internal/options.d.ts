import { type TemplateResult } from "lit";
import type { VirtualController } from "./virtual.js";
import "../components/bk-avatar.js";
import "../components/bk-icon.js";
import "../components/bk-skeleton.js";
import "../icons/set/check.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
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
/** Reads the `<option>` and `<optgroup>` children of `host` as option data. */
export declare function readOptions(host: Element): ListboxOption[];
/** Next enabled option index from `from` in direction `dir`, `count` steps; stays put at the ends. */
export declare function stepOption(opts: ListboxOption[], from: number, dir: 1 | -1, count?: number): number;
/** First (`dir` 1) or last (`dir` -1) enabled option index, or -1. */
export declare function edgeOption(opts: ListboxOption[], dir: 1 | -1): number;
/** Whether `a` and `b` are the same text for a search in `locale` (case and accents ignored). */
export declare function sameText(a: string, b: string, locale?: string): boolean;
/**
 * Where the words of `query` occur in `label`, as ranges of `label`; null when a word is missing.
 * The match uses `Intl.Collator(locale, { sensitivity: "base", usage: "search" })`: "zurich" finds
 * "Zürich", and the rules of the locale apply (in Swedish "a" does not find "å"). In German the
 * plain letter also finds the umlaut: "zurich", "zuerich" and "zürich" all find "Zürich". The one text
 * match of the option lists (`<bk-combobox>`) and of the menus.
 */
export declare function matchRanges(label: string, query: string, locale?: string): [number, number][] | null;
/** Whether every word of `query` occurs in `text` (see `matchRanges`). */
export declare function matchesText(text: string, query: string, locale?: string): boolean;
/**
 * The rows of a list in order: an option index, or the heading of a group (its label) before the
 * first option of a group. A virtual list renders them all as rows of one height.
 */
export type OptionRow = number | {
    group: string;
    n: number;
};
/** The rows of `opts`: options and the headings of their groups. */
export declare function optionRows(opts: ListboxOption[]): OptionRow[];
/** The row of option `i` in `rows`, or -1. */
export declare function rowOfOption(rows: OptionRow[], i: number): number;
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
export declare function renderOptions(opts: ListboxOption[], c: OptionRenderContext): TemplateResult;
/**
 * The end of a list that loads more: a skeleton row while `loading`, and the sentinel that the
 * `LoadMoreController` watches. Both are hidden from assistive technology: the list sets
 * `aria-busy` and the host announces the loading in a status region.
 */
export declare function renderListEnd(loading: boolean): TemplateResult;
/**
 * Styles of the option rows from `renderOptions` (and of `<bk-command-menu>` rows), with the group
 * headings (`groupLabel`). They read the --bk-listbox-option-* tokens. Hosts tune them with private
 * variables: --_bk-opt-height, --_bk-opt-pad-block, --_bk-opt-font, --_bk-opt-active, --_bk-opt-pressed, --_bk-opt-hover,
 * --_bk-opt-selected-fg, --_bk-opt-selected-bg, --_bk-opt-selected-weight, and --_bk-options-gap (the space
 * between the rows of a virtual list).
 */
export declare const optionStyles: import("lit").CSSResult;
//# sourceMappingURL=options.d.ts.map