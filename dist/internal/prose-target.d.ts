/** A `bk-prose`: the element and the targets in its text. */
export interface ProseTarget extends HTMLElement {
    /** The element of the text with this id. */
    targetOf(id: string): HTMLElement | null;
}
/** Registers a connected element. */
export declare function addProseTarget(el: ProseTarget): void;
/** Removes a disconnected element. */
export declare function removeProseTarget(el: ProseTarget): void;
/** An element shows a new text. `first`: it is the first text of the element. */
export declare function proseTextChanged(first: boolean): void;
/** For the tests: forgets the state of the page. */
export declare function resetProseTargets(): void;
//# sourceMappingURL=prose-target.d.ts.map