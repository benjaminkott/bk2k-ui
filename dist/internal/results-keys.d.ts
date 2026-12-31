import type { LitElement, ReactiveController } from "lit";
/**
 * The arrow keys between a search field and its results (`results="<id>"` of `bk-input-text` and `bk-input-search`):
 * - ↓ in the field moves the focus to the first result, in a radio group to its Tab stop. The field calls `enter()`.
 * - ↑ in the first row of the results moves the focus back to the field.
 * - Between links and rows, which have no arrow keys of their own, the arrow keys move as in a grid (`gridStep`).
 * The results are in the tree of the field. The listeners are on the root of that tree, so the app can render the
 * results later or again. They exist only while the field names results.
 */
export declare class ResultsKeys implements ReactiveController {
    private host;
    private root?;
    constructor(host: LitElement & {
        resultsId: string | undefined;
    });
    hostConnected(): void;
    hostUpdated(): void;
    hostDisconnected(): void;
    private bind;
    private unbind;
    private get container();
    /** ↓ in the field. Returns true when the focus moved to the results. */
    enter(e: KeyboardEvent): boolean;
    /** The results, when the focus is on one of them. A control inside a result keeps its keys. */
    private resultsAt;
    private onLeave;
    private onMove;
}
//# sourceMappingURL=results-keys.d.ts.map