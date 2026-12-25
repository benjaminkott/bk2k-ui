/** The place of a marker: the number of its note, and its position among the markers of the note. */
export interface FootnoteRef {
    /** The number of the note. */
    number: number;
    /** The position of the marker among the markers of the note, from 0. */
    index: number;
    /** The number of markers of the note. */
    count: number;
    /** The note. */
    note: FootnoteNote;
}
/** A marker (`bk-footnote`). */
export interface FootnoteMarker extends HTMLElement {
    /** The id of the note. */
    readonly note: string;
    /** Gives the marker its place, or `undefined` when the page has no note with its id. */
    setFootnoteRef(ref: FootnoteRef | undefined): void;
    /** Moves the focus to the marker and shows it. */
    reveal(): void;
}
/** A note (`bk-footnotes-item`). */
export interface FootnoteNote extends HTMLElement {
    /** Gives the note its number and its markers. */
    setFootnoteState(number: number | undefined, markers: FootnoteMarker[]): void;
    /** Moves the focus to the note and shows it. */
    reveal(): void;
}
/** Registers a connected marker. */
export declare function addFootnoteMarker(marker: FootnoteMarker): void;
/** Removes a disconnected marker. */
export declare function removeFootnoteMarker(marker: FootnoteMarker): void;
/** Registers a connected note. */
export declare function addFootnoteNote(note: FootnoteNote): void;
/** Removes a disconnected note. */
export declare function removeFootnoteNote(note: FootnoteNote): void;
/** Numbers the markers and the notes again in a microtask (once for all changes of a task). */
export declare function scheduleFootnotes(): void;
/** Resolves when the numbers are current. */
export declare function footnotesSettled(): Promise<void>;
/**
 * Marks the element that a footnote link jumped to (`:state(target)`, as `:target` for a fragment). Only one element
 * of the page is the target: the mark of the earlier target goes away.
 */
export declare function markFootnoteTarget(el: HTMLElement, internals: ElementInternals): void;
/** Removes the mark of a target that leaves the page. */
export declare function clearFootnoteTarget(el: HTMLElement): void;
/**
 * Shows the target of a footnote link: it moves the focus to `focusable` and scrolls `el` into view. The scroll is
 * smooth, except with reduced motion. `scroll-margin` of `el` keeps it clear of a sticky header.
 */
export declare function revealFootnoteTarget(el: HTMLElement, internals: ElementInternals, focusable: HTMLElement | null | undefined): void;
/** The letter of the n-th marker of a note (from 0): a, b, …, z, aa, ab, … */
export declare function footnoteLetter(index: number): string;
/** A plain click: the primary button and no modifier key. Other clicks keep the default of the browser. */
export declare function isPlainClick(e: MouseEvent): boolean;
//# sourceMappingURL=footnotes.d.ts.map