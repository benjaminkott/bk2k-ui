import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-WVebaTDP.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-shell-centered.js
var o = class extends n {
	slots = new i(this);
	static styles = [a, t`
    :host {
      display: block; container-type: inline-size; min-height: var(--bk-app-viewport-height);
      background: var(--bk-app-bg); color: var(--bk-text);
      font-weight: var(--bk-weight-body, var(--bk-weight-regular)); font-feature-settings: var(--bk-features, normal);
    }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr); min-height: var(--bk-app-viewport-height); }
    .column {
      display: grid; grid-template-rows: auto 1fr auto; justify-items: center; gap: var(--bk-app-centered-gap);
      min-width: 0; padding: var(--bk-app-page-padding-narrow);
    }
    main { align-self: center; width: min(100%, var(--bk-app-centered-width)); min-width: 0; }
    .footer { font-size: var(--bk-app-bar-font-size); color: var(--bk-app-bar-fg, var(--bk-text-muted)); text-align: center; }
    .media { display: none; position: relative; overflow: hidden; background: var(--bk-app-centered-media-bg, var(--bk-layer-sunken-bg)); }
    /* Content that is not a picture (a claim, a quote) stands in the middle, in the measure of a lead text. A picture or a video fills the area. */
    .media { grid-template-columns: minmax(0, var(--bk-measure-lead)); place-content: center; padding: var(--bk-space-12); }
    .media ::slotted(:is(img, picture, video, bk-picture)) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    @container (min-width: 900px) {
      .column { padding: var(--bk-app-page-padding-block-start) var(--bk-app-page-padding-inline) var(--bk-app-page-padding-block-end); }
      .layout.has-media { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .layout.has-media .media { display: grid; }
    }
  `];
	render() {
		let t = this.slots;
		return e`<div class="layout ${t.has("media") ? "has-media" : ""}">
      <div class="column" part="column">
        <header part="header" role="banner" ?hidden=${!t.has("header")}><slot name="header"></slot></header>
        <main part="main"><slot></slot></main>
        <footer class="footer" part="footer" role="contentinfo" ?hidden=${!t.has("footer")}><slot name="footer"></slot></footer>
      </div>
      <div class="media" part="media"><slot name="media"></slot></div>
    </div>`;
	}
};
r("bk-shell-centered", o);
export { o as BkShellCentered };
