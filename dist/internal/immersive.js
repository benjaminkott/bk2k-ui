const CLICK_STEPS = [2, 4];
function nextClickZoom(zoom) {
  return CLICK_STEPS.find((s) => zoom < s - 0.01) ?? 0;
}
const OWN_KEYS = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role~=textbox], [role~=searchbox], [role~=combobox], [role~=spinbutton], [role~=slider], [role~=listbox], [role~=menu], [role~=menubar], [role~=radiogroup], [role~=tablist], [role~=tree], [role~=grid], [role~=treegrid]";
function usesKeys(path, stop) {
  for (const node of path) {
    if (node === stop)
      break;
    if (node instanceof Element && (node.matches(OWN_KEYS) || node.isContentEditable))
      return true;
  }
  return false;
}
class DialogKeys {
  scope = null;
  host;
  active;
  onKey;
  constructor(host, active, onKey) {
    this.host = host;
    this.active = active;
    this.onKey = onKey;
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated)
      this.bind();
  }
  hostDisconnected() {
    this.unbind();
  }
  /** Finds the dialog again. Call it in `updated()` when the condition of `active` changes. */
  bind() {
    this.unbind();
    if (!this.active() || !this.host.isConnected)
      return;
    for (let el = this.host; el; el = el.parentElement ?? (el.getRootNode().host ?? null)) {
      if (el !== this.host && (el.localName === "dialog" || el.localName === "bk-dialog" || el.getAttribute("role") === "dialog")) {
        this.scope = el;
        el.addEventListener("keydown", this.handle);
        return;
      }
    }
  }
  unbind() {
    this.scope?.removeEventListener("keydown", this.handle);
    this.scope = null;
  }
  handle = (event) => {
    const e = event;
    if (e.defaultPrevented)
      return;
    const path = e.composedPath();
    if (path.includes(this.host) || usesKeys(path, this.scope))
      return;
    this.onKey(e);
  };
}
export {
  CLICK_STEPS,
  DialogKeys,
  OWN_KEYS,
  nextClickZoom,
  usesKeys
};
//# sourceMappingURL=immersive.js.map
