import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { live } from "lit/directives/live.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LateLoad, lateLoads } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-folder-browser.js";
import { markMatches, matchRanges } from "../internal/match.js";
import { LoadingController } from "../internal/loading.js";
import { LocalizeController } from "../i18n.js";
import { isApplePlatform, matchesKeys } from "../shortcuts.js";
import { breakpointStep } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-tooltip.js";
import "../icons/set/arrow-up.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-right.js";
import "../icons/set/create-new-folder.js";
import "../icons/set/folder.js";
import "../icons/set/hard-drive.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-folder-browser.js";
import "#bk/i18n/parts/de/components/bk-folder-browser.js";
function pathSteps(path) {
  const parts = path.split(/[\\/]/).filter(Boolean);
  if (!path.includes("\\"))
    return [{ name: "/", path: "/" }, ...parts.map((name, i) => ({ name, path: `/${parts.slice(0, i + 1).join("/")}` }))];
  return parts.map((name, i) => ({ name, path: i === 0 ? `${name}\\` : parts.slice(0, i + 1).join("\\") }));
}
function joinPath(parent, name) {
  const sep = parent.includes("\\") ? "\\" : "/";
  return parent.endsWith(sep) ? `${parent}${name}` : `${parent}${sep}${name}`;
}
const lastStep = (path) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;
const TRAIL_MAX = 4;
const PICK_KEYS = "Mod+Enter";
const UP_KEYS = isApplePlatform() ? "Mod+ArrowUp" : "Alt+ArrowUp";
const placesParts = new LateLoad(lateParts, "bk-menu");
const createParts = new LateLoad(lateParts, "bk-input-text", "bk-spinner");
class BkFolderBrowser extends BkElement {
  static properties = {
    path: {},
    folders: { attribute: false, hasChanged: dataChanged },
    places: { attribute: false, hasChanged: dataChanged },
    filter: {},
    creatable: { type: Boolean },
    pickable: { type: Boolean },
    creating: { state: true },
    draft: { state: true },
    busy: { state: true },
    nameError: { state: true },
    narrow: { state: true }
  };
  i18n = new LocalizeController(this);
  loader = new LoadingController(this);
  /** Each `create` gets a new number; a `done()` of an older one does nothing. */
  request = 0;
  /** The width in px of --bk-breakpoint-sm, read once on connect. */
  narrowBelow = 0;
  sizer = resizeObserver(([entry]) => {
    const narrow = entry.contentRect.width < this.narrowBelow;
    if (narrow !== this.narrow)
      this.narrow = narrow;
  });
  constructor() {
    super();
    this.path = "";
    this.folders = [];
    this.places = [];
    this.filter = "";
    this.creatable = false;
    this.pickable = false;
    this.creating = false;
    this.draft = "";
    this.busy = false;
    this.nameError = "";
    this.narrow = false;
  }
  connectedCallback() {
    super.connectedCallback();
    this.narrowBelow = breakpointStep(this, "sm", 480);
    this.sizer.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
  }
  /** Opens the row of a new folder with the name field (with `creatable`). `name` fills the field. */
  startCreate(name = "") {
    if (!this.creatable || this.busy)
      return;
    this.creating = true;
    this.draft = name;
    this.nameError = "";
    void this.updateComplete.then(() => this.nameField?.focus());
  }
  /** Closes the row of a new folder. */
  cancelCreate() {
    this.request++;
    this.creating = false;
    this.busy = false;
    this.draft = "";
    this.nameError = "";
  }
  get nameField() {
    return this.renderRoot?.querySelector(".create bk-input-text") ?? null;
  }
  willUpdate(changed) {
    if (changed.has("path") && this.hasUpdated && this.creating)
      this.cancelCreate();
    if (changed.has("creatable") && !this.creatable && this.creating)
      this.cancelCreate();
    this.loader.set(this.busy);
    if (this.needsMenu)
      void placesParts.start();
    if (this.creatable)
      void createParts.start();
  }
  /** The header shows a menu: the places, or the hidden steps of a deep path. */
  get needsMenu() {
    return this.places.length > 0 || pathSteps(this.path).length > TRAIL_MAX;
  }
  /** `updateComplete` includes the load of the menu of the places and of the name field. */
  async settling() {
    await lateLoads(this.needsMenu && placesParts.start(), this.creatable && createParts.start());
  }
  go(path) {
    if (path && path !== this.path)
      emitDetail(this, "navigate", { path }, true);
  }
  pick(path) {
    if (this.pickable && path)
      emitDetail(this, "pick", { path }, true);
  }
  /** Checks the name; fires `create` and waits for `done()` when it is valid. */
  confirm(raw) {
    if (!this.creatable || this.busy)
      return;
    const name = raw.trim();
    this.draft = raw;
    const error = !name ? "folderBrowserNameEmpty" : name === "." || name === ".." ? "folderBrowserNameDots" : /[\\/]/.test(name) ? "folderBrowserNameSlash" : "";
    if (error) {
      this.nameError = this.i18n.t(error);
      this.nameField?.focus();
      return;
    }
    this.nameError = "";
    this.busy = true;
    const id = ++this.request;
    const parent = this.path;
    const done = (message) => {
      if (id !== this.request)
        return;
      this.request++;
      this.busy = false;
      if (message) {
        this.nameError = message;
        void this.updateComplete.then(() => this.nameField?.focus());
        return;
      }
      const hadFocus = this.matches(":focus-within");
      this.creating = false;
      this.draft = "";
      if (hadFocus)
        void this.updateComplete.then(() => this.renderRoot.querySelector(".new")?.focus());
    };
    emitDetail(this, "create", { name, parent, path: joinPath(parent, name), done });
  }
  onNameKeydown = (e) => {
    if (e.isComposing)
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      this.confirm(e.currentTarget.value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (this.busy)
        return;
      this.cancelCreate();
      void this.updateComplete.then(() => this.renderRoot.querySelector(".new")?.focus());
    }
  };
  onNameInput = (e) => {
    this.draft = e.currentTarget.value;
    if (this.nameError)
      this.nameError = "";
  };
  onNameBlur = (e) => {
    const field = e.currentTarget;
    if (!this.busy && !field.value.trim() && !(e.relatedTarget && field.contains(e.relatedTarget)))
      this.cancelCreate();
  };
  onListSelect = (e) => {
    e.stopPropagation();
    if (e.detail.item.hasAttribute("data-create"))
      this.startCreateAndConfirm(this.filter.trim());
    else if (e.detail.item.hasAttribute("data-up"))
      this.goUp();
    else
      this.go(e.detail.value);
  };
  /** The row "Create folder {name}": the name field shows the name, and the element confirms it at once. */
  startCreateAndConfirm(name) {
    this.startCreate(name);
    void this.updateComplete.then(() => this.confirm(name));
  }
  /** The parent folder of the current folder, or "" at the root of a path. */
  get parentPath() {
    const steps = pathSteps(this.path);
    return steps.length > 1 ? steps[steps.length - 2].path : "";
  }
  /** Opens the parent folder (fires `navigate`). */
  goUp() {
    if (this.parentPath)
      this.go(this.parentPath);
  }
  /**
   * Alt+↑ (⌘+↑ on a Mac) opens the parent folder. Mod+Enter on a subfolder picks it. It runs before the list, which
   * would open the folder on Enter.
   */
  onListKeydown = (e) => {
    if (matchesKeys(e, UP_KEYS) && this.parentPath) {
      e.preventDefault();
      e.stopPropagation();
      this.goUp();
      return;
    }
    if (!this.pickable || !matchesKeys(e, PICK_KEYS))
      return;
    const item = e.target.closest?.("bk-menu-item");
    if (!item || item.hasAttribute("data-create"))
      return;
    e.preventDefault();
    e.stopPropagation();
    if (!item.hasAttribute("data-up"))
      this.pick(item.value);
  };
  onPlaceSelect = (e) => {
    e.stopPropagation();
    this.go(e.detail.value);
    this.requestUpdate();
  };
  onPickClick(e, path) {
    e.preventDefault();
    e.stopPropagation();
    this.pick(path);
  }
  static styles = [base, css`
    :host { display: flex; flex-direction: column; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); min-width: 0; min-height: 0; }
    /* The header and the empty text stand on the edge of the rows: the folder icons start at the padding of a row. */
    :host { --_bk-folder-browser-pi: var(--bk-folder-browser-padding-inline, var(--bk-row-pad-inline)); }
    .header {
      display: flex; align-items: center; gap: var(--bk-folder-browser-header-gap, var(--bk-space-2)); flex: none;
      padding-inline: var(--_bk-folder-browser-pi);
      padding-block-end: var(--bk-folder-browser-header-padding, var(--bk-space-1));
      border-block-end: var(--bk-border-width) solid var(--bk-folder-browser-divider, var(--bk-line));
    }
    /* The buttons stay on the first row; a long trail wraps its steps. */
    .header bk-breadcrumbs { flex: 1 1 0; min-width: 0; }
    /* The root step and the menu of the hidden steps: an icon in the line of the trail. The root icon starts on the axis
       of the folder icons of the rows. The hit area extends to a full target. */
    .root, .icon-step {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: top; position: relative;
      flex: none; overflow: visible; min-block-size: var(--bk-target-min); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .root::before, .icon-step::before, .places-trigger::before { content: ""; position: absolute; inset-block: 0; inset-inline: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .hidden-steps, .places { flex: none; overflow: visible; display: inline-flex; align-items: center; vertical-align: top; }
    /* The "Go to" menu: the first step and a caret. The first step stays on the axis of the folder icons. */
    .places-trigger {
      display: inline-flex; align-items: center; gap: var(--bk-space-0); vertical-align: top; position: relative;
      min-block-size: var(--bk-target-min); margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      font: inherit; color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .places-trigger .caret { --bk-icon-size: var(--bk-icon-xs, var(--bk-icon-sm)); }
    @media (hover: hover) { .places-trigger:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); } }
    .places-trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Without the parent folder, the current folder is the only step with text: it fills the rest of the row. */
    .fill { flex-shrink: 1; max-inline-size: none; }
    .icon-step {
      margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); inline-size: var(--bk-icon-sm);
    }
    @media (hover: hover) { .icon-step:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-hover); } }
    .icon-step:active { background: var(--bk-pressed); }
    .icon-step:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .hidden-steps:not(:defined) > :not([slot="trigger"]) { display: none; }
    .tools { flex: none; display: flex; align-items: center; gap: var(--bk-space-1); }
    /* The icon of the last ghost button ends on the axis of the chevrons of the rows. A soft button keeps its box on the edge. */
    .tools > .new:last-child {
      margin-inline-end: round(calc((var(--bk-control-icon-sm) - var(--bk-button-height-sm, var(--bk-control-sm))) / 2), 1px);
    }
    /* The menu of the places loads late; its trigger shows at once. */
    bk-menu:not(:defined) > :not([slot="trigger"]) { display: none; }
    .empty { margin: 0; padding: var(--bk-space-3) var(--_bk-folder-browser-pi); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .scroll { flex: 1 1 auto; min-height: 0; overflow: auto; }
    .create {
      display: flex; align-items: start; gap: var(--bk-row-gap);
      padding: var(--bk-folder-browser-create-padding, var(--bk-space-1) var(--_bk-folder-browser-pi));
    }
    /* The folder icon of the row is on the axis of the icons of the rows, centred on the field. */
    .create > bk-icon {
      flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm);
      margin-block-start: round(calc((var(--bk-control-sm) - var(--bk-icon-sm)) / 2), 1px);
    }
    .create bk-input-text { flex: 1; min-width: 0; --bk-field-width: 100%; }
    .create bk-input-text:not(:defined) { display: none; }
    mark {
      background: none; color: var(--bk-folder-browser-match-color, var(--bk-accent-text));
      font-weight: var(--bk-folder-browser-match-weight, var(--bk-weight-semibold));
    }
    /* The pick button: a pointer target at the end of the row. The row keeps its height. */
    .pick {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-folder-browser-pick-size, var(--bk-space-6)); block-size: var(--bk-folder-browser-pick-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-folder-browser-pick-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .pick bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-sm); }
    .pick::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .pick:hover { background: var(--bk-folder-browser-pick-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .pick:active { background: var(--bk-pressed); }
    .end { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .chevron { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];
  /**
   * The steps of the trail. A deep path shows the first step, a menu of the steps between it and the current folder,
   * the parent folder and the current folder. A narrow element (below --bk-breakpoint-sm) hides the parent folder: the
   * menu contains it.
   */
  renderTrail() {
    const steps = pathSteps(this.path);
    const last = steps.length - 1;
    const tips = [];
    const step = (s, i, cls = "") => {
      const root = s.path === "/";
      const label2 = root ? this.i18n.t("folderBrowserRoot") : s.name;
      const content = root ? html`<bk-icon name="hard-drive"></bk-icon>` : s.name;
      tips.push(html`<bk-tooltip for=${`step-${i}`} content=${s.path}></bk-tooltip>`);
      return i === last ? html`<span id=${`step-${i}`} class=${root ? "root" : cls} role=${root ? "img" : nothing} aria-label=${root ? label2 : nothing}>${content}</span>` : html`<button id=${`step-${i}`} type="button" class=${root ? "root" : ""} aria-label=${root ? label2 : nothing}
            @click=${() => this.go(s.path)}>${content}</button>`;
    };
    const first = (s) => {
      if (!this.places.length)
        return step(s, 0);
      const root = s.path === "/";
      const name = root ? this.i18n.t("folderBrowserRoot") : s.name;
      const label2 = this.i18n.t("folderBrowserPlaces");
      tips.push(html`<bk-tooltip for="step-0" content=${label2}></bk-tooltip>`);
      return html`<bk-menu class="places" label=${label2} @select=${this.onPlaceSelect}>
        <button id="step-0" slot="trigger" type="button" class="places-trigger" aria-label=${root ? label2 : nothing}>${root ? html`<bk-icon name="hard-drive"></bk-icon>` : s.name}<bk-icon class="caret" name="chevron-down"></bk-icon></button>
        <bk-menu-item type="radio" name="place" value=${s.path} icon="hard-drive" title=${s.path} .checked=${live(s.path === this.path)}>${name}</bk-menu-item>
        ${this.places.filter((p) => p.path !== s.path).map((p) => html`<bk-menu-item type="radio" name="place" value=${p.path} icon=${p.icon || "folder"}
          title=${p.path} .checked=${live(p.path === this.path)}>${p.label || lastStep(p.path) || p.path}</bk-menu-item>`)}
      </bk-menu>`;
    };
    if (steps.length <= TRAIL_MAX)
      return { crumbs: steps.map((s, i) => i === 0 ? first(s) : step(s, i)), tips };
    const label = this.i18n.t("folderBrowserHidden");
    const crumbs = [
      first(steps[0]),
      html`<bk-menu class="hidden-steps" label=${label} @select=${this.onPlaceSelect}>
        <button id="step-menu" slot="trigger" type="button" class="icon-step" aria-label=${label}><bk-icon name="more-horiz"></bk-icon></button>
        ${steps.slice(1, -1).map((s) => html`<bk-menu-item value=${s.path} icon="folder" title=${s.path}>${s.name}</bk-menu-item>`)}
      </bk-menu>`,
      this.narrow ? nothing : step(steps[last - 1], last - 1),
      step(steps[last], last, this.narrow ? "fill" : "")
    ];
    tips.push(html`<bk-tooltip for="step-menu" content=${label}></bk-tooltip>`);
    return { crumbs, tips };
  }
  renderHeader() {
    const trail = this.renderTrail();
    const create = this.creatable ? html`<bk-button class="new" variant="ghost" size="sm" icon="create-new-folder"
        label=${this.i18n.t("folderBrowserNew")} ?disabled=${this.busy} @click=${() => this.startCreate()}></bk-button>` : nothing;
    return html`<div class="header" part="header">
      <bk-breadcrumbs nowrap label=${this.i18n.t("folderBrowserTrail")}>${trail.crumbs}</bk-breadcrumbs>${trail.tips}
      ${this.creatable ? html`<div class="tools">${create}</div>` : nothing}
    </div>`;
  }
  renderCreate() {
    if (!this.creatable || !this.creating)
      return nothing;
    return html`<div class="create" part="create" aria-busy=${this.busy ? "true" : "false"}>
      <bk-icon name="create-new-folder"></bk-icon>
      <bk-input-text size="sm" aria-label=${this.i18n.t("folderBrowserName")} placeholder=${this.i18n.t("folderBrowserName")}
        autocomplete="off" spellcheck="false" .value=${live(this.draft)} .error=${this.nameError} ?readonly=${this.busy}
        @keydown=${this.onNameKeydown} @input=${this.onNameInput} @focusout=${this.onNameBlur}>
        ${this.loader.visible ? html`<bk-spinner slot="end" label=${this.i18n.t("folderBrowserCreating")}></bk-spinner>` : nothing}
      </bk-input-text>
    </div>`;
  }
  render() {
    const here = lastStep(this.path) || this.path;
    const query = this.filter.trim();
    const locale = this.i18n.locale;
    const shown = query ? this.folders.filter((f) => matchRanges(f.name, query, locale) !== null) : this.folders;
    const offerCreate = this.creatable && !!query && !this.folders.some((f) => f.name === query);
    const pickLabel = (name) => this.i18n.t("folderBrowserPickItem", { name });
    const parent = query ? "" : this.parentPath;
    const parentName = parent === "/" ? "/" : lastStep(parent);
    const empty = !shown.length && !offerCreate;
    const list = !empty || parent ? html`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: here })}
          @select=${this.onListSelect} @keydown=${{ handleEvent: this.onListKeydown, capture: true }}>
          ${parent ? html`<bk-menu-item data-up icon="arrow-up" value=${parent} title=${parent} shortcut=${UP_KEYS}>${this.i18n.t("folderBrowserUp", { folder: parentName })}</bk-menu-item>` : nothing}
          ${offerCreate ? html`<bk-menu-item data-create icon="create-new-folder" value="">${this.i18n.t("folderBrowserCreate", { name: query })}</bk-menu-item>` : nothing}
          ${shown.map((f) => html`<bk-menu-item value=${f.path} title=${f.path} icon="folder" shortcut=${this.pickable ? PICK_KEYS : nothing}>${query ? markMatches(f.name, query, locale) : f.name}
            <span slot="end" class="end">${this.pickable ? html`<span class="pick" aria-hidden="true" title=${pickLabel(f.name)}
              @click=${(e) => this.onPickClick(e, f.path)}><bk-icon name="check"></bk-icon></span>` : nothing}<bk-icon class="chevron" name="chevron-right"></bk-icon></span></bk-menu-item>`)}
        </bk-menu-list>` : nothing;
    const emptyText = empty ? html`<p class="empty"><slot name="empty">${this.i18n.t(query && this.folders.length ? "folderBrowserNoMatches" : "folderBrowserEmpty", { filter: query })}</slot></p>` : nothing;
    return html`${this.renderHeader()}<div class="scroll">${this.renderCreate()}${list}${emptyText}</div>`;
  }
}
define("bk-folder-browser", BkFolderBrowser);
export {
  BkFolderBrowser,
  joinPath,
  pathSteps
};
//# sourceMappingURL=bk-folder-browser.js.map
