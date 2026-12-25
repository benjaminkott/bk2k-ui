import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-skeleton.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/link--LWXu_Hm.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as i } from "./chunks/live-ISisUpQe.js";
import { t as _ } from "./chunks/style-map-BYZZXTL2.js";
import { c as o, l, t as f } from "./chunks/i18n-PfFKELlG.js";
import { o as A, t as u } from "./chunks/anchor-C2IuVVOp.js";
import { t as d } from "./chunks/announcer-ChnNRclB.js";
import { c, o as p, r as m, t as h } from "./chunks/options-DF6EcBAG.js";
import { t as g } from "./chunks/define-WfZfIn-y.js";
import { a, i as v, n as y, o as b, r as x, s, t as C } from "./chunks/dictation-Rd1KrgM2.js";
import { n as w, r as T, t as E } from "./chunks/events-CslF_ewR.js";
import { t as D } from "./chunks/form-control-8bjDarmA.js";
import { t as O } from "./chunks/slots-BVo3O-Mr.js";
import { t as k } from "./chunks/state-CaskPMOf.js";
import { S, c as j, i as M, t as N } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import { n as P } from "./chunks/scroll-CM_RS1CY.js";
import { r as F } from "./chunks/submit-BjBGB8OW.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/send-lBczdZGC.js";
import "./chunks/stop-CkBF7AT2.js";
// dist/i18n/parts/load/components/bk-composer.js
l("en", "components/bk-composer", {
	cancel: "Cancel",
	comboboxResults: {
		one: "{count} result",
		other: "{count} results"
	},
	composerCompletions: "Suggestions",
	composerLabel: "Message",
	composerSend: "Send",
	composerStop: "Stop",
	composerTokenAdded: "{label} added",
	composerTokenRemoved: "{label} removed",
	content: "Content",
	copy: "Copy",
	dictate: "Dictate"
}), o("components/bk-composer", { de: () => import("./chunks/bk-composer-ugNsx46-.js") });
// dist/components/bk-composer.js
var I = 0, L = class o extends D {
	static properties = {
		...D.properties,
		value: {},
		placeholder: {},
		enterKeyHint: { attribute: "enterkeyhint" },
		label: {},
		busy: {
			type: Boolean,
			reflect: !0
		},
		sending: {
			type: Boolean,
			reflect: !0
		},
		attached: {
			type: Boolean,
			reflect: !0
		},
		optional: {
			type: Boolean,
			reflect: !0
		},
		sendOn: {
			attribute: "send-on",
			reflect: !0,
			useDefault: !0
		},
		hideSend: {
			type: Boolean,
			attribute: "hide-send",
			reflect: !0
		},
		rows: { type: Number },
		maxRows: {
			type: Number,
			attribute: "max-rows"
		},
		maxlength: { type: Number },
		sendLabel: { attribute: "send-label" },
		stopLabel: { attribute: "stop-label" },
		dictation: { reflect: !0 },
		levels: { attribute: !1 },
		dictateLabel: { attribute: "dictate-label" },
		dictateStopLabel: { attribute: "dictate-stop-label" },
		autofocus: { type: Boolean },
		cancelable: {
			type: Boolean,
			reflect: !0
		},
		cancelLabel: { attribute: "cancel-label" },
		triggers: {},
		inline: {
			type: Boolean,
			reflect: !0
		},
		completions: { attribute: !1 },
		history: {
			type: Boolean,
			reflect: !0
		},
		historyKey: { attribute: "history-key" },
		suggestions: { state: !0 },
		tokenList: { state: !0 },
		active: { state: !0 },
		dropping: { state: !0 }
	};
	tokenText = "";
	sent = [];
	stored = new k(this, () => this.historyKey && `composer-history:${this.historyKey}`);
	recall = -1;
	draft = "";
	token = null;
	ask = 0;
	announced = 0;
	stopAnchor;
	reveal = !1;
	key = `bk-composer-${++I}`;
	i18n = new f(this);
	slots = new O(this);
	defaultValue = "";
	constructor() {
		super(), this.value = "", this.busy = !1, this.enterKeyHint = "", this.sending = !1, this.inline = !1, this.attached = !1, this.optional = !1, this.sendOn = "enter", this.hideSend = !1, this.rows = 1, this.maxRows = 12, this.triggers = "", this.suggestions = [], this.tokenList = [], this.active = -1, this.dropping = !1, this.history = !1, this.autofocus = !1, this.cancelable = !1, this.levels = [];
	}
	get tokens() {
		return this.tokenList.map((e) => ({ ...e }));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.hasUpdated && this.autofocus && this.updateComplete.then(() => this.focus());
	}
	static styles = [
		N,
		j,
		M,
		S,
		m,
		b,
		n`
    :host { display: block; min-width: 0; }
    .box {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: stretch; gap: var(--bk-composer-gap, var(--bk-space-1));
      min-height: 0; padding: var(--bk-composer-padding, var(--bk-space-2));
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      border-radius: var(--bk-composer-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
      cursor: text;
    }
    .box:focus-within {
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus)), var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    /* Focus shows once: the box shows it while the field has focus; a focused button in the toolbar rings itself. */
    .box:focus-within:not(:has(textarea:focus)) {
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    textarea {
      display: block; width: 100%; min-width: 0; margin: 0; border: 0; outline: 0; background: none; resize: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      color: inherit; font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      field-sizing: content; overflow-y: auto;
      min-height: calc(var(--_bk-composer-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
      max-height: calc(var(--_bk-composer-max-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
    }
    textarea:disabled { cursor: not-allowed; }
    .box.has-error, .box.has-error:focus-within:not(:has(textarea:focus)) { border-color: var(--bk-danger-solid); }
    .error { margin-block-start: var(--bk-composer-gap, var(--bk-space-1)); }
    /* Tokens: the text shows in a mirror under the field, with the tokens tinted; the field keeps the caret and the
       selection on top. Both have the same box, font and gutter, so the lines break at the same places. */
    .field { position: relative; display: grid; min-width: 0; }
    textarea, .mirror { scrollbar-gutter: stable; }
    .mirror {
      position: absolute; inset: 0; margin: 0; overflow: hidden; pointer-events: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      white-space: pre-wrap; overflow-wrap: break-word; color: inherit;
    }
    .mirror[hidden] { display: none; }
    textarea.tokens { color: transparent; caret-color: var(--bk-field-fg, var(--bk-text)); }
    textarea.tokens::selection { color: transparent; background: color-mix(in oklch, var(--bk-accent-solid) 30%, transparent); }
    .token {
      border-radius: var(--bk-radius-xs); box-decoration-break: clone; -webkit-box-decoration-break: clone;
      background: var(--bk-composer-token-bg, var(--bk-prose-mention-bg, var(--bk-accent-soft)));
      color: var(--bk-composer-token-fg, var(--bk-prose-mention-fg, var(--bk-accent-text)));
    }
    @media (forced-colors: active) { textarea.tokens { color: CanvasText; } .mirror { display: none; } .token { background: Mark; } }
    /* The strip above the field: a tray under the field. It fills the box to its edges, so it takes back the padding
       of the box and follows the corners of the box inside the border. The field lies on it like a card: the cap at
       the end of the strip has the surface of the box, its border in each state (inherit) and its top corners. */
    .above {
      --_bk-composer-pad: var(--bk-composer-padding, var(--bk-space-2));
      --_bk-composer-line: var(--bk-field-border-width, var(--bk-border-width));
      --_bk-composer-r: var(--bk-composer-radius, var(--bk-radius-lg));
      position: relative;
      /* The cap is the top padding of the field: no gap comes on top of it. */
      margin: calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--bk-composer-gap, var(--bk-space-1)));
      /* Text at the start stands above the text of the field; a control at the end stands above the send button. */
      padding-block: var(--bk-composer-above-padding-block, var(--bk-space-1-5)) calc(var(--bk-composer-above-padding-block, var(--bk-space-1-5)) + var(--_bk-composer-r));
      padding-inline: var(--bk-composer-above-padding-inline, calc(var(--_bk-composer-pad) + var(--bk-composer-input-padding-inline, var(--bk-space-2))))
        var(--bk-composer-above-padding-inline, var(--_bk-composer-pad));
      background: var(--bk-composer-above-bg, var(--bk-layer-sunken-bg)); color: var(--bk-composer-above-fg, var(--bk-text-muted));
      border: 0 solid; border-color: inherit;
      border-start-start-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line)); border-start-end-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line));
      font-size: var(--bk-type-small); cursor: default; min-width: 0;
    }
    .above::after {
      content: ""; position: absolute; inset-block-end: 0; inset-inline: calc(-1 * var(--_bk-composer-line));
      box-sizing: border-box; block-size: var(--_bk-composer-r);
      border: var(--_bk-composer-line) solid; border-color: inherit; border-block-end-width: 0;
      border-start-start-radius: var(--_bk-composer-r); border-start-end-radius: var(--_bk-composer-r);
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      pointer-events: none;
    }
    .box.dropping .above::after { background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    :host([disabled]) .above::after { background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
    .header { display: flex; flex-wrap: wrap; gap: var(--bk-composer-header-gap, var(--bk-space-cluster)); cursor: default; }
    /* A size container, so the controls in it give way by its width; still too wide, the end group wraps to a row of its own. */
    .toolbar { container-type: inline-size; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; cursor: default; }
    .toolbar[hidden] { display: none; }
    .start, .end { display: flex; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; }
    .start { flex: 1 1 auto; }
    .end { flex: 1 0 auto; flex-wrap: wrap; justify-content: flex-end; max-width: 100%; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { color: inherit; }
    /* A dictation: the text is not final, and the waveform takes the free space of the toolbar. */
    .recording .field { font-style: italic; color: var(--bk-composer-dictation-fg, var(--bk-text-muted)); }
    .recording .start, .recording .end { flex: none; max-width: 100%; }
    .recording .end { margin-inline-start: auto; }
    .recording .end slot { display: none; }
    .waveform {
      --_bk-dictation-waveform-gap: var(--bk-composer-waveform-gap, var(--bk-space-1));
      --_bk-dictation-waveform-fg: var(--bk-composer-waveform-fg, var(--bk-text-muted));
      /* With less room than this, the buttons wrap to a row of their own. */
      flex: 1 1 var(--bk-space-16); height: var(--bk-control-sm); padding-inline: var(--bk-space-1);
    }
    /* Files dragged over the box: it is the drop target. */
    .box.dropping { border-color: var(--bk-composer-drop-border, var(--bk-accent-solid)); background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    .completions {
      --_bk-popup-max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      --_bk-popup-max-width: var(--bk-composer-completions-max-width, var(--bk-popup-width-lg));
      --_bk-popup-offset: var(--bk-space-1);
      min-width: max(var(--bk-popup-min-width), min(var(--_bk-composer-box-width, 0px), var(--bk-composer-completions-max-width, var(--bk-popup-width-lg))));
    }
    /* In the box: rows under the field, no surface of their own; a line parts them from the text. */
    .completions.inline {
      min-width: 0; max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      overflow: auto; overscroll-behavior: contain; cursor: default;
      padding-block-start: var(--bk-composer-gap, var(--bk-space-1));
      border-block-start: var(--bk-border-width) solid var(--bk-composer-completions-border, var(--bk-line));
    }
    .completions [role="option"].active { background: var(--bk-listbox-option-active-bg, var(--bk-hover)); }
    .completions .check { display: none; }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("textarea") ?? null;
	}
	formValue() {
		return this.value;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	get selectionStart() {
		return this.control?.selectionStart ?? null;
	}
	get selectionEnd() {
		return this.control?.selectionEnd ?? null;
	}
	setSelectionRange(e, t, n) {
		this.control?.setSelectionRange(e, t, n);
	}
	select() {
		this.control?.select();
	}
	setRangeText(e, t, n, r = "preserve") {
		let i = this.value, _ = this.control, o;
		if (_) t === void 0 || n === void 0 ? _.setRangeText(e) : _.setRangeText(e, t, n, r), o = _.value;
		else {
			let r = Math.min(t ?? i.length, i.length);
			o = i.slice(0, r) + e + i.slice(Math.max(r, Math.min(n ?? r, i.length)));
		}
		this.moveTokens(i, o), this.value = o, this.recall = -1, this.growFallback();
	}
	send() {
		let e = this.value.trim();
		if (!e && !this.attached && !this.optional && !this.recording || this.isDisabled || this.sending || this.dictation === "finishing") return !1;
		let t = this.value.length - this.value.trimStart().length, n = this.tokenList.map((e) => ({
			...e,
			start: e.start - t,
			end: e.end - t
		})).filter((t) => t.start >= 0 && t.end <= e.length);
		return w(this, "send", {
			value: e,
			tokens: n
		}, !0) ? (this.history && e && this.remember(e), this.recall = -1, this.value = "", this.growFallback(), !0) : !1;
	}
	onInput(e) {
		let t = e.target;
		this.moveTokens(this.value, t.value), this.value = t.value, this.recall = -1, this.growFallback(), this.findToken(t);
	}
	moveTokens(e, t) {
		if (!this.tokenList.length || e === t) return;
		let n = 0;
		for (; n < e.length && n < t.length && e[n] === t[n];) n++;
		let r = 0;
		for (; r < e.length - n && r < t.length - n && e[e.length - 1 - r] === t[t.length - 1 - r];) r++;
		let i = e.length - r, _ = t.length - e.length, o = [];
		for (let e of this.tokenList) e.end <= n ? o.push(e) : e.start >= i ? o.push({
			...e,
			start: e.start + _,
			end: e.end + _
		}) : d(this.i18n.t("composerTokenRemoved", { label: e.label }));
		this.tokenList = o, this.tokenText = t;
	}
	tokenAt(e, t) {
		return this.tokenList.find((n) => t === "before" ? n.end === e : t === "after" ? n.start === e : n.start < e && e < n.end);
	}
	removeToken(e, t) {
		e.setSelectionRange(t.start, t.end), document.execCommand?.("delete") || (e.setRangeText("", t.start, t.end, "end"), e.dispatchEvent(new InputEvent("input", {
			bubbles: !0,
			composed: !0,
			inputType: "deleteContentBackward"
		})));
	}
	snapCaret() {
		let e = this.control;
		if (!e || !this.tokenList.length || e.selectionStart !== e.selectionEnd) return;
		let t = this.tokenAt(e.selectionStart, "inside");
		if (!t) return;
		let n = e.selectionStart - t.start < t.end - e.selectionStart ? t.start : t.end;
		e.setSelectionRange(n, n);
	}
	get past() {
		return (this.historyKey ? this.stored.value : this.sent) ?? [];
	}
	remember(e) {
		let t = this.past.filter((t) => t !== e);
		t.push(e);
		let n = t.slice(-50);
		this.historyKey ? this.stored.set(n) : this.sent = n;
	}
	showRecall(e, t) {
		let n = this.recall;
		this.value = t, this.tokenList = [], e.value = t, e.setSelectionRange(t.length, t.length), e.dispatchEvent(new Event("input", {
			bubbles: !0,
			composed: !0
		})), this.recall = n;
	}
	walkHistory(e, t) {
		let n = this.past;
		if (!this.history || !n.length || this.dictating || e.selectionStart !== e.selectionEnd) return !1;
		let r = e.selectionStart, i = e.value;
		if (t === -1) return r > 0 && i.lastIndexOf("\n", r - 1) !== -1 ? !1 : (this.recall < 0 && (this.draft = i, this.recall = n.length), this.recall === 0 || (this.recall--, this.showRecall(e, n[this.recall])), !0);
		if (this.recall < 0 || i.indexOf("\n", r) !== -1) return !1;
		let _ = this.recall + 1;
		return this.showRecall(e, _ >= n.length ? this.draft : n[_]), this.recall = _ >= n.length ? -1 : _, !0;
	}
	findToken(e) {
		if (!this.triggers || !this.completions || e.selectionStart !== e.selectionEnd) return this.closeSuggestions();
		let t = e.selectionStart ?? e.value.length, n = e.value.slice(0, t), r = Math.max(n.lastIndexOf(" "), n.lastIndexOf("\n"), n.lastIndexOf("	")) + 1, i = n.slice(r);
		if (!i || !this.triggers.includes(i[0])) return this.closeSuggestions();
		let _ = {
			trigger: i[0],
			query: i.slice(1),
			start: r
		};
		this.token = _;
		let o = ++this.ask;
		Promise.resolve(this.completions(_)).then((e) => {
			o === this.ask && (this.suggestions = e ?? [], this.active = h(this.suggestions, 1));
		}, () => {
			o === this.ask && this.closeSuggestions();
		});
	}
	closeSuggestions() {
		this.ask++, this.token = null, this.suggestions = [], this.active = -1;
	}
	get suggesting() {
		return this.suggestions.length > 0;
	}
	choose(e) {
		let t = this.suggestions[e], n = this.token, r = this.control;
		if (!t || t.disabled || !n || !r || (this.closeSuggestions(), !w(this, "complete", {
			...n,
			option: t
		}, !0))) return;
		let i = n.start + 1 + n.query.length, _ = `${t.value} `, o = this.value.slice(0, n.start) + _ + this.value.slice(i), l = this.maxlength !== void 0 && this.maxlength >= 0 ? this.maxlength : 1e400, f = this.value;
		if (this.value = o.slice(0, l), this.moveTokens(f, this.value), t.token && n.start + t.value.length <= this.value.length) {
			let e = {
				trigger: n.trigger,
				value: t.value,
				label: t.label,
				start: n.start,
				end: n.start + t.value.length
			};
			this.tokenList = [...this.tokenList, e].sort((e, t) => e.start - t.start), this.tokenText = this.value, d(this.i18n.t("composerTokenAdded", { label: t.label }));
		}
		r.value = this.value;
		let A = Math.min(n.start + _.length, this.value.length);
		r.setSelectionRange(A, A), r.focus(), r.dispatchEvent(new Event("input", {
			bubbles: !0,
			composed: !0
		}));
	}
	onPaste(e) {
		let t = [...e.clipboardData?.files ?? []];
		t.length && (e.clipboardData?.getData("text/plain") || e.preventDefault(), w(this, "attach", { files: t }));
	}
	hasFiles(e) {
		return [...e.dataTransfer?.types ?? []].includes("Files");
	}
	onDragOver(e) {
		this.hasFiles(e) && !this.isDisabled && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "copy"), this.dropping = !0);
	}
	onDragLeave(e) {
		e.currentTarget.contains(e.relatedTarget) || (this.dropping = !1);
	}
	onDrop(e) {
		this.dropping = !1;
		let t = [...e.dataTransfer?.files ?? []];
		t.length && !this.isDisabled && (e.preventDefault(), w(this, "attach", { files: t }));
	}
	onChange() {
		E(this, "change");
	}
	onKeydown(e) {
		if (this.suggesting && !e.isComposing) {
			let t = (t) => {
				e.preventDefault();
				let n = c(this.suggestions, this.active, t);
				this.active = n === this.active ? h(this.suggestions, t === 1 ? 1 : -1) : n, this.reveal = !0;
			};
			if (e.key === "ArrowDown") return t(1);
			if (e.key === "ArrowUp") return t(-1);
			if ((e.key === "Enter" || e.key === "Tab") && this.active >= 0 && !e.shiftKey) {
				let t = this.token;
				if (e.key === "Enter" && !this.hideSend && t && t.trigger + t.query === this.suggestions[this.active]?.value) this.closeSuggestions();
				else {
					e.preventDefault(), this.choose(this.active);
					return;
				}
			}
			if (e.key === "Escape") {
				e.preventDefault(), e.stopPropagation(), this.closeSuggestions();
				return;
			}
		}
		let t = e.target, n = !e.isComposing && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey;
		if (n && this.tokenList.length && t.selectionStart === t.selectionEnd) {
			let n = t.selectionStart, r = getComputedStyle(t).direction === "rtl", i = r ? "ArrowRight" : "ArrowLeft", _ = r ? "ArrowLeft" : "ArrowRight", o = e.key === "Backspace" ? this.tokenAt(n, "before") ?? this.tokenAt(n, "inside") : e.key === "Delete" ? this.tokenAt(n, "after") ?? this.tokenAt(n, "inside") : void 0;
			if (o) {
				e.preventDefault(), this.removeToken(t, o);
				return;
			}
			let l = !e.shiftKey && (e.key === i ? this.tokenAt(n, "before") : e.key === _ ? this.tokenAt(n, "after") : void 0);
			if (l) {
				e.preventDefault();
				let n = e.key === i ? l.start : l.end;
				t.setSelectionRange(n, n);
				return;
			}
		}
		if (n && !e.shiftKey && this.history && (e.key === "ArrowUp" || e.key === "ArrowDown") && this.walkHistory(t, e.key === "ArrowUp" ? -1 : 1)) {
			e.preventDefault();
			return;
		}
		if (e.key === "Escape" && this.recall >= 0 && !e.isComposing) {
			e.preventDefault(), e.stopPropagation(), this.showRecall(t, this.draft), this.recall = -1;
			return;
		}
		if (e.key === "Escape" && this.cancelable && !e.isComposing && !e.defaultPrevented) {
			e.preventDefault(), this.onCancel();
			return;
		}
		if (e.key !== "Enter" || e.isComposing || e.defaultPrevented) return;
		let r = e.ctrlKey || e.metaKey;
		if (this.hideSend) {
			if (!r || !this.internals.form) return;
			e.preventDefault(), this.dictation !== "finishing" && F(this.internals.form);
		} else (this.sendOn === "mod-enter" ? r : !e.shiftKey && !r && !e.altKey) && (e.preventDefault(), this.send());
	}
	onSendClick() {
		this.send() && this.focus();
	}
	get dictating() {
		return this.recording || this.dictation === "starting";
	}
	get recording() {
		return x(this.dictation);
	}
	onDictate() {
		w(this, "dictate", { active: !this.recording }), this.focus();
	}
	onStop() {
		E(this, "stop");
	}
	onCancel() {
		T(this, "cancel");
	}
	onBoxPointerDown(e) {
		e.target === e.currentTarget && (e.preventDefault(), this.control?.focus());
	}
	growFallback() {
		o.fieldSizing || this.updateComplete.then(() => {
			let e = this.control;
			e && (e.style.height = "auto", e.style.height = `${e.scrollHeight}px`);
		});
	}
	static fieldSizing = typeof CSS < "u" && CSS.supports("field-sizing", "content");
	firstUpdated(e) {
		super.firstUpdated(e), this.growFallback();
	}
	announceCount() {
		let e = this.suggestions.length;
		e && e !== this.announced && d(this.i18n.t("comboboxResults", { count: e })), this.announced = e;
	}
	updated(e) {
		super.updated(e), e.has("autofocus") && this.autofocus && this.focus(), e.has("dictation") && this.dictation === "recording" && (C(this.i18n), a(this.control));
		let t = this.renderRoot.querySelector(".completions"), n = this.renderRoot.querySelector(".box");
		t && n && (!e.has("suggestions") && !e.has("inline") ? (this.reveal && P(t.querySelector(".active"), this), this.reveal = !1) : (this.reveal = !1, this.announceCount(), this.inline ? (this.stopAnchor?.(), this.stopAnchor = void 0) : this.suggesting && !t.matches(":popover-open") ? (t.showPopover(), t.style.setProperty("--_bk-composer-box-width", `${n.offsetWidth}px`), this.stopAnchor = u(t, n, {
			placement: "top-start",
			offset: A(t)
		})) : !this.suggesting && t.matches(":popover-open") && (t.hidePopover(), this.stopAnchor?.(), this.stopAnchor = void 0), this.suggesting && P(t.querySelector(".active"), this)));
	}
	renderMirror() {
		if (!this.tokenList.length) return t;
		let n = [], r = 0;
		for (let t of this.tokenList) n.push(this.value.slice(r, t.start), e`<span class="token" part="token">${this.value.slice(t.start, t.end)}</span>`), r = t.end;
		return n.push(`${this.value.slice(r)}​`), n;
	}
	onScroll(e) {
		let t = this.renderRoot.querySelector(".mirror");
		t && (t.scrollTop = e.target.scrollTop);
	}
	willUpdate(e) {
		super.willUpdate?.(e), e.has("value") && this.value !== this.tokenText && this.tokenList.length && (this.tokenList = this.tokenList.filter((e) => this.value.slice(e.start, e.end) === e.value), this.tokenText = this.value);
		let t = e.has("dictation") ? e.get("dictation") : this.dictation, n = x(t);
		e.has("value") && (n || this.recording) && this.keepPlace(this.recording && !n), e.has("dictation") && this.dictating && (this.recall = -1), this.recording && !n && this.keepFocus();
	}
	keepPlace(e) {
		let t = this.control;
		t && t.value !== this.value && (this.growFallback(), v(t, this.value, this.updateComplete, e));
	}
	keepFocus() {
		([...this.querySelectorAll(":scope > [slot=\"end\"]")].some((e) => e.matches(":focus-within")) || this.shadowRoot?.activeElement?.classList.contains("stop")) && this.focus();
	}
	render() {
		let n = this.recording, o = this.dictation === "finishing", l = !this.value.trim() && !this.attached && !this.optional && !n, f = this.isDisabled, A = {
			"--_bk-composer-rows": String(this.rows || 1),
			"--_bk-composer-max-rows": String(this.maxRows || 12)
		}, u = this.forwardedName || this.label || this.i18n.t("composerLabel"), d = `${this.key}-completions`, c = this.invalid ? this.validationText : "", m = `${this.key}-error`, h = c ? e`<div class="error" part="error" id=${m}>${c}</div>` : t, g = !this.hideSend || n || this.busy || this.cancelable || !!this.dictation || this.slots.has("start") || this.slots.has("end"), a = this.suggesting && this.active >= 0 ? `${this.key}-opt-${this.active}` : void 0, v = () => p(this.suggestions, {
			prefix: this.key,
			active: this.active,
			selected: () => !1,
			check: !1,
			pick: (e) => this.choose(e),
			hover: (e) => {
				this.suggestions[e]?.disabled || (this.active = e);
			}
		}), b = (e) => e.preventDefault();
		return e`<div class="box ${this.dropping ? "dropping" : ""} ${n ? "recording" : ""} ${c ? "has-error" : ""}" part="box" @pointerdown=${this.onBoxPointerDown}
        @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      <div class="above" part="above" ?hidden=${!this.slots.has("above")}><slot name="above"></slot></div>
      <div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      <div class="field">
      <div class="mirror" aria-hidden="true" ?hidden=${!this.tokenList.length}>${this.renderMirror()}</div>
      <textarea part="input" id="control" class=${this.tokenList.length ? "tokens" : ""} .value=${i(this.value)} name=${r(this.name || void 0)}
        rows=${this.rows || 1} style=${_(A)} placeholder=${r(this.placeholder)} ?disabled=${f} ?required=${this.required}
        maxlength=${r(this.maxlength)}
        aria-label=${u} enterkeyhint=${this.enterKeyHint || (this.hideSend ? "enter" : "send")}
        aria-invalid=${c ? "true" : t} aria-describedby=${c ? m : t}
        aria-autocomplete=${this.triggers ? "list" : t} aria-controls=${this.triggers ? d : t}
        aria-haspopup=${this.triggers && !this.inline ? "listbox" : t}
        aria-activedescendant=${r(a)}
        @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} @paste=${this.onPaste}
        @click=${this.snapCaret} @keyup=${this.snapCaret} @scroll=${this.onScroll}
        @blur=${() => this.closeSuggestions()}></textarea>
      </div>
      ${this.triggers && this.inline ? e`<div class="completions inline" part="completions" id=${d} role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} ?hidden=${!this.suggesting} @pointerdown=${b}>${v()}</div>` : t}
      <div class="toolbar" part="toolbar" ?hidden=${!g} @pointerdown=${this.onBoxPointerDown}>
        <div class="start" @pointerdown=${this.onBoxPointerDown}><slot name="start"></slot></div>
        ${n ? s(this.levels) : t}
        <div class="end" @pointerdown=${this.onBoxPointerDown}>
          <slot name="end"></slot>
          ${this.dictation ? e`<bk-button part="dictate-button" class="dictate" icon=${n ? "stop" : "mic"} variant=${n ? "soft" : "ghost"} size="sm"
            label=${y(this.i18n, this.dictation, this.dictateLabel, this.dictateStopLabel)}
            ?disabled=${f || o} ?loading=${this.dictation === "starting" || this.hideSend && o} @click=${this.onDictate}></bk-button>` : t}
          ${this.busy && !n ? e`<bk-button part="stop-button" class="stop" icon="stop" variant="outline" size="sm"
            label=${this.stopLabel || this.i18n.t("composerStop")} ?disabled=${f} @click=${this.onStop}></bk-button>` : ""}
          ${this.cancelable ? e`<bk-button part="cancel-button" class="cancel" variant="ghost" size="sm"
            ?disabled=${f} @click=${this.onCancel}>${this.cancelLabel || this.i18n.t("cancel")}</bk-button>` : t}
          ${this.hideSend ? t : e`<bk-button part="send-button" class="send" icon="send" variant="solid" tone="accent" size="sm"
            label=${this.sendLabel || this.i18n.t("composerSend")} ?disabled=${f || l && !this.sending} ?loading=${this.sending || o} @click=${this.onSendClick}></bk-button>`}
        </div>
      </div>
    </div>
    ${h}
    ${this.triggers && !this.inline ? e`<div class="completions" part="completions" id=${d} popover="manual" role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} @pointerdown=${b}>${v()}</div>` : t}`;
	}
};
g("bk-composer", L);
export { L as BkComposer };
