import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { ct as e } from "./base-s3v2ML2a.js";
import { q as t } from "./common-_JV9Pund.js";
// dist/internal/sheet.js
var n = e`
  [popover][data-sheet] {
    --_bk-popup-shift: 0 100%;
    position: fixed; inset: auto 0 var(--bk-keyboard-inset, 0px) 0; width: auto; min-width: 0 !important; max-width: none; margin: 0;
    max-height: min(var(--bk-popover-sheet-max-height, 90dvh), calc(100dvh - var(--bk-safe-top) - var(--bk-space-4)));
    padding-inline: max(var(--_bk-popup-padding, var(--bk-space-3)), var(--bk-safe-start), var(--bk-safe-end));
    padding-block-end: max(var(--_bk-popup-padding, var(--bk-space-3)), var(--bk-safe-bottom));
    border-radius: var(--bk-popover-sheet-radius, var(--bk-radius-xl)) var(--bk-popover-sheet-radius, var(--bk-radius-xl)) 0 0;
    border-block-end-width: 0;
  }
  [popover][data-sheet]::backdrop {
    background: var(--bk-popover-sheet-backdrop, var(--bk-scrim)); opacity: 0;
    transition: opacity var(--bk-duration-fast) var(--bk-ease), overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
  }
  [popover][data-sheet]:popover-open::backdrop { opacity: 1; }
  @starting-style { [popover][data-sheet]:popover-open::backdrop { opacity: 0; } }
`;
function r(e, n) {
	let r = t(e, n);
	if (e.toggleAttribute("data-sheet", r), r) {
		for (let t of [
			"position",
			"inset",
			"margin",
			"left",
			"top",
			"min-width",
			"position-anchor",
			"position-area",
			"position-try-fallbacks"
		]) e.style.removeProperty(t);
		delete e.dataset.side;
	}
	return r;
}
export { n, r as t };
