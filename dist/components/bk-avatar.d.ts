import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-status-dot.js";
/**
 * A person or entity: picture if `src` loads, else initials on a colour derived from `name`,
 * else a generic icon. Group several in `<bk-avatar-group>`.
 *
 * Named by `name` for assistive tech; set `decorative` when the name is already written next to it.
 *
 * @tag bk-avatar
 * @slot - Custom content instead of initials (for example a `<bk-icon>`).
 * @csspart image - The `<img>`.
 * @csspart status - The status dot (a `<bk-status-dot>`: its tokens `--bk-status-dot-{tone}` set the colours).
 * @cssprop --bk-avatar-size - Diameter (default from `size`: --bk-avatar-size-xs|sm|md|lg|xl, 20 / 24 / 32 / 40 / 56px).
 * @cssprop --bk-avatar-radius - Corner radius (default 50%; shape="square": --bk-radius-md).
 * @cssprop --bk-avatar-bg - Background behind initials (default derived from the name's hue).
 * @cssprop --bk-avatar-fg - Initials colour (default derived from the name's hue).
 * @cssprop --bk-avatar-ring - Ring colour separating avatars in a group and around the status dot (default: the --bk-ring-separator ring, --bk-layer-raised-bg).
 * @cssprop --bk-avatar-status-size - Minimum diameter of the status dot (default --bk-space-2; grows to 28% of larger avatars).
 * @a11y An image with the name from `name`. Set `decorative` where the name stands next to it.
 */
export declare class BkAvatar extends LitElement {
    static properties: {
        name: {};
        src: {};
        size: {
            reflect: boolean;
        };
        hue: {
            reflect: boolean;
        };
        shape: {
            reflect: boolean;
        };
        status: {
            reflect: boolean;
        };
        decorative: {
            type: BooleanConstructor;
        };
        failed: {
            state: boolean;
        };
    };
    /** Person's name or e-mail; gives initials, colour and the accessible name. */
    name: string;
    /** Picture URL; falls back to initials if it fails to load. */
    src: string | undefined;
    /** `xs`, `sm`, `md` (default), `lg`, `xl`. */
    size: "xs" | "sm" | "md" | "lg" | "xl";
    /** Category colour `1` to `8`, from `--bk-hue-N-*`. It replaces the colour that `name` gives. */
    hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
    /** `circle` (default) or `square` (for organisations, projects). */
    shape: "circle" | "square";
    /** Presence dot: `online`, `away`, `busy`, `offline`. */
    status: "online" | "away" | "busy" | "offline" | undefined;
    /** Hide from assistive tech (the name is shown next to it anyway). */
    decorative: boolean;
    private failed;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-avatar": BkAvatar;
    }
}
//# sourceMappingURL=bk-avatar.d.ts.map