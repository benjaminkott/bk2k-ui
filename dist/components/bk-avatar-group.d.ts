import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-avatar.js";
import "#bk/i18n/parts/en/components/bk-avatar-group.js";
import "#bk/i18n/parts/de/components/bk-avatar-group.js";
/**
 * A row of avatars: the people of a team, the people in a document, the people on a call.
 *
 * ```html
 * <bk-avatar-group label="Team" max="3">
 *   <bk-avatar name="Alex Rivera" status="online"></bk-avatar>
 *   <bk-avatar name="Mina Okafor"></bk-avatar>
 *   …
 * </bk-avatar-group>
 * ```
 *
 * - The avatars overlap. Earlier avatars are on top. `variant="spread"` puts them side by side with a gap.
 * - `max` shows that many avatars and a "+N" button for the rest. The button opens a list of the hidden
 *   people (avatar, name and status), so the user can see who they are.
 * - `label` names the group ("Team"). The element is then a `group` for assistive technology.
 *
 * **The whole group as one action.** Put the group alone into a `<bk-button>`. The button is then one control with
 * the faces: a link with `href`, or a button that opens a dialog or shows a list. Give the button a `label` (its
 * accessible name, "Show 5 people"). It passes `aria-expanded` and `pressed` to its control, as any button does.
 * The avatars fill the height of the button, and the button is round. In a button or a link the "+N" is a plain
 * count: it opens no list of its own.
 *
 * ```html
 * <bk-button variant="ghost" label="Show 5 people" aria-expanded="false" @click=${toggle}>
 *   <bk-avatar-group max="3">…</bk-avatar-group>
 * </bk-button>
 * ```
 *
 * i18n keys: `moreCount` (the name of the "+N" button), `morePeople` (the name of the list).
 *
 * @slot - `<bk-avatar>` elements.
 * @csspart more - The "+N" button (in a button or a link: the "+N" count).
 * @csspart list - The list of the hidden people in the popover.
 * @cssprop --bk-avatar-group-overlap - Negative start margin that makes the avatars overlap (default 15% of the size of the avatars).
 * @cssprop --bk-avatar-group-gap - Space between the avatars of `variant="spread"` (default --bk-space-1).
 * @cssprop --bk-avatar-group-more-bg - Background of the "+N" button (default --bk-surface-3).
 * @cssprop --bk-avatar-group-more-fg - Text colour of the "+N" button (default --bk-text-muted).
 *
 * @a11y With `label` the row is a `group` with that name. Each avatar is an image named with its person and status. The "+N" button names the number ("Show 3 more people") and opens a non-modal dialog with a list of the hidden people. In a button or a link (`<bk-button>`, `<a href>`, `<button>`) the group is content of that control: the "+N" is not a second control, and it is not text of the name. The avatars are decorative there: the `label` of the button names the people and says the number.
 * @tag bk-avatar-group
 */
export declare class BkAvatarGroup extends BkElement {
    static properties: {
        max: {
            type: NumberConstructor;
        };
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        hiddenCount: {
            state: boolean;
        };
    };
    /** Shows at most this many avatars, then "+N". */
    max: number | undefined;
    /** Name of the group ("Team"). With a name the row is a `group`. */
    label: string | undefined;
    /** `stack` (default): the avatars overlap. `spread`: side by side with a gap. */
    variant: "stack" | "spread";
    private hiddenCount;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    private children$;
    private avatars;
    /** The group is the content of a button or a link: the "+N" is a count, not a control. Read on connect. */
    private inAction;
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    private onSlot;
    /** Hides the avatars beyond `max` and puts earlier avatars on top. */
    private layout;
    /** `updateComplete` includes the load of the list. */
    protected settling(): Promise<void>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-avatar-group": BkAvatarGroup;
    }
}
//# sourceMappingURL=bk-avatar-group.d.ts.map