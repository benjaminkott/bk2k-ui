import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/closed-caption.js";
import "../icons/set/closed-caption-fill.js";
import "../icons/set/error.js";
import "../icons/set/fullscreen.js";
import "../icons/set/fullscreen-exit.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "../icons/set/volume-off.js";
import "../icons/set/volume-up.js";
import "#bk/i18n/parts/en/components/bk-video.js";
import "#bk/i18n/parts/de/components/bk-video.js";
import "#bk/i18n/parts/load/components/bk-video.js";
/**
 * A video with controls that look the same in every browser: play and pause, a position slider, the
 * time, mute, captions and full screen. For a product video, a talk, a video in an article or a
 * background video in a hero.
 *
 * ```html
 * <bk-video ratio="16/9">
 *   <video src="/tour.webm" poster="/tour.jpg" preload="metadata">
 *     <track kind="captions" src="/tour.en.vtt" srclang="en" label="English">
 *   </video>
 * </bk-video>
 * ```
 *
 * - Put a `<video>` with its sources and tracks in the default slot. For a plain file, `src` and
 *   `poster` are enough. The element turns off the native controls of the video.
 * - `ratio` sets the aspect ratio (`16/9`). The video covers the box. Without `ratio` the video keeps its own ratio.
 * - Before the first play a large play button is over the poster. A click on the picture plays or pauses.
 * - While the video plays, the controls hide after a moment without a pointer move. They show
 *   again on a pointer move and while a control has the focus.
 * - The captions button shows when the video has a `captions` or `subtitles` track. The element
 *   draws the captions itself, above the controls, so the controls never cover them. It prefers
 *   the track in the language of the page.
 * - `ambient` is for a background video (`<video autoplay muted loop playsinline>`): no controls,
 *   only a pause button in the corner, so the user can stop the motion. With reduced motion the
 *   video does not start on its own.
 * - Listen to the events of your `<video>` (`play`, `ended`, `timeupdate`) for app logic.
 *
 * It is content, not a container: it has no border, shadow or padding. The controls are dark in both themes
 * (`--bk-media-*`), as in `bk-image-viewer`.
 *
 * i18n keys: `video` (name of the player), `play`, `pause`, `videoSeek`, `videoTime`, `mute`,
 * `captions`, `fullscreen`, `exitFullscreen`, `videoError`.
 *
 * @slot - The `<video>`, with its `<source>` and `<track>` elements. Leave it empty with `src`.
 * @csspart base - The player.
 * @csspart frame - The box of the picture.
 * @csspart video - The `<video>` that the element makes from `src`.
 * @csspart play - The large play button over the poster, and the pause button of `ambient`.
 * @csspart controls - The bar of the controls.
 * @csspart seek - The position slider.
 * @csspart time - The current time and the duration.
 * @csspart captions - The caption text.
 * @cssprop --bk-video-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-video-bg - Background behind the picture (default --bk-media-backdrop).
 * @cssprop --bk-video-ratio - Aspect ratio when `ratio` is not set (default auto: the ratio of the video).
 * @cssprop --bk-video-color-scheme - Colour scheme of the controls; global tokens resolve in it (default dark).
 * @cssprop --bk-video-fg - Text and icon colour of the controls (default --bk-on-media).
 * @cssprop --bk-video-muted - Colour of the time (default --bk-on-media-muted).
 * @cssprop --bk-video-control-bg - Background of the bar and of the round buttons (default --bk-media-control-bg).
 * @cssprop --bk-video-inset - Space between the edge of the picture and the bar (default --bk-space-2).
 * @cssprop --bk-video-padding - Space between the edge of the bar and its controls (default --bk-space-1).
 * @cssprop --bk-video-gap - Space between the controls of the bar (default --bk-space-1).
 * @cssprop --bk-video-track - Colour of the track of the position slider (default --bk-media-line, else a translucent fg).
 * @cssprop --bk-video-buffered - Colour of the loaded part of the track (default a translucent fg).
 * @cssprop --bk-video-progress - Colour of the played part and of the thumb (default --bk-on-media).
 * @cssprop --bk-video-track-size - Thickness of the track (default --bk-space-1).
 * @cssprop --bk-video-thumb-size - Size of the thumb (default --bk-space-3).
 * @cssprop --bk-video-caption-bg - Background of the caption text (default --bk-media-backdrop).
 * @cssprop --bk-video-caption-fg - Colour of the caption text (default --bk-on-media).
 * @cssprop --bk-video-caption-size - Size of the caption text (default --bk-type-body).
 *
 * @keyboard Space, K - Play or pause (Space on a button presses the button).
 * @keyboard ←, → - On the slider and in the player: 5 seconds back or forward (they follow the writing direction).
 * @keyboard ↓, ↑ - On the slider: 5 seconds back or forward.
 * @keyboard PageDown, PageUp - On the slider: a tenth of the video back or forward.
 * @keyboard Home, End - On the slider: the start or the end.
 * @keyboard M - Mute or unmute.
 * @keyboard C - Show or hide the captions.
 * @keyboard F - Full screen on or off.
 * @a11y The player is a `group` named by `label` (else "Video"). Every control is a button with a name; mute and captions are toggle buttons (`aria-pressed`). The position is a `slider` whose value text shows the time ("1 minute, 5 seconds of 3 minutes"). The controls stay visible while one has the focus. `ambient` has a pause button (WCAG 2.2.2) and respects reduced motion.
 * @tag bk-video
 */
