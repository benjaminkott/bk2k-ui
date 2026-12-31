import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/delete.js";
import "../icons/set/update.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-code-diff.js";
import "#bk/i18n/parts/de/components/bk-code-diff.js";
import "#bk/i18n/parts/load/components/bk-code-diff.js";
// end of texts

/** One line of a diff: added, removed, unchanged context, or the gap between two hunks. */
export interface CodeDiffLine {
  type: "add" | "del" | "ctx" | "gap";
  text: string;
}

/** The change to one file. `added` and `removed` are counted from `lines` when left out. */
export interface CodeDiffFile {
  path: string;
  kind?: "add" | "delete" | "update" | "rename";
  /** Unset: the app has not loaded the lines. The file starts closed, and `loadfile` asks for them when it opens. */
  lines?: CodeDiffLine[];
  added?: number;
  removed?: number;
  /** A remark below the lines, for example that the change is longer than what shows. */
  note?: string;
  /** Why the lines could not be loaded. It shows instead of them, with a button that asks again. */
  error?: string;
}

/** `detail` of `loadfile`. */
export interface CodeDiffLoadDetail {
  file: CodeDiffFile;
  index: number;
}

/** Number of unchanged lines that `lineDiff` keeps around each change. */
const CONTEXT = 3;
/** If both sides have more lines than this, the line comparison takes too long. The diff then shows the whole change. */
const MAX_COMPARE = 4000;

const splitLines = (text: string) => (text === "" ? [] : text.replace(/\n$/, "").split("\n"));

/**
 * The lines that changed from `before` to `after` (longest common subsequence), with `context`
 * unchanged lines around each change. Unchanged lines further away fold into a `gap`.
 */
export function lineDiff(before: string, after: string, context = CONTEXT): CodeDiffLine[] {
  const a = splitLines(before);
  const b = splitLines(after);
  // Equal lines at the start and end need no comparison.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);
  const middle: CodeDiffLine[] = [];
  if (x.length * y.length > (MAX_COMPARE * MAX_COMPARE) / 16) {
    middle.push(...x.map((text) => ({ type: "del" as const, text })), ...y.map((text) => ({ type: "add" as const, text })));
  } else {
    // Longest common subsequence, walked from the start: removals before additions within a change.
    const n = x.length;
    const m = y.length;
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && x[i] === y[j]) {
        middle.push({ type: "ctx", text: x[i] });
        i++;
        j++;
      } else if (j >= m || (i < n && lcs[i + 1][j] >= lcs[i][j + 1])) middle.push({ type: "del", text: x[i++] });
      else middle.push({ type: "add", text: y[j++] });
    }
  }
  const all: CodeDiffLine[] = [
    ...a.slice(0, start).map((text) => ({ type: "ctx" as const, text })),
    ...middle,
    ...a.slice(a.length - end).map((text) => ({ type: "ctx" as const, text })),
  ];
  const near = all.map(() => false);
  all.forEach((l, i) => {
    if (l.type === "ctx") return;
    for (let k = Math.max(0, i - context); k <= Math.min(all.length - 1, i + context); k++) near[k] = true;
  });
  const out: CodeDiffLine[] = [];
  all.forEach((l, i) => {
    if (near[i]) out.push(l);
    else if (out.length && out.at(-1)?.type !== "gap") out.push({ type: "gap", text: "" });
  });
  if (out.at(-1)?.type === "gap") out.pop();
  return out;
}

