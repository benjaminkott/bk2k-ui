import { type PropertyValues } from "lit";
import { BkElement } from "./element.js";
import { type Placement } from "./anchor.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import "#bk/i18n/parts/en/internal/popover-base.js";
import "#bk/i18n/parts/de/internal/popover-base.js";
/** How a popup shows on a narrow screen: `auto` as a bottom sheet below `--bk-sheet-below`, `never` anchored, `always` as a sheet. */
export type SheetMode = "auto" | "never" | "always";
/** Where focus goes when the panel opens. */
export type OpenFocus = "content" | "first" | "last" | "panel";
/**
 * The shared part of `<bk-popover>` and `<bk-menu>`: a native popover (top layer, light dismiss) anchored
 * to a `trigger` slot, an element given by `for`, or an invoker command button, with a bottom sheet on a
 * narrow screen. It has no tag. Hover cards and selection toolbars belong to `<bk-popover>` only.
 */
export declare class PopoverBase extends BkElement {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        htmlFor: {
            attribute: string;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Whether the panel is showing. Set it, or use `show()`, `hide()` and `toggle()`. */
    open: boolean;
    /** Preferred side and alignment: `bottom-start` (default), `bottom`, `bottom-end`, `top-*`, `start-*`, `end-*`, `left-*`, `right-*`. The sides `start` and `end` follow the writing direction. The panel flips when the side has no room. */
    placement: Placement;
    /** Accessible name of the panel. Defaults to the trigger's name, else the i18n text `dialog`. */
    label: string | undefined;
    /** Id of an element that anchors the popover and toggles it on click, instead of the `trigger` slot. */
    htmlFor: string | undefined;
    /** On a narrow screen: `auto` (default) a bottom sheet below `--bk-sheet-below`, `never` anchored, `always` a sheet. */
    sheet: SheetMode;
    protected readonly i18n: LocalizeController;
    /** i18n key of the panel's name when there is neither `label` nor a trigger. */
    protected fallbackNameKey: MessageKey;
    /** The slotted trigger element, if any. */
    protected trigger: HTMLElement | null;
    /** `aria-haspopup` value and role of the panel. */
    protected popupRole: "dialog" | "menu";
    /** Where focus goes on the next open. */
    protected openFocus: OpenFocus;
    protected stopAnchor?: () => void;
    /** The element that the open panel is placed at. */
    protected anchored?: Element;
    /** The element found by `for`; it replaces the trigger slot. */
    private forTarget;
    private openAtPointerDown;
    private restoreFocus;
    /** Set right before a close that must not move focus back (for example Tab out of a menu). */
    protected skipFocusRestore: boolean;
    /** The default of `sheet`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
    protected get defaultSheet(): SheetMode;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The floating panel element. */
    protected get panel(): HTMLElement | null;
    private get anchorEl();
    /** Opens the popover. */
    show(): void;
    /** Closes the popover. */
    hide(): void;
    /** Toggles the popover; `force` opens (true) or closes (false) it. */
    toggle(force?: boolean): void;
    /** Finds the element of `for` and listens on it like on a slotted trigger. */
    private resolveFor;
    private unlistenFor;
    private onForPointerDown;
    private onForClick;
    private onForKeydown;
    private onForEnter;
    private onForLeave;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** A swipe down on the handle closes the sheet; the scrim and Esc work as well. */
    private onSheetDown;
    /** The button of an invoker command that has no slotted trigger: the popover anchors to it. */
    private commandSource;
    /** Whether it was open when the pointer went down on the command button (light dismiss closes it before the click). */
    private commandPointerOpen?;
    private onCommandPointerDown;
    private onCommand;
    private adoptCommandSource;
    protected updated(changed: PropertyValues): void;
    /** No light dismiss and no focus move: a hover card and a selection toolbar close by their own rules. */
    protected get manual(): boolean;
    /** The trigger keeps its own behaviour (a click does not toggle) and only gets `aria-details`. */
    protected get triggerPassive(): boolean;
    /** A virtual anchor element instead of the trigger (the selection toolbar). */
    protected virtualAnchor(): HTMLElement | null;
    /** The pointer entered or left the trigger or the panel (hover cards). */
    protected onHoverPointer(_part: "trigger" | "panel", _on: boolean, _e: PointerEvent): void;
    /** After the panel opened. */
    protected onOpened(): void;
    /** After the panel closed, and when the element leaves the document. */
    protected onClosed(): void;
    /** Moves focus into the freshly opened panel. Subclasses override for their own model. */
    protected focusOnOpen(_intent: OpenFocus): void;
    /** Puts aria-haspopup/aria-expanded on the trigger's focusable element and names the panel. */
    protected syncTrigger(): void;
    /** The trigger from the light DOM, before the first render: the popover does not render again when its slot reports it. */
    protected willUpdate(changed: PropertyValues): void;
    protected firstUpdated(changed: PropertyValues): void;
    private onTriggerSlot;
    private onTriggerPointerDown;
    private onTriggerClick;
    /** Where focus goes back when the panel closes with focus inside: the trigger. */
    protected get focusReturn(): HTMLElement | null;
    /** Whether focus is in the panel or its content (not on the trigger). */
    protected focusInPanel(): boolean;
    /** Keyboard on the trigger; the menu adds ArrowUp/ArrowDown. */
    protected onTriggerKeydown(_e: KeyboardEvent): void;
    /** Keyboard inside the panel. */
    protected onPanelKeydown(_e: KeyboardEvent): void;
    /**
     * Esc closes the panel and calls `preventDefault()`, so the Esc handler of an app can check `defaultPrevented`.
     * Content that consumed the key first (a nested popup) keeps the panel open. The native light dismiss does not start.
     */
    private escape;
    private onBeforeToggle;
    private onToggle;
    /** CSS part name of the panel; subclasses override. */
    protected get panelPart(): string;
    /**
     * The element with class `anchor` that the panel is positioned against, around the trigger
     * slot. Subclasses that open without a trigger (a context menu) render their own.
     */
    protected renderAnchor(): import("lit-html").TemplateResult<1>;
    render(): import("lit-html").TemplateResult<1>;
    /** Mouse down in the panel; `<bk-popover>` keeps a text selection alive here. */
    protected onPanelMouseDown(_e: MouseEvent): void;
    /** Extra shadow content after the panel (the virtual anchor of a selection toolbar). */
    protected renderExtra(): unknown;
    /** Panel content; subclasses override. */
    protected renderPanel(): import("lit-html").TemplateResult<1>;
}
//# sourceMappingURL=popover-base.d.ts.map