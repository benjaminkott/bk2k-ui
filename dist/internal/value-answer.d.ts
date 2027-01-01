import { type PropertyValues, type ReactiveControllerHost } from "lit";
import type { LocalizeController } from "../i18n.js";
import "#bk/i18n/parts/en/internal/value-answer.js";
import "#bk/i18n/parts/de/internal/value-answer.js";
/** The properties of an element whose value a device must accept first. */
export declare const answerProperties: {
    pending: {
        type: BooleanConstructor;
        reflect: boolean;
    };
    refused: {};
};
interface AnswerHost extends ReactiveControllerHost, HTMLElement {
    pending: boolean;
    refused: string;
}
/**
 * The answer of a device to a new value, shown in one way by `<bk-button-value>` and `<bk-input-dial>`: a dotted line under a
 * value that is on its way, and the words "f/2.8 refused" for a value that the device did not take.
 */
export declare class ValueAnswer {
    private host;
    private loader;
    constructor(host: AnswerHost);
    /** The line shows: not for a short wait, and not for a moment only. */
    get waits(): boolean;
    /** Call it from `willUpdate()`. `text` names the value and says which one is refused and which one stays. */
    update(changed: PropertyValues, i18n: LocalizeController, text: () => {
        label: string;
        refused: string;
        value: string;
    }): void;
}
export declare const answerStyles: import("lit").CSSResult;
export {};
//# sourceMappingURL=value-answer.d.ts.map