/**
 * Changes to files as a diff. Each file has a heading (the path, cut at its start so the file name stays visible;
 * "new" or "deleted"; lines added and removed) and the changed lines with a few lines around them. Added
 * lines use the success tone, and removed lines use the danger tone.
 *
 * It is content for a message, a card or a dialog. Build `files` with `lineDiff(before, after)`.
 *
 * ```js
 * diff.files = [{ path: "src/app.ts", lines: lineDiff(oldText, newText) }];
 * ```
 *
 * The heading of each file is a disclosure button (`aria-expanded`) that shows and hides the lines of the file.
 * `collapsed` closes them at the start. A file that the user opened or closed stays so when `files` changes. Screen readers announce "added" or "removed" before each changed line.
 *
 * **Lines on demand.** A change to many files does not load every file at once. Leave out `lines`: the file starts closed, and
 * `loadfile` fires when the user opens it. Set `files` again with the lines, or with an `error`. Without known
 * counts the heading shows none.
 *
 * ```js
 * diff.files = [{ path: "src/app.ts" }, { path: "src/main.ts" }];
 * diff.addEventListener("loadfile", async (e) => {
 *   const lines = await load(e.detail.file.path);
 *   diff.files = diff.files.map((f) => (f.path === e.detail.file.path ? { ...f, lines } : f));
 * });
 * ```
 *
 * **A file that has no lines** (an image, a binary file): put content with `slot="file-<index>"` in the element. It shows
 * in place of the lines, for example a `<bk-image-compare>`.
 *
 * i18n keys: `diffNew`, `diffDeleted`, `diffRenamed`, `diffAdded`, `diffRemoved`, `diffCounts`, `diffNoChanges`, `diffRetry`, `loading`.
 *
 * @tag bk-code-diff
 * @slot file-{index} - Content in place of the lines of the file with this index (from 0), for example the two versions of an image.
 * @csspart file - The box of one file.
 * @csspart heading - The heading button of a file.
 * @csspart lines - The lines of a file.
 * @csspart note - The remark below the lines.
 * @cssprop --bk-code-diff-bg - Background of a file (default --bk-layer-sunken-bg).
 * @cssprop --bk-code-diff-border - Border of a file (default --bk-line).
 * @cssprop --bk-code-diff-radius - Corner radius of a file (default --bk-radius-md).
 * @cssprop --bk-code-diff-font-size - Size of the lines (default --bk-text-sm).
 * @cssprop --bk-code-diff-line-padding-end - Space between line text and the end edge, also when a line wraps (default --bk-space-3).
 * @cssprop --bk-code-diff-max-height - Maximum height of the lines of a file before they scroll (default --bk-popup-height-md).
 * @cssprop --bk-code-diff-add-bg - Background of an added line (default --bk-success-soft).
 * @cssprop --bk-code-diff-add-fg - Sign and count colour of additions (default --bk-success-text).
 * @cssprop --bk-code-diff-del-bg - Background of a removed line (default --bk-danger-soft).
 * @cssprop --bk-code-diff-del-fg - Sign and count colour of removals (default --bk-danger-text).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` when the user opens or closes a file. Read which file with `isOpen(index)`. The event does not bubble.
 * @fires {CustomEvent<CodeDiffLoadDetail>} loadfile - The user opens a file without `lines`, or asks again after an `error`. `detail` is `{ file, index }`. Bubbles, composed.
 * @a11y The heading of each file is a native button with `aria-expanded` that controls its lines. A screen reader announces "added" or "removed" before each changed line. The plus and minus signs and the counts are hidden from screen readers.
 */
export class BkCodeDiff extends BkElement {
  static properties = {
    files: { attribute: false, hasChanged: dataChanged },
    collapsed: { type: Boolean, reflect: true },
    chosen: { state: true },
  };

  /** The files and their lines. */
  declare files: CodeDiffFile[];
  /** The files are closed at the start: only their headings show. */
  declare collapsed: boolean;
  /** What the user chose, by path: open or closed. A file that is not in it has its start state. */
  private declare chosen: Map<string, boolean>;

