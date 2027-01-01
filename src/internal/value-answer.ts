import { css, type PropertyValues, type ReactiveControllerHost } from "lit";
import type { LocalizeController } from "../i18n.js";
import { announce } from "./announcer.js";
import { LoadingController } from "./loading.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/value-answer.js";
import "#bk/i18n/parts/de/internal/value-answer.js";
// end of texts

/** The properties of an element whose value a device must accept first. */
export const answerProperties = {
  pending: { type: Boolean, reflect: true },
  refused: {},
};

interface AnswerHost extends ReactiveControllerHost, HTMLElement {
  pending: boolean;
  refused: string;
}

/**
 * The answer of a device to a new value, shown in one way by `<bk-button-value>` and `<bk-input-dial>`: a dotted line under a
 * value that is on its way, and the words "f/2.8 refused" for a value that the device did not take.
 */
export class ValueAnswer {
  private loader: LoadingController;

  constructor(private host: AnswerHost) {
    this.loader = new LoadingController(host);
  }

  /** The line shows: not for a short wait, and not for a moment only. */
  get waits() { return this.loader.visible; }

  /** Call it from `willUpdate()`. `text` names the value and says which one is refused and which one stays. */
  update(changed: PropertyValues, i18n: LocalizeController, text: () => { label: string; refused: string; value: string }) {
    this.loader.set(this.host.pending);
    // Without a sender: the button and the dial of one setting say it once.
    if (changed.has("refused") && this.host.refused) announce(i18n.t("valueRefusedStays", text()));
  }
}

export const answerStyles = css`
  .waits { text-decoration: underline dotted; text-decoration-thickness: var(--bk-indicator-width); text-underline-offset: 0.2em; }
`;
