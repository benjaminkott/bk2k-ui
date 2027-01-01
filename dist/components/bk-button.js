import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LoadingController } from "../internal/loading.js";
import { SlotController, ChildrenController } from "../internal/slots.js";
import { LocalizeController } from "../i18n.js";
import { base, controlIcon, countBadge } from "../internal/styles.js";
import { controlsList } from "../internal/anchor.js";
import { emit, emitLifecycle } from "../internal/events.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import { lightDom } from "../internal/server.js";
import { SUBMIT_BUTTON, listenForImplicitSubmission } from "../internal/submit.js";
import "#bk/i18n/parts/en/components/bk-button.js";
import "#bk/i18n/parts/de/components/bk-button.js";
import "../icons/set/label.js";
const stopClick = (e) => e.stopPropagation();
const VISUAL = /* @__PURE__ */ new Set(["bk-icon", "svg", "img", "bk-avatar"]);
const pressedConverter = {
  fromAttribute: (value) => value !== null && value !== "false",
  toAttribute: (value) => value ? "" : null
};
class BkButton extends BkElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    variant: { reflect: true, useDefault: true },
    tone: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    type: { reflect: true, useDefault: true },
    accept: {},
    multiple: { type: Boolean, reflect: true },
    href: {},
    target: {},
    rel: {},
    download: {},
    name: {},
    value: {},
    command: {},
    commandfor: {},
    icon: {},
    iconEnd: { attribute: "icon-end" },
    label: {},
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: "disabled-reason", reflect: true },
    loading: { type: Boolean, reflect: true },
    hideTooltip: { attribute: "hide-tooltip", type: Boolean, reflect: true },
    block: { type: Boolean, reflect: true },
    align: { reflect: true },
    pressed: { reflect: true, converter: pressedConverter },
    floating: { type: Boolean, reflect: true },
    collapse: { reflect: true },
    flush: { reflect: true },
    current: { attribute: "aria-current" },
    hostExpanded: { attribute: "aria-expanded" },
    hostControls: { attribute: "aria-controls" },
    count: { type: Number },
    dot: { type: Boolean, reflect: true }
  };
  /** `type="file"`: the files of the last choice. */
  files = [];
  internals;
  slots = new SlotController(this);
  /** The spinner shows after `--bk-loading-delay` and stays for `--bk-loading-min`; `loading` itself (busy, no click) is immediate. */
  loader = new LoadingController(this);
  i18n = new LocalizeController(this);
  /** The default slot contains only icons or an avatar, no text. */
  visualOnly = false;
  /** The default slot contains only a `<bk-avatar-group>`: a button of faces. */
  faces = false;
  links = new LinkController(this);
  constructor() {
    super();
    this.internals = this.attachInternals();
    this.variant = "outline";
    this.tone = "neutral";
    this.size = "md";
    this.type = "button";
    this.multiple = false;
    this.disabled = false;
    this.loading = false;
    this.hideTooltip = false;
    this.block = false;
    this.floating = false;
    this.dot = false;
    this.command = void 0;
    this.commandfor = void 0;
    this.addEventListener("click", (e) => {
      if (this.inactive) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (this.href)
        return;
      if (this.type === "file") {
        this.showPicker();
        return;
      }
      const form = this.internals.form;
      if (!form)
        return;
      if (this.type === "submit") {
        if (this.name || this.value) {
          const proxy = Object.assign(document.createElement("button"), { type: "submit", name: this.name, value: this.value ?? "", hidden: true });
          form.append(proxy);
          form.requestSubmit(proxy);
          proxy.remove();
        } else {
          form.requestSubmit();
        }
      } else if (this.type === "reset") {
        form.reset();
      }
    });
  }
  get form() {
    return this.internals.form;
  }
  /** `type="file"`: opens the file dialog, like `showPicker()` of a file input. Needs a user action. */
  showPicker() {
    if (this.type !== "file" || this.inactive)
      return;
    this.renderRoot.querySelector("input[type=file]")?.click();
  }
  onPicked = (e) => {
    e.stopPropagation();
    const input = e.target;
    this.files = Array.from(input.files ?? []);
    input.value = "";
    emit(this, "change");
  };
  onPickCancel = (e) => {
    e.stopPropagation();
    emitLifecycle(this, "cancel");
  };
  /** A disabled ancestor `<fieldset>` disables the button, as a native button. A link button stays a link. */
  fieldsetDisabled = false;
  /** The button is disabled: `disabled`, or a disabled ancestor `<fieldset>` (not a link button). */
  get isDisabled() {
    return this.disabled || this.fieldsetDisabled && !this.href;
  }
  /** Whether the button takes no action: `disabled` (also from a `<fieldset>`), `disabled-reason` or `loading`. */
  get inactive() {
    return this.isDisabled || this.loading || !!this.disabledReason;
  }
  /** Reflects `disabled` before the render, so `formDisabledCallback` runs before it (see `FormControl`). */
  shouldUpdate(changed) {
    if (changed.has("disabled"))
      this.toggleAttribute("disabled", !!this.disabled);
    return super.shouldUpdate(changed);
  }
  formDisabledCallback(disabled) {
    this.fieldsetDisabled = disabled;
    this.requestUpdate();
  }
  /** For the default button of the form (internal/submit.ts): null when not a submit button, else whether it is off. */
  [SUBMIT_BUTTON]() {
    return this.type === "submit" && !this.href ? this.inactive : null;
  }
  /** Trigger ARIA set by popovers, menus and tooltips; rendered onto the inner control. */
  forwarded = { haspopup: null, expanded: null, controls: null, description: null, hideTitle: false };
  /** The elements of the ids in `aria-controls` on the host, in the root of the button (the inner control cannot refer to them by id). */
  hostControlled() {
    if (!this.hostControls || !this.isConnected)
      return null;
    const root = this.getRootNode();
    const found = this.hostControls.split(/\s+/).map((id) => root.getElementById?.(id)).filter((el) => !!el);
    return found.length ? found : null;
  }
  /** Used by `<bk-popover>`, `<bk-menu>` and `<bk-tooltip>` (see setTriggerAria). */
  forwardAria(aria) {
    const f = this.forwarded, before = { ...f };
    this.forwarded = {
      haspopup: aria.haspopup === void 0 ? f.haspopup : aria.haspopup,
      expanded: aria.expanded === void 0 ? f.expanded : aria.expanded,
      controls: aria.controls === void 0 ? f.controls : aria.controls,
      description: aria.description === void 0 ? f.description : aria.description,
      hideTitle: aria.hideTitle ?? f.hideTitle
    };
    const now = this.forwarded, was = before;
    if (Object.keys(now).some((key) => now[key] !== was[key]))
      this.requestUpdate();
  }
  // Every visual value reads a public --bk-button-* token that falls back to a global token.
  // The private --_* variables only pick the token set for the current variant/size.
  static styles = [base, controlIcon, countBadge, css`
    :host {
      --_bk-button-fill: initial; --_bk-button-fill-hover: initial; --_bk-button-lift-hover: initial; --_bk-button-shadow-hover: initial;
      display: inline-flex; vertical-align: middle;
      --_bk-button-h: var(--bk-button-height-md, var(--bk-control-md));
      --_bk-button-px: var(--bk-button-padding-md, var(--bk-space-4));
      --_bk-button-fs: var(--bk-button-font-size-md, var(--bk-text-md));
      --_bk-button-gap: var(--bk-button-gap, var(--bk-space-1-5));
      /* tone set (neutral) */
      --_bk-button-solid: var(--bk-button-neutral-solid, var(--bk-neutral-solid));
      --_bk-button-on: var(--bk-button-neutral-on, var(--bk-on-neutral));
      --_bk-button-solid-hover: var(--bk-button-neutral-hover, var(--bk-neutral-hover));
      --_bk-button-soft: var(--bk-button-neutral-soft, var(--bk-neutral-soft));
      --_bk-button-text: var(--bk-button-neutral-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-neutral-border, var(--bk-line-strong));
      --_bk-button-tint: var(--bk-button-neutral-tint, var(--bk-hover));
      /* variant (outline) */
      --_bk-button-bg: var(--bk-button-outline-bg, var(--bk-surface));
      --_bk-button-fg: var(--_bk-button-text);
      --_bk-button-bd: var(--_bk-button-frame);
      --_bk-button-hover: var(--bk-button-hover, var(--bk-hover));
      --_bk-button-shadow: var(--bk-button-outline-shadow, var(--bk-shadow-control));
      --_bk-button-lift-hover: var(--bk-button-outline-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-outline-shadow-hover);
    }
    :host([size="sm"]) {
      --_bk-button-h: var(--bk-button-height-sm, var(--bk-control-sm));
      --_bk-button-px: var(--bk-button-padding-sm, var(--bk-space-3));
      --_bk-button-fs: var(--bk-button-font-size-sm, var(--bk-text-sm));
      --_bk-button-gap: var(--bk-button-gap-sm, var(--bk-space-1));
    }
    :host([size="lg"]) {
      --_bk-button-h: var(--bk-button-height-lg, var(--bk-control-lg));
      --_bk-button-px: var(--bk-button-padding-lg, var(--bk-space-5));
      --_bk-button-fs: var(--bk-button-font-size-lg, var(--bk-text-lg));
      --_bk-button-gap: var(--bk-button-gap-lg, var(--bk-space-2));
    }
    :host([block]) { display: flex; }
    :host([block][align="start"]) { --_bk-button-justify: start; --_bk-button-wrap: wrap; }
    /* A block button is a row; with --bk-button-text-wrap: wrap a long label wraps, and the button grows with it. */
    :host([block]) .control {
      height: auto; min-height: var(--_bk-button-h); text-wrap-mode: var(--bk-button-text-wrap, var(--_bk-button-wrap, wrap)); text-align: var(--bk-button-justify, var(--_bk-button-justify, center)); line-height: var(--bk-line-height-tight);
      justify-content: var(--bk-button-justify, var(--_bk-button-justify, center));
      padding-block: var(--bk-button-padding-block, var(--bk-space-1-5));
    }

    :host([tone="accent"]) {
      --_bk-button-solid: var(--bk-button-accent-solid, var(--bk-accent-solid));
      --_bk-button-on: var(--bk-button-accent-on, var(--bk-on-accent));
      --_bk-button-solid-hover: var(--bk-button-accent-hover, var(--bk-accent-hover));
      --_bk-button-soft: var(--bk-button-accent-soft, var(--bk-accent-soft));
      --_bk-button-text: var(--bk-button-accent-text, var(--bk-accent-text));
      --_bk-button-frame: var(--bk-button-accent-border, var(--bk-accent-solid));
      --_bk-button-tint: var(--bk-button-accent-tint, var(--bk-accent-soft));
      --_bk-button-fill: var(--bk-button-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid), color-mix(in oklch, var(--_bk-button-solid), var(--bk-button-accent-2-solid, var(--bk-accent-2-solid)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
      --_bk-button-fill-hover: var(--bk-button-accent-fill-hover, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid-hover), color-mix(in oklch, var(--_bk-button-solid-hover), var(--bk-button-accent-2-hover, var(--bk-accent-2-hover)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
    }
    :host([tone="info"]) {
      --_bk-button-solid: var(--bk-button-info-solid, var(--bk-info-solid));
      --_bk-button-on: var(--bk-button-info-on, var(--bk-on-info));
      --_bk-button-solid-hover: var(--bk-button-info-hover, var(--bk-info-hover));
      --_bk-button-soft: var(--bk-button-info-soft, var(--bk-info-soft));
      --_bk-button-text: var(--bk-button-info-text, var(--bk-info-text));
      --_bk-button-frame: var(--bk-button-info-border, var(--bk-info-solid));
      --_bk-button-tint: var(--bk-button-info-tint, var(--bk-info-soft));
    }
    :host([tone="success"]) {
      --_bk-button-solid: var(--bk-button-success-solid, var(--bk-success-solid));
      --_bk-button-on: var(--bk-button-success-on, var(--bk-on-success));
      --_bk-button-solid-hover: var(--bk-button-success-hover, var(--bk-success-hover));
      --_bk-button-soft: var(--bk-button-success-soft, var(--bk-success-soft));
      --_bk-button-text: var(--bk-button-success-text, var(--bk-success-text));
      --_bk-button-frame: var(--bk-button-success-border, var(--bk-success-solid));
      --_bk-button-tint: var(--bk-button-success-tint, var(--bk-success-soft));
    }
    :host([tone="warning"]) {
      --_bk-button-solid: var(--bk-button-warning-solid, var(--bk-warning-solid));
      --_bk-button-on: var(--bk-button-warning-on, var(--bk-on-warning));
      --_bk-button-solid-hover: var(--bk-button-warning-hover, var(--bk-warning-hover));
      --_bk-button-soft: var(--bk-button-warning-soft, var(--bk-warning-soft));
      --_bk-button-text: var(--bk-button-warning-text, var(--bk-warning-text));
      --_bk-button-frame: var(--bk-button-warning-border, var(--bk-warning-solid));
      --_bk-button-tint: var(--bk-button-warning-tint, var(--bk-warning-soft));
    }
    :host([tone="danger"]) {
      --_bk-button-solid: var(--bk-button-danger-solid, var(--bk-danger-solid));
      --_bk-button-on: var(--bk-button-danger-on, var(--bk-on-danger));
      --_bk-button-solid-hover: var(--bk-button-danger-hover, var(--bk-danger-hover));
      --_bk-button-soft: var(--bk-button-danger-soft, var(--bk-danger-soft));
      --_bk-button-text: var(--bk-button-danger-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-danger-border, var(--bk-danger-solid));
      --_bk-button-tint: var(--bk-button-danger-tint, var(--bk-hover));
    }
    :host([tone="attention"]) {
      --_bk-button-solid: var(--bk-button-attention-solid, var(--bk-attention-solid));
      --_bk-button-on: var(--bk-button-attention-on, var(--bk-on-attention));
      --_bk-button-solid-hover: var(--bk-button-attention-hover, var(--bk-attention-hover));
      --_bk-button-soft: var(--bk-button-attention-soft, var(--bk-attention-soft));
      --_bk-button-text: var(--bk-button-attention-text, var(--bk-attention-text));
      --_bk-button-frame: var(--bk-button-attention-border, var(--bk-attention-solid));
      --_bk-button-tint: var(--bk-button-attention-tint, var(--bk-attention-soft));
    }

    :host([variant="solid"]) {
      --_bk-button-bg: var(--_bk-button-fill, var(--_bk-button-solid)); --_bk-button-fg: var(--_bk-button-on); --_bk-button-bd: transparent; --_bk-button-hover: transparent;
      --_bk-button-shadow: var(--bk-button-solid-shadow, 0 var(--bk-space-1) var(--bk-space-4) calc(-1 * var(--bk-space-1)) oklch(from var(--_bk-button-solid) l c h / calc(0.5 * var(--bk-glow-strength))));
      --_bk-button-lift-hover: var(--bk-button-solid-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-solid-shadow-hover);
    }
    /* Hover changes the fill through the variable that the control reads, not with its own background shorthand: a
       rule with the shorthand from var() and a longhand after it serialises without values, and a copy of it (the
       pseudo-states tool of Storybook) loses the hover. */
    @media (hover: hover) {
      :host([variant="solid"]:not([disabled], :disabled, [pressed]:not([pressed="false"]))) .control:hover:not([aria-disabled="true"]) { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    }
    :host([variant="soft"]) { --_bk-button-bg: var(--_bk-button-soft); --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="ghost"]) { --_bk-button-bg: var(--bk-button-ghost-bg, transparent); --_bk-button-bd: transparent; --_bk-button-hover: var(--_bk-button-tint); --_bk-button-shadow: none; }
    :host([variant="quiet"]) { --_bk-button-bg: transparent; --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="quiet"]:is([tone="neutral"], :not([tone]))) { --_bk-button-fg: var(--bk-button-quiet-fg, var(--bk-text-muted)); }
    @media (hover: hover) {
      :host([variant="quiet"]:not([disabled], :disabled)) .control:hover:not([aria-disabled="true"]) { color: var(--_bk-button-text); border-color: var(--_bk-button-frame); }
    }
    :host([floating]) { --_bk-button-shadow: var(--bk-button-floating-shadow, var(--bk-layer-overlay-shadow)); }
    :host([floating]:not([variant="solid"])) {
      --_bk-button-bg: var(--bk-button-floating-bg, var(--bk-layer-overlay-bg));
      --_bk-button-fg: var(--bk-button-floating-fg, var(--_bk-button-text));
      --_bk-button-bd: var(--bk-button-floating-border, var(--bk-layer-overlay-border));
    }
    :host([floating]) .control { border-radius: var(--bk-button-floating-radius, var(--bk-radius-full)); }
    /* The pressed look follows the tone: its soft background and its text. Neutral (the default) uses the accent, the colour of a selection. */
    :host { --_bk-button-pressed-bg: var(--bk-accent-soft); --_bk-button-pressed-fg: var(--bk-accent-text); }
    :host([tone]:not([tone="neutral"])) { --_bk-button-pressed-bg: var(--_bk-button-soft); --_bk-button-pressed-fg: var(--_bk-button-text); }
    :host([pressed]:not([pressed="false"])), :host([aria-current]:not([aria-current="false"])) {
      --_bk-button-bg: var(--bk-button-pressed-bg, var(--_bk-button-pressed-bg));
      --_bk-button-fg: var(--bk-button-pressed-fg, var(--_bk-button-pressed-fg));
      --_bk-button-bd: var(--bk-button-pressed-border, transparent);
      --_bk-button-shadow: none;
    }

    .control {
      position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: var(--_bk-button-gap);
      min-width: var(--_bk-button-h); height: var(--_bk-button-h); padding: 0 var(--_bk-button-px); margin: 0;
      font: inherit; font-size: var(--_bk-button-fs); font-weight: var(--bk-button-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      letter-spacing: var(--bk-button-letter-spacing, normal); text-transform: var(--bk-button-text-transform, none);
      font-family: var(--bk-button-font, inherit);
      line-height: 1; white-space: nowrap;
      color: var(--_bk-button-fg); background: var(--_bk-button-bg); background-origin: border-box; border: var(--bk-button-border-width, var(--bk-border-width)) solid var(--_bk-button-bd);
      border-radius: var(--_bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); box-shadow: var(--bk-button-shadow, var(--_bk-button-shadow));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast), box-shadow var(--bk-duration-fast), translate var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not(:is([disabled], :disabled:not([href]), [disabled-reason]:not([disabled-reason=""])))) .control:hover:not([aria-disabled="true"]) {
        /* A token of the variant (set in its block) comes first, then the token for all variants. */
        translate: 0 calc(-1 * var(--_bk-button-lift-hover, var(--bk-button-lift-hover, 0px)));
        box-shadow: var(--_bk-button-shadow-hover, var(--bk-button-shadow-hover, var(--bk-button-shadow, var(--_bk-button-shadow))));
      }
    }
    @media (prefers-reduced-motion: reduce) { .control:hover { translate: none !important; } }
    .control::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover::after { background: var(--_bk-button-hover); } }
    /* The button of an open menu keeps the hover look: it shows where the menu belongs to. */
    .control[aria-haspopup=menu][aria-expanded="true"]::after { background: var(--_bk-button-hover); }
    :host([variant="solid"]) .control[aria-haspopup=menu][aria-expanded="true"] { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    .control:active::after { background: var(--bk-button-active, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-button-focus-offset, var(--bk-focus-offset)); }

    /* :disabled is also a disabled ancestor fieldset. A link button stays a link there. */
    :host(:is([disabled], :disabled:not([href]))) .control, :host([disabled-reason]:not([disabled-reason=""])) .control { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host(:is([disabled], :disabled:not([href]))) .control::after, :host([disabled-reason]:not([disabled-reason=""])) .control::after { display: none; }
    /* The tooltip that says why the button is off wraps the control and fills the host like it. */
    .reason { display: flex; flex: 1; min-width: 0; }
    .reason::part(anchor) { flex: 1; min-width: 0; }
    /* The tip of an icon-only button (a square of its own width): the wrapper takes that width, it does not shrink below it. */
    .labelled { display: flex; flex: 1; }
    .labelled::part(anchor) { flex: 1; max-width: none; }
    :host([loading]) .control { cursor: progress; }
    /* The content has no box of its own (display: contents), so each part hides. Not visibility: the label stays the accessible name. */
    .spinning .label, .spinning .content bk-icon, .spinning .content ::slotted(*) { opacity: 0; }
    .spinner { position: absolute; inset: 0; display: grid; place-items: center; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } :host([pressed]:not([pressed="false"])) .control, :host([aria-current]:not([aria-current="false"])) .control { outline: 2px solid Highlight; } }

    .content { display: contents; }
    /* An icon's glyph carries its own inner space: the padding on its side gives that back. */
    .control.has-start { padding-inline-start: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .control.has-end { padding-inline-end: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .icon-only { padding: 0; width: var(--_bk-button-h); }
    /* Only an icon or an avatar in the default slot: it stands in the middle of the square, like the icon of the icon attribute. */
    .icon-only .label { display: contents; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-control-icon); }
    /* A quiet destructive action: the icon has the colour, the label reads as any other. Without an icon and a frame, the label has it. */
    :host([tone="danger"]:not([variant="solid"])) bk-icon, :host([tone="danger"]:not([variant="solid"])) ::slotted(bk-icon) { color: var(--bk-button-danger-icon, var(--bk-danger-text)); }
    :host([tone="danger"]:is([variant="ghost"], [variant="quiet"])) .control:not(.has-start, .has-end, .icon-only) { color: var(--bk-button-danger-text, var(--bk-danger-text)); }
    .icon-only bk-icon, .icon-only ::slotted(*) { --bk-icon-size: var(--bk-button-icon-size, var(--_bk-control-icon)); }
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    /* Computed here: in the avatar, --_bk-button-h is a variable of the avatar's own. */
    .icon-only { --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .icon-only ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* A group of faces fills the height too; the inset is its space on every side. */
    /* flush: the padding of that side and the border are outside of the host, so what shows starts at the edge of the host. */
    .control { --_bk-button-inset-start: calc(var(--_bk-button-px) + var(--bk-button-border-width, var(--bk-border-width))); --_bk-button-inset-end: var(--_bk-button-inset-start); --_bk-button-inset-icon: calc((var(--_bk-button-h) - var(--bk-button-icon-size, var(--_bk-control-icon))) / 2); }
    .control.has-start { --_bk-button-inset-start: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.has-end { --_bk-button-inset-end: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.icon-only { --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
    :host([flush="start"]) .control { margin-inline-start: calc(-1 * var(--_bk-button-inset-start)); }
    :host([flush="end"]) .control { margin-inline-end: calc(-1 * var(--_bk-button-inset-end)); }
    .faces { padding-inline: var(--bk-button-avatar-inset, var(--bk-space-0)); --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .faces ::slotted(bk-avatar-group) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* Count and dot sit at the top end corner of the square, outside it. */
    .count, .dot {
      position: absolute; inset-block-start: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1))); inset-inline-end: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1)));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-button-count-ring, var(--bk-surface)); pointer-events: none;
    }
    /* The number is generated content: the description says it, so it must not count as visible text of the name. */
    .count::before { content: attr(data-count); }
    .count { background: var(--bk-button-count-bg, var(--bk-count-bg)); color: var(--bk-button-count-fg, var(--bk-count-fg)); }
    .dot {
      inline-size: var(--bk-button-dot-size, var(--bk-space-2)); block-size: var(--bk-button-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-button-dot-bg, var(--bk-attention-solid));
    }
    /* A button without a visible box: the dot sits on the corner of the icon. At the corner of the box it would float in the free space. */
    :host(:is([variant="ghost"], [variant="quiet"])) .dot {
      --_bk-button-dot-inset: round(calc(-1 * var(--bk-button-count-offset, calc(var(--bk-button-dot-size, var(--bk-space-2)) / 2 - var(--_bk-button-inset-icon)))), 1px);
      inset-block-start: var(--_bk-button-dot-inset); inset-inline-end: var(--_bk-button-dot-inset);
    }
    @media (forced-colors: active) { .count, .dot { border: var(--bk-border-width) solid CanvasText; } .dot { background: Highlight; } }
    :host(:state(round)) .control { border-radius: var(--bk-radius-full); }

    /* collapse: icon only when the nearest size container is narrow (thresholds can't be tokens). The start icon stays;
       a button with only an end icon keeps the end icon. */
    @container (max-width: 480px) {
      :host([collapse="sm"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="sm"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 640px) {
      :host([collapse=""]) .control, :host([collapse="md"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse=""]) :is(.label, .has-start slot[name="end"]), :host([collapse="md"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 960px) {
      :host([collapse="lg"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="lg"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
  `];
  /** Whether `collapse` is set (a container query can hide the text). */
  get collapsible() {
    return this.collapse !== null && this.collapse !== void 0;
  }
  /** The button is in a dialog, drawer or popover (its own, or one it is slotted into). Read once, on connect. */
  inOverlay = false;
  connectedCallback() {
    super.connectedCallback();
    this.inOverlay = false;
    for (let node = this; node; ) {
      if (node.closest("dialog, bk-dialog, bk-drawer, bk-lightbox, bk-command-palette, [popover]")) {
        this.inOverlay = true;
        break;
      }
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
    if (this.collapsible && !this.icon && !this.iconEnd && !this.querySelector(":scope > :is([slot=start], [slot=end])")) {
      console.warn("<bk-button collapse> needs an icon (icon, icon-end, or the start or end slot): it is all that stays visible.", this);
    }
  }
  /**
   * Whether the button shows nothing but an icon or an avatar (a square): an icon and no text, or a
   * default slot with only icons or an avatar.
   */
  get iconOnly() {
    if (this.iconEnd || this.slots.has("end"))
      return false;
    if (this.slots.has(""))
      return this.visualOnly;
    return !!this.icon || this.slots.has("start");
  }
  children$ = new ChildrenController(this);
  /** Checks what the default slot contains: text, or only icons and an avatar. A round avatar makes the button round. */
  readContent() {
    const nodes = [...lightDom(this)?.childNodes ?? []].filter((n) => n.nodeType !== Node.ELEMENT_NODE || !n.slot).flatMap((n) => n instanceof HTMLSlotElement ? n.assignedNodes({ flatten: true }) : [n]);
    const elements = nodes.filter((n) => n.nodeType === Node.ELEMENT_NODE);
    const text = nodes.some((n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim());
    const visual = !text && elements.length > 0 && elements.every((el) => VISUAL.has(el.localName));
    const avatar = elements.find((el) => el.localName === "bk-avatar");
    const faces = !text && elements.length === 1 && elements[0].localName === "bk-avatar-group";
    this.internals.states?.[visual && avatar && avatar.getAttribute("shape") !== "square" || faces ? "add" : "delete"]("round");
    this.visualOnly = visual;
    this.faces = faces;
  }
  onDefaultSlot() {
    if (this.children$.changed)
      this.requestUpdate();
  }
  firstUpdated() {
    requestAnimationFrame(() => {
      if (this.iconOnly && !this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])")) {
        console.warn(`<${this.localName}> shows only an icon and needs a label: it is the accessible name and tooltip.`, this);
      }
      if (this.faces && !this.label)
        console.warn(`<${this.localName}> shows only an avatar group and needs a label: it is the accessible name.`, this);
    });
  }
  /** The count as the badge shows it: `99+` above 99. */
  get countText() {
    return this.count && this.count > 0 ? this.count > 99 ? "99+" : String(this.count) : "";
  }
  /** What count and dot announce to assistive technology ("3 new"), for the description. */
  get badgeDescription() {
    if (!this.iconOnly)
      return void 0;
    if (this.count && this.count > 0)
      return this.i18n.t("buttonCount", { count: new Intl.NumberFormat(this.i18n.locale).format(this.count) });
    return this.dot ? this.i18n.t("buttonDot") : void 0;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("loading"))
      this.loader.set(this.loading);
    this.readContent();
    const f = this.forwarded;
    const open = f.expanded === null ? this.hostExpanded === "true" : f.expanded;
    const states = this.internals.states;
    if (states)
      open ? states.add("expanded") : states.delete("expanded");
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("type") && this.type === "submit")
      listenForImplicitSubmission();
  }
  renderContent() {
    return html`
      <slot name="start">${this.icon ? html`<bk-icon part="icon-start" name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label"><slot @slotchange=${this.onDefaultSlot}></slot></span>
      <slot name="end">${this.iconEnd ? html`<bk-icon part="icon-end" name=${this.iconEnd}></bk-icon>` : nothing}</slot>`;
  }
  render() {
    const inner = html`<span class="content">${this.renderContent()}</span>
      ${this.loader.visible ? html`<span class="spinner"><bk-spinner></bk-spinner></span>` : nothing}
      ${!this.iconOnly ? nothing : this.countText ? html`<span class="count" part="count" aria-hidden="true" data-count=${this.countText}></span>` : this.dot ? html`<span class="dot" part="count" aria-hidden="true"></span>` : nothing}`;
    const start = !this.iconOnly && (!!this.icon || this.slots.has("start"));
    const end = !this.iconOnly && (!!this.iconEnd || this.slots.has("end"));
    const cls = `control${this.loader.visible ? " spinning" : ""}${this.iconOnly ? " icon-only" : ""}${this.faces ? " faces" : ""}${start ? " has-start" : ""}${end ? " has-end" : ""}`;
    const reason = this.disabledReason || void 0;
    const inactive = this.inactive;
    const off = !!reason || this.loading;
    const f = this.forwarded;
    const name = this.label ?? (this.collapsible ? lightDom(this)?.textContent?.replace(/\s+/g, " ").trim() || void 0 : void 0);
    const labelTip = !reason && !f.hideTitle && !this.hideTooltip && !this.inOverlay && (this.iconOnly || this.faces) && name ? name : void 0;
    const title = f.hideTitle || this.hideTooltip || reason || labelTip ? void 0 : name;
    const popup = ifDefined(f.haspopup ?? void 0);
    const expanded = ifDefined(f.expanded === null ? this.hostExpanded ?? void 0 : String(f.expanded));
    const newTab = this.href && this.target === "_blank" ? this.i18n.t("opensInNewTab") : void 0;
    const description = ifDefined(reason ? void 0 : [f.description, this.badgeDescription, newTab].filter(Boolean).join(". ") || void 0);
    const current = ifDefined(this.current ?? void 0);
    const controls = controlsList(f.controls ?? this.hostControlled());
    if (this.href) {
      return this.withReason(reason, name, labelTip, html`<a part="control" class=${cls}
        href=${ifDefined(inactive ? void 0 : this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        download=${ifDefined(this.download)} aria-label=${ifDefined(name)} title=${ifDefined(title)}
        aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls} aria-description=${description} aria-current=${current}
        aria-disabled=${ifDefined(inactive ? "true" : void 0)} role=${ifDefined(inactive ? "link" : void 0)}
        tabindex=${ifDefined(reason ? "0" : this.isDisabled ? "-1" : void 0)}>${inner}</a>`);
    }
    return this.withReason(reason, name, labelTip, html`<button part="control" class=${cls} type="button"
      command=${ifDefined(this.command)} @click=${this.onControlClick}
      ?disabled=${this.isDisabled && !reason} aria-disabled=${ifDefined(off ? "true" : void 0)}
      aria-busy=${ifDefined(this.loading ? "true" : void 0)}
      aria-pressed=${ifDefined(this.pressed === void 0 ? void 0 : String(this.pressed))}
      aria-label=${ifDefined(name)} title=${ifDefined(title)}
      aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls} aria-description=${description} aria-current=${current}>${inner}</button>${this.type === "file" ? html`<input type="file" hidden tabindex="-1" aria-hidden="true" accept=${ifDefined(this.accept || void 0)} ?multiple=${this.multiple}
          @click=${stopClick} @input=${stopClick} @change=${this.onPicked} @cancel=${this.onPickCancel}>` : nothing}`);
  }
  /**
   * Invoker commands: `commandfor` is an id in the tree of the host, but the inner button is in a shadow root.
   * Before the native activation runs, the inner button receives the element as `commandForElement`.
   * Browsers without invoker commands ignore this.
   */
  onControlClick = (e) => {
    const button = e.currentTarget;
    if (!this.commandfor || !("commandForElement" in HTMLButtonElement.prototype))
      return;
    const root = this.getRootNode();
    button.commandForElement = root.getElementById?.(this.commandfor) ?? null;
  };
  /** Wraps the control in the tooltip that says why the button is off, or that shows the name of an icon-only button. */
  withReason(reason, name, labelTip, control) {
    if (labelTip)
      return html`<bk-tooltip class="labelled" content=${labelTip}>${control}</bk-tooltip>`;
    if (!reason)
      return control;
    return html`<bk-tooltip class="reason" content=${name ? `${name}. ${reason}` : reason}>${control}</bk-tooltip>`;
  }
}
define("bk-button", BkButton);
export {
  BkButton
};
//# sourceMappingURL=bk-button.js.map