  private slots = new SlotController(this);

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.files = [];
    this.collapsed = false;
    this.chosen = new Map();
  }

  static styles = [base, srOnly, interactive, css`
    :host { display: grid; gap: var(--bk-space-1-5); min-width: 0; }
    .file {
      min-width: 0; overflow: hidden;
      background: var(--bk-code-diff-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line));
      border-radius: var(--bk-code-diff-radius, var(--bk-radius-md));
    }
    .heading {
      display: flex; align-items: center; gap: var(--bk-space-2); inline-size: 100%; min-width: 0; margin: 0;
      padding: var(--bk-space-1-5) var(--bk-space-3); border: 0; background: none; text-align: start; cursor: pointer;
      font-family: var(--bk-font-mono); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-text-muted);
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .file.open .heading { border-block-end: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line)); }
    .chevron { flex: none; --bk-icon-size: var(--bk-icon-xs); transition: rotate var(--bk-duration) var(--bk-ease); }
    .file:not(.open) .chevron { rotate: -90deg; }
    :host(:dir(rtl)) .file:not(.open) .chevron { rotate: 90deg; }
    /* The path is cut at its start: the file name at its end stays. */
    .path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: end; }
    :host(:dir(rtl)) .path { direction: ltr; }
    .kind { flex: none; color: var(--bk-text-muted); }
    .add-n { flex: none; color: var(--bk-code-diff-add-fg, var(--bk-success-text)); }
    .del-n { flex: none; color: var(--bk-code-diff-del-fg, var(--bk-danger-text)); }
    .lines {
      max-block-size: var(--bk-code-diff-max-height, var(--bk-popup-height-md)); overflow: auto; padding-block: var(--bk-space-1-5);
      font-family: var(--bk-font-mono); font-size: var(--bk-code-diff-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-body);
    }
    .line { display: grid; grid-template-columns: var(--bk-space-6) minmax(0, 1fr); padding-inline-end: var(--bk-code-diff-line-padding-end, var(--bk-space-3)); white-space: pre-wrap; overflow-wrap: anywhere; color: var(--bk-text-muted); }
    .sign { text-align: center; user-select: none; color: var(--bk-text-faint); }
    .line.add { background: var(--bk-code-diff-add-bg, var(--bk-success-soft)); color: var(--bk-text); }
    .line.add .sign { color: var(--bk-code-diff-add-fg, var(--bk-success-text)); }
    .line.del { background: var(--bk-code-diff-del-bg, var(--bk-danger-soft)); color: var(--bk-text); }
    .line.del .sign { color: var(--bk-code-diff-del-fg, var(--bk-danger-text)); }
    .gap { margin-block: var(--bk-space-1); border-block-start: var(--bk-border-width) dashed var(--bk-code-diff-border, var(--bk-line)); }
    .note { margin-block-start: var(--bk-space-1-5); padding: var(--bk-space-1-5) var(--bk-space-3) 0; border-block-start: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line)); font-family: var(--bk-font); font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    .failed { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--bk-space-2); padding: var(--bk-space-1-5) var(--bk-space-3); font-family: var(--bk-font); color: var(--bk-danger-text); }
    ::slotted(*) { padding-inline: var(--bk-space-3); font-family: var(--bk-font); }
    .empty { padding: var(--bk-space-1-5) var(--bk-space-3); color: var(--bk-text-faint); font-size: var(--bk-text-xs); }
    @media (forced-colors: active) {
      .line.add, .line.del { forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .line.add .sign, .line.del .sign { color: Highlight; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("collapsed") && this.hasUpdated) this.chosen = new Map();
  }

  /** Returns whether file `index` shows its lines. */
  isOpen(index: number) {
    const file = this.files?.[index];
    if (!file) return false;
    return this.chosen.get(file.path) ?? !(this.collapsed || this.isPending(file, index));
  }

  /** The app has neither the lines nor other content for the file. */
  private isPending(file: CodeDiffFile, index: number) {
    return !file.lines && !this.slots.has(`file-${index}`);
  }

  private toggle(index: number) {
    const file = this.files[index];
    const open = !this.isOpen(index);
    this.chosen = new Map(this.chosen).set(file.path, open);
    emitToggle(this, open);
    if (open) this.load(index);
  }

  private load(index: number) {
    const file = this.files[index];
    if (this.isPending(file, index)) emitDetail<CodeDiffLoadDetail>(this, "loadfile", { file, index });
  }

  private counts(f: CodeDiffFile) {
    return {
      added: f.added ?? f.lines?.filter((l) => l.type === "add").length,
      removed: f.removed ?? f.lines?.filter((l) => l.type === "del").length,
    };
  }

  render() {
    const t = this.i18n.t.bind(this.i18n);
    return (this.files ?? []).map((f, index) => {
      const { added, removed } = this.counts(f);
      const open = this.isOpen(index);
      const id = `lines-${index}`;
      return html`<div class="file ${open ? "open" : ""}" part="file">
        <button class="heading interactive" part="heading" type="button" aria-expanded=${String(open)} aria-controls=${id} @click=${() => this.toggle(index)}>
          <bk-icon class="chevron" name="chevron-down"></bk-icon>
          <span class="path" title=${f.path}><bdi>${f.path}</bdi></span>
          ${f.kind && f.kind !== "update" ? html`<span class="kind">${t(f.kind === "add" ? "diffNew" : f.kind === "delete" ? "diffDeleted" : "diffRenamed")}</span>` : nothing}
          ${added === undefined && removed === undefined ? nothing : html`<span class="sr-only">${t("diffCounts", { added: added ?? 0, removed: removed ?? 0 })}</span>`}
          ${added ? html`<span class="add-n" aria-hidden="true">+${added}</span>` : nothing}
          ${removed ? html`<span class="del-n" aria-hidden="true">−${removed}</span>` : nothing}
        </button>
        <div class="lines" part="lines" id=${id} ?hidden=${!open} aria-busy=${open && !f.error && this.isPending(f, index) ? "true" : nothing}>
          <slot name=${`file-${index}`}></slot>${this.slots.has(`file-${index}`) ? nothing : !f.lines ? this.renderPending(f, index) : f.lines.length ? f.lines.map((l) => l.type === "gap"
            ? html`<div class="gap" aria-hidden="true"></div>`
            : html`<div class="line ${l.type}"><span class="sign" aria-hidden="true">${l.type === "add" ? "+" : l.type === "del" ? "−" : ""}</span><span>${l.type === "ctx" ? nothing : html`<span class="sr-only">${t(l.type === "add" ? "diffAdded" : "diffRemoved")}: </span>`}${l.text || " "}</span></div>`)
            : html`<div class="empty">${t("diffNoChanges")}</div>`}
          ${f.note ? html`<div class="note" part="note">${f.note}</div>` : nothing}
        </div>
      </div>`;
    });
  }

  private renderPending(f: CodeDiffFile, index: number) {
    const t = this.i18n.t.bind(this.i18n);
    return f.error
      ? html`<div class="failed"><span role="alert">${f.error}</span><bk-button size="sm" @click=${() => this.load(index)}>${t("diffRetry")}</bk-button></div>`
      : html`<div class="empty"><bk-spinner size="sm"></bk-spinner> ${t("loading")}</div>`;
  }
}

define("bk-code-diff", BkCodeDiff);

declare global {
  interface HTMLElementTagNameMap { "bk-code-diff": BkCodeDiff; }
}
