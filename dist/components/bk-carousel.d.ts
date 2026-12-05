import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-carousel-item.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-circle.js";
import "../icons/set/play-circle.js";
/**
 * A row of slides that the user steps through: pictures, cards, tips. Content without a surface:
 * a slide takes any content, and a `<bk-card>` in a slide brings its own frame.
 *
 * ```html
 * <bk-carousel label="Highlights">
 *   <bk-carousel-item>…</bk-carousel-item>
 *   <bk-carousel-item>…</bk-carousel-item>
 * </bk-carousel>
 * ```
 *
 * Follows the WAI-ARIA APG carousel pattern with tabbed controls: a region named by `label`
 * (`aria-roledescription="carousel"`), slides named "Slide n of m", previous and next buttons, and
 * pagination dots as a tab list (arrow keys, Home and End move between the dots). The slides sit
 * in a scroll-snap track, so a swipe, a trackpad or the arrow keys on the track also move them.
 *
 * `autoplay` steps through the slides every `interval` ms and shows a pause button. It stops while the
 * pointer is over the carousel or focus is inside, and it does not start when the user prefers
 * reduced motion (the pause button then shows "start"). While it plays, the slides are not
 * announced; at rest a change is announced as "Slide n of m" through the shared live region
 * (`announce()`, also in a modal dialog). Slides other than the current one are `inert`: they stay
 * visible for the scroll, but their links and fields leave the tab order. The pause button comes
 * first in the tab order (APG). Each dot has `aria-controls` that points to its slide. `loop` lets previous and next wrap around; autoplay always wraps.
 *
 * **Several slides at once.** `--bk-carousel-item-size` on the carousel or on a slide makes the slides
 * narrower than the carousel (`280px`), so several stand side by side. The carousel measures how many fit.
 * It steps slide by slide and stops when the last slide is in view: the dots, the buttons, `loop` and
 * autoplay count these stops. `index` is the first visible slide. Every slide in view can be operated;
 * only the hidden ones are `inert`. When all slides fit, the controls do not show. A change is
 * announced as "Slides 2 to 4 of 8".
 *
 * **Controls in another place.** A `<bk-carousel-controls for="<id>">` shows the previous and next buttons of the
 * carousel with that `id` somewhere else in the same root, for example in the `actions` of a `<bk-page-section>`.
 * While such controls point to the carousel, the carousel hides its own buttons and dots. The pause button of `autoplay` stays.
 *
 * Fires `change` when the visible slide changes; read `index`.
 *
 * i18n keys: `carousel` (default name), `slideOf`, `slidesOf`, `slides`, `previousSlide`, `nextSlide`, `goToSlide`,
 * `pauseSlides`, `playSlides`.
 *
 * @slot - `<bk-carousel-item>` elements.
 * @csspart track - The scrolling track.
 * @csspart controls - The row with buttons and dots.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart dots - The tab list of the dots.
 * @csspart dot - One dot.
 * @csspart rotation - The row above the track with the pause button (first in the tab order).
 * @csspart pause - The pause or start button of `autoplay`.
 * @cssprop --bk-carousel-gap - Space between slides (default --bk-space-4).
 * @cssprop --bk-carousel-controls-gap - Space between the track and the controls (default --bk-space-3).
 * @cssprop --bk-carousel-controls-spacing - Space between the buttons and dots (default --bk-space-1).
 * @cssprop --bk-carousel-dot-size - Visible size of a dot (default --bk-space-2).
 * @cssprop --bk-carousel-dot-color - Colour of a dot (default --bk-line-strong).
 * @cssprop --bk-carousel-dot-current-color - Colour of the current dot (default --bk-accent-solid).
 * @cssprop --bk-carousel-dot-hover-color - Colour of a dot on hover (default --bk-text-muted).
 * @cssprop --bk-carousel-bleed - Room around the slides inside the track, so that their shadows show; a negative margin keeps the layout (default --bk-space-3).
 * @cssprop --bk-carousel-radius - Corner radius of the track and its focus ring (default --bk-radius-md).
 * @cssprop --bk-carousel-duration - Duration of the slide animation of the dots (default --bk-duration).
 * @fires {Event} change - The visible slide changed (swipe, buttons, dots, keys, autoplay). Bubbles, composed.
 *
 * @tag bk-carousel
 * @keyboard ←, → - On the track: the previous or next slide; the arrows follow the writing direction.
 * @keyboard ←, →, Home, End - On the dots: move to the previous, next, first or last slide.
 * @a11y WAI-ARIA APG carousel: the pause button comes first in the tab order, the dots are a tab list, and each dot points to its slide with `aria-controls`. Autoplay stops while the pointer or the focus is in the carousel.
 */
