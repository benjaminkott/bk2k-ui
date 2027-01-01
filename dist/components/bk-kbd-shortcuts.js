import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { getShortcuts, subscribeShortcuts } from "../shortcuts.js";
import "./bk-kbd.js";
class BkKbdShortcuts extends BkElement {
  static properties = {
    shortcuts: { attribute: false, hasChanged: dataChanged }
  };
  unsubscribe;
  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = subscribeShortcuts(() => this.requestUpdate());
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }
  static styles = [base, css`
    :host { display: block; }
    .groups { display: grid; gap: var(--bk-kbd-shortcuts-gap, var(--bk-space-5)); }
    section { display: grid; }
    h3 {
      margin: 0 0 var(--bk-space-1); font-size: var(--bk-kbd-shortcuts-heading-size, var(--bk-type-eyebrow));
      font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase;
      color: var(--bk-kbd-shortcuts-heading-color, var(--bk-text-muted));
    }
    dl { margin: 0; display: grid; }
    .row {
      display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-4);
      padding-block: var(--bk-kbd-shortcuts-row-padding, var(--bk-space-2));
      border-bottom: var(--bk-border-width) solid var(--bk-kbd-shortcuts-divider, var(--bk-line));
      font-size: var(--bk-kbd-shortcuts-font-size, var(--bk-text-md)); color: var(--bk-kbd-shortcuts-fg, var(--bk-text));
      line-height: var(--bk-line-height-tight);
    }
    .row:last-child { border-bottom: 0; }
    dt { min-width: 0; }
    dd { margin: 0; flex: none; }
  `];
  render() {
    const list = (this.shortcuts ?? getShortcuts()).filter((s) => !s.hidden);
    const groups = [...new Set(list.map((s) => s.group ?? ""))];
    return html`<div class="groups">${groups.map((g, i) => html`<section part="group" aria-labelledby=${g ? `g${i}` : nothing}>
      ${g ? html`<h3 id=${`g${i}`} part="group-heading">${g}</h3>` : nothing}
      <dl>${list.filter((s) => (s.group ?? "") === g).map((s) => html`<div class="row" part="row">
        <dt>${s.label}</dt><dd><bk-kbd keys=${s.keys}></bk-kbd></dd>
      </div>`)}</dl>
    </section>`)}</div>`;
  }
}
define("bk-kbd-shortcuts", BkKbdShortcuts);
export {
  BkKbdShortcuts
};
//# sourceMappingURL=bk-kbd-shortcuts.js.map
