import type { ReactiveController, ReactiveElement } from "lit";

/** The zoom levels of a click in an `immersive` picture (factors of the fitted size). After the last one, a click fits the picture. */
export const CLICK_STEPS = [2, 4];

/** The zoom of the next click in an `immersive` picture: the next level of `CLICK_STEPS`, else 0 (fit the picture). */
export function nextClickZoom(zoom: number) {
  return CLICK_STEPS.find((s) => zoom < s - 0.01) ?? 0;
}

/** The roles and elements that use the keys themselves: the keys of a surrounding dialog skip them. */
export const OWN_KEYS = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role~=textbox], [role~=searchbox], [role~=combobox], [role~=spinbutton], [role~=slider], [role~=listbox], [role~=menu], [role~=menubar], [role~=radiogroup], [role~=tablist], [role~=tree], [role~=grid], [role~=treegrid]";

/** True when an element on `path` before `stop` uses the key itself (a field or a widget with keys). */
export function usesKeys(path: EventTarget[], stop: EventTarget | null) {
  for (const node of path) {
    if (node === stop) break;
    if (node instanceof Element && (node.matches(OWN_KEYS) || (node as HTMLElement).isContentEditable)) return true;
  }
  return false;
}

/**
 * The keys of a surrounding dialog for an `immersive` element. While `active` is true, the controller listens to
 * `keydown` on the nearest dialog around the host (`<dialog>`, `<bk-dialog>` or `role="dialog"`, also across shadow
 * roots) and passes a key to `onKey`. It skips a key inside the host (the host handles it itself), a key that a
 * handler already used (`preventDefault()`) and a key of a field or a widget that uses the key itself.
 */
export class DialogKeys implements ReactiveController {
  private scope: HTMLElement | null = null;
  private readonly host: ReactiveElement;
  private readonly active: () => boolean;
  private readonly onKey: (e: KeyboardEvent) => void;

  constructor(host: ReactiveElement, active: () => boolean, onKey: (e: KeyboardEvent) => void) {
    this.host = host;
    this.active = active;
    this.onKey = onKey;
    host.addController(this);
  }

  hostConnected() {
    if (this.host.hasUpdated) this.bind();
  }

  hostDisconnected() {
    this.unbind();
  }

  /** Finds the dialog again. Call it in `updated()` when the condition of `active` changes. */
  bind() {
    this.unbind();
    if (!this.active() || !this.host.isConnected) return;
    for (let el: Element | null = this.host; el; el = el.parentElement ?? ((el.getRootNode() as ShadowRoot).host ?? null)) {
      if (el !== this.host && (el.localName === "dialog" || el.localName === "bk-dialog" || el.getAttribute("role") === "dialog")) {
        this.scope = el as HTMLElement;
        el.addEventListener("keydown", this.handle);
        return;
      }
    }
  }

  private unbind() {
    this.scope?.removeEventListener("keydown", this.handle);
    this.scope = null;
  }

  private handle = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.defaultPrevented) return;
    const path = e.composedPath();
    if (path.includes(this.host) || usesKeys(path, this.scope)) return;
    this.onKey(e);
  };
}
