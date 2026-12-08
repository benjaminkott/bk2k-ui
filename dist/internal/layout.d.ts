import { type ReactiveController, type ReactiveControllerHost } from "lit";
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
//# sourceMappingURL=layout.d.ts.map