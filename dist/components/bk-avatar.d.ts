import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-status-dot.js";
import "../icons/set/check.js";
import "../icons/set/image.js";
import "../icons/set/person.js";
import "../icons/set/remove.js";
import "../icons/set/schedule.js";
import "#bk/i18n/parts/en/components/bk-avatar.js";
import "#bk/i18n/parts/de/components/bk-avatar.js";
import "#bk/i18n/parts/load/components/bk-avatar.js";
/**
 * A person or entity. It shows the picture if `src` loads, otherwise initials on a colour derived from `name`,
 * otherwise a generic icon. Group several avatars in `<bk-avatar-group>`.
 *
 * `name` gives the accessible name. Set `decorative` when the name is already written next to the avatar.
 *
 * `status` shows the presence in a dot at the edge: `online`, `away`, `busy` or `offline`. The states differ by
 * shape and by colour: from size `md` the dot contains a check, a clock or a minus, and offline is a hollow
 * ring at every size. The name of the avatar includes the status ("Alex Rivera, away").
 *
 * `active` draws a ring in the accent colour, with a gap, around the avatar. Use it for the person who speaks now in a call,
 * or the current person in a list. The name includes it too ("Alex Rivera, active"). In a group an active avatar is on top.
 *
 * @tag bk-avatar
 * @slot - Custom content instead of initials (for example a `<bk-icon>`).
 * @csspart image - The `<img>`.
 * @csspart initials - The initials. They are generated content (`::before`), not text.
 * @csspart status - The status dot (a `<bk-status-dot>`: its tokens `--bk-status-dot-{tone}` set the colours).
 * @cssprop --bk-avatar-size - Diameter (default from `size`: --bk-avatar-size-xs|sm|md|lg|xl, 20 / 24 / 32 / 40 / 56px).
 * @cssprop --bk-avatar-radius - Corner radius (default 50%; shape="square": --bk-radius-md).
 * @cssprop --bk-avatar-bg - Background behind initials (default derived from the name's hue).
 * @cssprop --bk-avatar-fg - Initials colour (default derived from the name's hue).
 * @cssprop --bk-avatar-ring - Colour of the ring that separates avatars in a group and surrounds the status dot (default: the --bk-ring-separator ring, --bk-layer-raised-bg).
 * @cssprop --bk-avatar-active-color - Colour of the active ring (default --bk-accent-solid).
 * @cssprop --bk-avatar-active-width - Width of the active ring (default --bk-space-0).
 * @cssprop --bk-avatar-active-gap - Gap between the avatar and the active ring (default --bk-space-0).
 * @cssprop --bk-avatar-status-offline - Colour of the offline ring (default --bk-text-muted).
 * @cssprop --bk-avatar-status-size - Minimum diameter of the status dot (default --bk-space-2, from size md --bk-space-3 for the symbol; grows to 35% of the size of larger avatars).
 * @a11y An image with the name from `name`. Set `decorative` where the name is written next to it.
 */
export declare class BkAvatar extends LitElement {
    static properties: {
        name: {};
        src: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        hue: {
            reflect: boolean;
        };
        shape: {
            reflect: boolean;
            useDefault: boolean;
        };
        status: {
            reflect: boolean;
        };
        active: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        decorative: {
            type: BooleanConstructor;
        };
        failed: {
            state: boolean;
        };
    };
    /** Name or e-mail of the person. It sets the initials, the colour and the accessible name. */
    name: string;
    /** Picture URL. The avatar shows initials if the picture fails to load. */
    src: string | undefined;
    /** `xs`, `sm`, `md` (default), `lg`, `xl`. */
    size: "xs" | "sm" | "md" | "lg" | "xl";
    /** Category colour `1` to `8`, from `--bk-hue-N-*`. It replaces the colour that `name` sets. */
    hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
    /** `circle` (default) or `square` (for organisations, projects). */
    shape: "circle" | "square";
    /** Presence dot: `online`, `away`, `busy`, `offline`. */
    status: "online" | "away" | "busy" | "offline" | undefined;
    /** A ring in the accent colour around the avatar: the person who speaks now, the current person. */
    active: boolean;
    /** Hides the avatar from assistive technology (the name is written next to it). */
    decorative: boolean;
    private failed;
    /** The role and the name. The host has only the attributes that the app sets. */
    private internals;
    private readonly slots;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    /**
     * `<bk-avatar-group>` calls this method: `hidden` hides an avatar beyond `max`, `layer` puts earlier avatars on top.
     * `inAction`: the group is the content of a button or a link, whose label names it. The avatar is then decorative.
     * The avatar shows its place through its own states: the group writes no attributes on the avatars of the app.
     */
    setGroupPlace(o: {
        hidden: boolean;
        layer: number;
        inAction?: boolean;
    }): void;
    /** The avatar is in a group that is the content of a button or a link: it is decorative. */
    private inAction;
    /** True while a `<bk-avatar-group>` hides the avatar beyond its `max`. */
    get groupHidden(): boolean;
    protected willUpdate(changed: PropertyValues): void;
    /** At xs and sm the dot is too small for a symbol. */
    private get small();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-avatar": BkAvatar;
    }
}
//# sourceMappingURL=bk-avatar.d.ts.map