export declare class BkCarousel extends LitElement {
    static properties: {
        label: {};
        autoplay: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        interval: {
            type: NumberConstructor;
        };
        loop: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        index: {
            type: NumberConstructor;
        };
        count: {
            state: boolean;
        };
        perView: {
            state: boolean;
        };
        userPaused: {
            state: boolean;
        };
        hold: {
            state: boolean;
        };
        external: {
            state: boolean;
        };
    };
    /** Accessible name of the carousel (default: i18n `carousel`). */
    label: string | undefined;
    /** Steps through the slides on its own and shows a pause button. Stops on hover and focus; off for reduced motion. */
    autoplay: boolean;
    /** Time between two slides in ms with `autoplay` (default 5000). */
    interval: number;
    /** Previous on the first slide goes to the last, and next on the last goes to the first. */
    loop: boolean;
    /** Index of the visible slide (0-based). Set it to move; `goTo()` does the same. */
    index: number;
    private count;
    /** How many slides fit side by side (measured). */
    private perView;
    /** The user pressed pause (or reduced motion keeps autoplay off). */
    private userPaused;
    /** Pointer or focus is in the carousel: autoplay waits. */
    private hold;
    /** A `<bk-carousel-controls>` points to the carousel: it hides its own controls. */
    private external;
    private readonly i18n;
    private observer?;
    private timer;
    private reduced;
    private pointerIn;
    private focusIn;
    private visible;
    private sizes;
    /** The slide a scroll goes to (set by code); the component ignores the scroll position until it is there. */
    private target;
    private targetTimer;
    /** The slides were set up once (a start `index` scrolled there). */
    private started;
    /** A mouse drag on the track: where it started, and whether it moved far enough to pan. */
    private drag;
    constructor();
    static styles: import("lit").CSSResult[];
    private get track();
    private get items();
    /** The number of stops: one for each first visible slide, up to the one that shows the last slide. */
    private get stops();
    /** Counts the slides that fit side by side. */
    private measure;
    /** Whether the slides advance on their own right now. */
    get playing(): boolean;
    /** Scrolls to slide `i` (0-based; out-of-range values wrap with `loop`, else clamp). */
    goTo(i: number): void;
    /** Scrolls to slide `i`. Until it arrives, the scroll position does not set `index` back. */
    private scrollToSlide;
    /** Goes to the next slide. */
    next(): void;
    /** Goes to the previous slide. */
    previous(): void;
    private setIndex;
    /** "Slide 2 of 8", or "Slides 2 to 4 of 8" while several are in view. */
    private position;
    connectedCallback(): void;
    disconnectedCallback(): void;
    private onEnter;
    private onLeave;
    private onFocusIn;
    private onFocusOut;
    /** The slides changed: name them, observe them. */
    private onSlots;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /**
     * A mouse cannot swipe a scroll container: the carousel pans the track with a drag.
     * Touch and trackpads scroll it natively.
     */
    private onPointerDown;
    private onPointerMove;
    private onPointerUp;
    private onTrackKeydown;
    private onDotKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-carousel": BkCarousel;
    }
}
//# sourceMappingURL=bk-carousel.d.ts.map