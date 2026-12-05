import { ChoiceItem } from "../internal/choice-item.js";
import "./bk-icon.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * One option of a `<bk-segmented>`. Use it only as a direct child of `<bk-segmented>`. The group
 * sets its role="radio", `aria-checked`, roving `tabindex` and `checked` state.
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
 * @csspart base - The segment box (a `<span>`, or an `<a>` with `href`).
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
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapse: {
            reflect: boolean;
        };
    };
    /** Fold to icon and count when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    /** `<bk-segmented>` sets it on the chosen segment. Do not set it yourself. */
    checked: boolean;
    constructor();
    protected get current(): boolean;
    protected get tip(): string | undefined;
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-segmented-item": BkSegmentedItem;
    }
}
//# sourceMappingURL=bk-segmented-item.d.ts.map