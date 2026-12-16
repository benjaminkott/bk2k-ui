import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/delete.js";
import "#bk/i18n/parts/en/components/bk-code-diff.js";
import "#bk/i18n/parts/de/components/bk-code-diff.js";
import "#bk/i18n/parts/load/components/bk-code-diff.js";
const CONTEXT = 3;
const MAX_COMPARE = 4e3;
const splitLines = (text) => text === "" ? [] : text.replace(/\n$/, "").split("\n");
function lineDiff(before, after, context = CONTEXT) {
  const a = splitLines(before);
  const b = splitLines(after);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start])
    start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end])
    end++;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);
  const middle = [];
  if (x.length * y.length > MAX_COMPARE * MAX_COMPARE / 16) {
    middle.push(...x.map((text) => ({ type: "del", text })), ...y.map((text) => ({ type: "add", text })));
  } else {
    const n = x.length;
    const m = y.length;
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i2 = n - 1; i2 >= 0; i2--)
      for (let j2 = m - 1; j2 >= 0; j2--)
        lcs[i2][j2] = x[i2] === y[j2] ? lcs[i2 + 1][j2 + 1] + 1 : Math.max(lcs[i2 + 1][j2], lcs[i2][j2 + 1]);
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && x[i] === y[j]) {
        middle.push({ type: "ctx", text: x[i] });
        i++;
        j++;
      } else if (j >= m || i < n && lcs[i + 1][j] >= lcs[i][j + 1])
        middle.push({ type: "del", text: x[i++] });
      else
        middle.push({ type: "add", text: y[j++] });
    }
  }
  const all = [
    ...a.slice(0, start).map((text) => ({ type: "ctx", text })),
    ...middle,
    ...a.slice(a.length - end).map((text) => ({ type: "ctx", text }))
  ];
  const near = all.map(() => false);
  all.forEach((l, i) => {
    if (l.type === "ctx")
      return;
    for (let k = Math.max(0, i - context); k <= Math.min(all.length - 1, i + context); k++)
      near[k] = true;
  });
  const out = [];
  all.forEach((l, i) => {
    if (near[i])
      out.push(l);
    else if (out.length && out.at(-1)?.type !== "gap")
      out.push({ type: "gap", text: "" });
  });
  if (out.at(-1)?.type === "gap")
    out.pop();
  return out;
}
class BkCodeDiff extends LitElement {
  static properties = {
    files: { attribute: false },
    collapsed: { type: Boolean, reflect: true },
    closed: { state: true }
  };
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.files = [];
    this.collapsed = false;
    this.closed = /* @__PURE__ */ new Set();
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
    .empty { padding: var(--bk-space-1-5) var(--bk-space-3); color: var(--bk-text-faint); font-size: var(--bk-text-xs); }
    @media (forced-colors: active) {
      .line.add, .line.del { forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .line.add .sign, .line.del .sign { color: Highlight; }
    }
  `];
  willUpdate(changed) {
    if (changed.has("collapsed") || changed.has("files"))
      this.closed = new Set(this.collapsed ? this.files.map((_, i) => i) : []);
  }
  /** Returns whether file `index` shows its lines. */
  isOpen(index) {
    return !this.closed.has(index);
  }
  toggle(index) {
    const closed = new Set(this.closed);
    const open = closed.has(index);
    if (open)
      closed.delete(index);
    else
      closed.add(index);
    this.closed = closed;
    emitToggle(this, open);
  }
  counts(f) {
    return {
      added: f.added ?? f.lines.filter((l) => l.type === "add").length,
      removed: f.removed ?? f.lines.filter((l) => l.type === "del").length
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
          ${f.kind === "add" || f.kind === "delete" ? html`<span class="kind">${t(f.kind === "add" ? "diffNew" : "diffDeleted")}</span>` : nothing}
          <span class="sr-only">${t("diffCounts", { added, removed })}</span>
          ${added ? html`<span class="add-n" aria-hidden="true">+${added}</span>` : nothing}
          ${removed ? html`<span class="del-n" aria-hidden="true">−${removed}</span>` : nothing}
        </button>
        <div class="lines" part="lines" id=${id} ?hidden=${!open}>
          ${f.lines.length ? f.lines.map((l) => l.type === "gap" ? html`<div class="gap" aria-hidden="true"></div>` : html`<div class="line ${l.type}"><span class="sign" aria-hidden="true">${l.type === "add" ? "+" : l.type === "del" ? "\u2212" : ""}</span><span>${l.type === "ctx" ? nothing : html`<span class="sr-only">${t(l.type === "add" ? "diffAdded" : "diffRemoved")}: </span>`}${l.text || " "}</span></div>`) : html`<div class="empty">${t("diffNoChanges")}</div>`}
        </div>
      </div>`;
    });
  }
}
define("bk-code-diff", BkCodeDiff);
export {
  BkCodeDiff,
  lineDiff
};
//# sourceMappingURL=bk-code-diff.js.map