export declare class BkVideo extends LitElement {
    static shadowRootOptions: {
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
        delegatesFocus: boolean;
    };
    static properties: {
        src: {};
        poster: {};
        ratio: {
            reflect: boolean;
        };
        label: {};
        ambient: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        paused: {
            state: boolean;
        };
        started: {
            state: boolean;
        };
        current: {
            state: boolean;
        };
        duration: {
            state: boolean;
        };
        loadedTo: {
            state: boolean;
        };
        muted: {
            state: boolean;
        };
        captions: {
            state: boolean;
        };
        cue: {
            state: boolean;
        };
        hasCaptions: {
            state: boolean;
        };
        fullscreen: {
            state: boolean;
        };
        canFullscreen: {
            state: boolean;
        };
        idle: {
            state: boolean;
        };
        failed: {
            state: boolean;
        };
    };
    /** Address of the video, for a plain file. For sources and tracks, put a `<video>` in the slot. */
    src: string;
    /** Picture before the first play (with `src`). */
    poster: string;
    /** Aspect ratio of the box, as in CSS (`16/9`). Unset: the ratio of the video. */
    ratio: string | undefined;
    /** Name of the player for assistive technology (default "Video"). */
    label: string | undefined;
    /** A background video: no controls, only a pause button. Reduced motion stops it from starting on its own. */
    ambient: boolean;
    private paused;
    private started;
    private current;
    private duration;
    private loadedTo;
    private muted;
    private captions;
    private cue;
    private hasCaptions;
    private fullscreen;
    private canFullscreen;
    private idle;
    private failed;
    private i18n;
    private loader;
    private bound;
    private idleTimer;
    private seekingPointer;
    private readonly onMedia;
    private readonly onTracks;
    private readonly onCue;
    private readonly onFullscreen;
    constructor();
    /** The `<video>`: the one in the slot, else the one made from `src`. */
    get media(): HTMLVideoElement | null;
    /** Starts the video, as `HTMLMediaElement.play()`. */
    play(): Promise<void>;
    /** Pauses the video, as `HTMLMediaElement.pause()`. */
    pause(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    /** Follows the current `<video>`: listens to its events and turns off its native controls. */
    private bind;
    private unbind;
    /** Reads the state of the video. */
    private sync;
    private captionTracks;
    /** The element writes the captions itself: a shown track becomes `hidden`, and its cues show in `captions`. */
    private syncTracks;
    private syncCue;
    private toggle;
    private toggleMute;
    private toggleCaptions;
    private toggleFullscreen;
    private seekTo;
    private get rtl();
    /** The controls show; while the video plays they hide again after a moment without a pointer move. */
    private wake;
    private onKey;
    private onSeekKey;
    private seekFromPointer;
    private onSeekDown;
    private onSeekMove;
    private onSeekUp;
    private onFrameClick;
    private startFromPoster;
    /** "1:05", "1:02:05": minutes and seconds in the digits of the locale. */
    private clock;
    static styles: import("lit").CSSResult[];
    private renderControls;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-video": BkVideo;
    }
}
//# sourceMappingURL=bk-video.d.ts.map