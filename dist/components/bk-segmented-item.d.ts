import { type PropertyValues } from "lit";
import { ChoiceItem } from "../internal/choice-item.js";
import "./bk-icon.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * One option of a `<bk-segmented>`. Use it only as a direct child of `<bk-segmented>`. The group
 * sets its `checked` state and its tab stop. The segment shows them on its inner box: the box is the
 * role="radio" with `aria-checked` and the roving `tabindex`. The group writes no attributes on the
 * segment, so the server HTML of an app stays as the app wrote it.
 *
 * For an icon-only segment set `icon` and `label` (the accessible name and tooltip) and leave the
 * content empty. `count` adds a small number badge after the label.
 *
 * `collapse` reduces the segment to its icon (or `start` content, such as a status dot) and count
 * when the nearest size container is narrow. It works like `<bk-button collapse>` (below 640px;
 * `"sm"`: 480px, `"lg"`: 960px). Use it for a status filter in a toolbar that has too little room.
 * The label stays the accessible
 * name and becomes the tooltip.
 *
 * With `href` the segment is a real link (router-driven views, like link tabs). The group becomes a
 * navigation landmark of links. The selected segment has `aria-current="page"`. Set the `value` of
 * the group from your route.
 *
 * Styled by the `--bk-segmented-*` tokens documented on `<bk-segmented>`.
 *
 * @slot - Label.
 * @slot start - Leading content. The `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content. The `count` attribute is a shorthand for a count badge here.
 * @csspart base - The segment box (a `<span>` with role="radio", or an `<a>` with `href`).
 * @csspart count - The count badge.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles and is composed. It is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-segmented-item
 */
export declare class BkSegmentedItem extends ChoiceItem {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        icon: {};
        count: {};
        label: {};
        href: {
            reflect: boolean;
        };
        target: {};
        rel: {};
        download: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        checked: {
            type: BooleanConstructor;
            attribute: boolean;
        };
        collapse: {
            reflect: boolean;
        };
    };
    /** Fold to icon and count when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    /** `<bk-segmented>` sets it on the chosen segment (the state `:state(checked)`). Do not set it yourself. */
    checked: boolean;
    private internals;
    private group;
    constructor();
    /**
     * `<bk-segmented>` calls this method: `radio` makes the inner box a radio, `tabStop` makes it the tab stop of the
     * group, `disabled` is the disabled state of the group.
     */
    setGroupState(o: {
        radio: boolean;
        tabStop: boolean;
        disabled: boolean;
    }): void;
    /**
     * `<bk-segmented>` reads this width to find the number of columns: the content with its padding, without the space that
     * the segment gets in a row that it fills. The label never wraps, so the width does not depend on the layout.
     */
    naturalWidth(): number;
    protected get current(): boolean;
    protected get labelOnHost(): boolean;
    /** The inner box is the radio: it has the role, the ARIA state, the name and the roving tabindex. */
    protected renderBox(cls: string, inner: unknown): unknown;
    protected willUpdate(changed: PropertyValues): void;
    protected get tip(): string | undefined;
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-segmented-item": BkSegmentedItem;
    }
}
//# sourceMappingURL=bk-segmented-item.d.ts.map