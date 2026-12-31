import { nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-message-list.js";
import "./bk-tooltip.js";
import "#bk/i18n/parts/en/components/bk-message-rail.js";
import "#bk/i18n/parts/de/components/bk-message-rail.js";
/** One dash of a `bk-message-rail`: a message of the user. */
export interface MessageRailItem {
    /** The `id` attribute of the message in the list. */
    id: string;
    /** The message as plain text. The rail shortens a long text. */
    text: string;
    /** Time of the message (ISO 8601), as `time` of `bk-message`. */
    time?: string;
    /** Shows a gap before the dash, for example where a fresh session took over the conversation. */
    gap?: boolean;
    /** A line of its own in the tooltip, for example the reason for the gap. */
    note?: string;
}
/** Detail of the `select` event of a `bk-message-rail`. */
export interface MessageRailSelectDetail {
    /** The `id` of the chosen message. */
    id: string;
    /** Whether the message is in the list now. */
    loaded: boolean;
}
/**
 * A strip of short dashes beside a `bk-message-list`, one for each message of the user. It shows where the reader is in a
 * long conversation, and it works as a scrollbar that shows the messages: click to go to a message, drag to move through
 * the conversation.
 *
 * ```html
 * <bk-message-list pin-prompt label="Conversation">
 *   <bk-message-rail slot="rail"></bk-message-rail>
 *   <bk-message id="m1" from="user" time="2026-11-16T14:02">Add Storybook, please.</bk-message>
 *   <bk-message author="Assistant">I'll set up Storybook 10 first.</bk-message>
 * </bk-message-list>
 * <script type="module">
 *   document.querySelector("bk-message-rail").items = [{ id: "m1", text: "Add Storybook, please.", time: "2026-11-16T14:02" }, …];
 * </script>
 * ```
 *
 * - Put it in the `rail` slot of the list. The `id` of an item is the `id` attribute of a direct child of the list. The
 *   items come from the app as data, oldest first, so they can include messages that the list does not contain yet.
 * - **Choose a message that is in the list:** the list scrolls to it and marks it, as `scrollToMessage()` of the list does with `highlight`.
 * - **Choose a message that is not in the list:** `select` has `loaded: false`. The app loads the page with the message.
 *   The rail waits and jumps when the message comes into the list. Another choice or a scroll of the reader ends the
 *   wait. For full control, the app calls `preventDefault()`, loads the page and calls `list.scrollToMessage(id)`.
 * - It lies over the margin before the text and takes no space. Give the list an inline padding of at least the width of
 *   the rail (`--bk-message-list-padding`), or a centred column (`--bk-message-list-max-width`).
 * - The pointer selects the nearest dash. A tooltip shows the time and at most two lines of the message. The conversation
 *   does not move.
 * - **Drag along the strip:** the conversation follows the pointer, and the tooltip shows the message at the pointer. The
 *   pointer can leave the strip sideways. Past the ends of the strip, the conversation goes to its start or its end. The
 *   conversation stays where the user releases the pointer. Escape goes back to the place before the drag. A drag does not
 *   fire `select`, with one exception: a release on a message that is not in the list fires it one time, with `loaded: false`.
 * - The wheel over the strip scrolls the conversation.
 * - Many messages move the dashes closer together, down to `--bk-message-rail-distance-min`. Then the strip shows the part
 *   around the current place and fades at an end that hides more. A drag near such an end moves the strip on.
 * - It is hidden while the list is narrower than `--bk-message-rail-show-from`, on a device without hover, and with fewer
 *   than two items.
 *
 * @csspart strip - The strip (`role="listbox"`).
 * @csspart dash - A dash.
 * @cssprop --bk-message-rail-size - Width of the area that takes the pointer (default --bk-space-6 plus --bk-space-1).
 * @cssprop --bk-message-rail-inset - Space between the edge of the list and the dashes (default --bk-space-3).
 * @cssprop --bk-message-rail-margin - Smallest space above and below the strip (default --bk-space-6).
 * @cssprop --bk-message-rail-distance - Distance from one dash to the next (default --bk-space-2).
 * @cssprop --bk-message-rail-distance-min - Smallest distance, with many messages (default --bk-space-1-5).
 * @cssprop --bk-message-rail-gap - More space before an item with `gap` (default --bk-space-3).
 * @cssprop --bk-message-rail-dash-height - Height of a dash (default --bk-space-0).
 * @cssprop --bk-message-rail-dash-width - Width of a dash (default --bk-space-2).
 * @cssprop --bk-message-rail-dash-width-current - Width of the dash of the current place and of the neighbours of the active dash (default --bk-space-3).
 * @cssprop --bk-message-rail-dash-width-active - Width of the dash under the pointer or the keyboard (default --bk-space-4).
 * @cssprop --bk-message-rail-color - Colour of a dash (default --bk-line-strong).
 * @cssprop --bk-message-rail-color-current - Colour of the dash of the current place and of the active dash (default --bk-text).
 * @cssprop --bk-message-rail-fade - Length of the fade at an end that hides more (default --bk-space-8).
 * @cssprop --bk-message-rail-show-from - The rail shows from this width of the list (default --bk-breakpoint-md).
 *
 * @fires select - `CustomEvent<MessageRailSelectDetail>`: the user chose a message with a click or a key, or released a drag on a message that is not in the list. `preventDefault()` stops the jump.
 *
 * @tag bk-message-rail
 * @keyboard ↑, ↓ - Go to the previous or the next dash. The tooltip shows its message.
 * @keyboard Home, End - Go to the first or the last dash.
 * @keyboard Enter, Space - Jump to the message.
 * @keyboard Escape - Hide the tooltip. During a drag: go back to the place before the drag.
 * @a11y WAI-ARIA APG listbox with one Tab stop. `aria-activedescendant` marks the active dash. The name of an option contains the time and the text of the message, its description is the `note`. The selected option is the current place. The focus stays on the rail after a jump. While the rail waits for a message, it has `aria-busy`. A dash is smaller than the minimum target size, so the whole strip is one target.
 */
export declare class BkMessageRail extends BkElement {
    static properties: {
        items: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        shown: {
            state: boolean;
        };
        current: {
            state: boolean;
        };
        active: {
            state: boolean;
        };
        anchorTop: {
            state: boolean;
        };
        waiting: {
            state: boolean;
        };
    };
    /** The messages of the user, oldest first, also those that are not in the list yet. */
    items: MessageRailItem[];
    /** Accessible name (default: i18n `messageRail`). */
    label: string | undefined;
    /** The list has the width for the rail. */
    private shown;
    /** The index of the item that the reader is at, or -1. */
    private current;
    /** The index of the dash under the pointer or the keyboard, or -1. */
    private active;
    /** The centre of the active dash in the frame, in px. */
    private anchorTop;
    /** The id of the chosen message that is not in the list yet. */
    private waiting;
    private i18n;
    private list;
    /** The items whose message is in the list: the element to the index of the item. */
    private loaded;
    /** The message of each item, or `undefined` for one that is not in the list. */
    private messages;
    /** The items or the children of the list changed. */
    private stale;
    private mo;
    /** Watches the ids too: a framework can use an element again for another message. */
    private idMo;
    /** The centres of the dashes in the strip, in px. They stay valid until the size or the items change. */
    private centres?;
    /** The item that the tooltip shows. It stays while the tooltip fades out. */
    private hint?;
    private hovered;
    private pointerY;
    private timer?;
    private drag?;
    /** The end of a drag also fires a click. */
    private dragged;
    /** The wheel scrolls the conversation: the strip follows, also under the pointer, until the pointer moves. */
    private wheeled;
    /** The frame in which a drag at an end of the strip moves the strip, and the time of the last one. */
    private edgeFrame;
    private edgeTime;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    private refresh;
    private readSize;
    private get visible();
    private get strip();
    private get tooltip();
    protected willUpdate(changed: PropertyValues): void;
    /** Finds the messages of the items in the list, and lets the list tell which one the reader is at. */
    private connectItems;
    private onPlace;
    protected updated(changed: PropertyValues): void;
    /** Moves the strip along with the current place, but not under the pointer or the keyboard. */
    private followPlace;
    private reveal;
    /** The scroll place that shows a dash in the middle of the strip; undefined while all of them show. */
    private placeOf;
    private measure;
    /** The index of the dash that is nearest to a position in the viewport. */
    private nearest;
    /** Makes a dash the active one and shows its tooltip, after a delay for a pointer that only crosses the margin. */
    private activate;
    private hideTooltip;
    private onPointerMove;
    private onPointerEnter;
    private onPointerLeave;
    private onTooltipEnter;
    private onTooltipLeave;
    private onPointerDown;
    /** Follows the pointer: the tooltip shows the nearest message, and the conversation goes to the place at the pointer. */
    private moveDrag;
    private scrub;
    /** How fast a drag moves the strip (in px per ms). It is 0 away from the ends, and at an end that hides nothing. */
    private edgeSpeed;
    private moveStrip;
    private onPointerUp;
    /** The browser ended the press, for example because a dialog opened. The conversation stays where it is. */
    private onCaptureLost;
    private onDragKeydown;
    private endDrag;
    /** The strip moved under a pointer that stands still. */
    private onStripScroll;
    /** As over a scrollbar: the conversation scrolls, and not the strip or the page. */
    private onWheel;
    private onFocus;
    private onBlur;
    private toDash;
    private onKeydown;
    private onClick;
    private choose;
    /** The reader does something else in the conversation: a message that comes later must not move the view. */
    private onReader;
    private when;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-rail": BkMessageRail;
    }
}
//# sourceMappingURL=bk-message-rail.d.ts.map