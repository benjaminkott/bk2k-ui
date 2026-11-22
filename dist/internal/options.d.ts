import { type TemplateResult } from "lit";
import "../components/bk-avatar.js";
import "../components/bk-icon.js";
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
/** Reads the `<option>` and `<optgroup>` children of `host` as option data. */
export declare function readOptions(host: Element): ListboxOption[];
/** Next enabled option index from `from` in direction `dir`, `count` steps; stays put at the ends. */
export declare function stepOption(opts: ListboxOption[], from: number, dir: 1 | -1, count?: number): number;
/** First (`dir` 1) or last (`dir` -1) enabled option index, or -1. */
export declare function edgeOption(opts: ListboxOption[], dir: 1 | -1): number;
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
export declare function renderOptions(opts: ListboxOption[], c: OptionRenderContext): TemplateResult;
/**
 * Styles of the option rows from `renderOptions` (and of `<bk-command-menu>` rows), with the group
 * headings (`groupLabel`). They read the --bk-listbox-option-* tokens. Hosts tune them with private
 * variables: --_opt-height, --_opt-pad-block, --_opt-font, --_opt-active, --_opt-pressed, --_opt-hover,
 * --_opt-selected-fg, --_opt-selected-bg, --_opt-selected-weight.
 */
export declare const optionStyles: import("lit").CSSResult;
//# sourceMappingURL=options.d.ts.map