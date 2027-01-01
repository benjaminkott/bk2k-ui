import { css } from "lit";
import { announce } from "./announcer.js";
import { LoadingController } from "./loading.js";
import "#bk/i18n/parts/en/internal/value-answer.js";
import "#bk/i18n/parts/de/internal/value-answer.js";
const answerProperties = {
  pending: { type: Boolean, reflect: true },
  refused: {}
};
class ValueAnswer {
  host;
  loader;
  constructor(host) {
    this.host = host;
    this.loader = new LoadingController(host);
  }
  /** The line shows: not for a short wait, and not for a moment only. */
  get waits() {
    return this.loader.visible;
  }
  /** Call it from `willUpdate()`. `text` names the value and says which one is refused and which one stays. */
  update(changed, i18n, text) {
    this.loader.set(this.host.pending);
    if (changed.has("refused") && this.host.refused)
      announce(i18n.t("valueRefusedStays", text()));
  }
}
const answerStyles = css`
  .waits { text-decoration: underline dotted; text-decoration-thickness: var(--bk-indicator-width); text-underline-offset: 0.2em; }
`;
export {
  ValueAnswer,
  answerProperties,
  answerStyles
};
//# sourceMappingURL=value-answer.js.map
