import { type ReactiveController, type ReactiveControllerHost } from "lit";
/**
 * Runs `read` once before the next paint, together with all other measurements of the frame, and then the function that
 * it returns. A read of the layout or of a style in `willUpdate`, `firstUpdated` or `updated` makes the browser calculate
 * the page once for each element. Returns the function that cancels the read.
 */
export declare function readSoon(read: LayoutRead): () => void;
/** Coalesces measurements before paint, with one read phase followed by one write phase. */
export declare class LayoutController implements ReactiveController {
    private host;
    private read;
    private promise?;
    private resolve?;
    private reject?;
    constructor(host: ReactiveControllerHost & {
        isConnected: boolean;
    }, read: () => () => void);
    get done(): Promise<void>;
    request: () => void;
    /** Called by the shared queue, never by a component. */
    measure(): () => void;
    private finish;
    hostDisconnected(): void;
}
/** Reads the layout and returns what to write. */
export type LayoutRead = () => () => void;
/**
 * Runs `read` after each change of the size of an element, before paint. All elements share one observer: it reads for
 * all elements that changed in a frame and then writes. With an observer for each element, each write makes the next
 * read calculate the layout again. Call `unwatchSize()` when the component disconnects.
 */
export declare function watchSize(el: Element, read: LayoutRead): void;
export declare function unwatchSize(el: Element, read: LayoutRead): void;
//# sourceMappingURL=layout.d.ts.map