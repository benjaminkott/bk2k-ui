import { LitElement, type PropertyValues } from "lit";
import "./bk-avatar.js";
/**
 * Overlapping row of avatars with an optional "+N" overflow. Earlier avatars lie on top; the initials of
 * the others move into the part that stays in view.
 *
 * @tag bk-avatar-group
 * @slot - `<bk-avatar>` elements.
 * @cssprop --bk-avatar-group-overlap - Negative start margin that makes avatars overlap (default -1 × --bk-space-1).
 */
export declare class BkAvatarGroup extends LitElement {
    static properties: {
        max: {
            type: NumberConstructor;
        };
        hiddenCount: {
            state: boolean;
        };
    };
    /** Show at most this many avatars, then "+N". */
    max: number | undefined;
    private hiddenCount;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    private avatars;
    protected willUpdate(changed: PropertyValues): void;
    private onSlot;
    /** Hides the avatars beyond `max` and stacks earlier ones on top. */
    private layout;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-avatar-group": BkAvatarGroup;
    }
}
//# sourceMappingURL=bk-avatar-group.d.ts.map