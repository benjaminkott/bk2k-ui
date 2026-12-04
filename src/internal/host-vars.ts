const sheets = new WeakMap<Element, { sheet: CSSStyleSheet; vars: Map<string, string> }>();

/**
 * Sets private variables on the host of a component without a `style` attribute: a `:host` rule in a stylesheet of its
 * own shadow root. The server HTML and the hydration of a framework then see only the attributes of the app, and a
 * strict CSP allows a constructed stylesheet. Call it in `willUpdate`, `updated` or later (the shadow root exists then).
 * On the server it does nothing. An empty value removes the variable: the host then inherits it.
 */
export function setHostVars(el: HTMLElement, vars: Record<string, string>) {
  const root = el.shadowRoot;
  if (!root || typeof CSSStyleSheet === "undefined") return;
  let entry = sheets.get(el);
  if (!entry) sheets.set(el, (entry = { sheet: new CSSStyleSheet(), vars: new Map() }));
  let changed = false;
  for (const [name, value] of Object.entries(vars)) {
    if (entry.vars.get(name) === value) continue;
    entry.vars.set(name, value);
    changed = true;
  }
  // Checked on every call: Lit sets the sheets of the root when it creates it.
  if (!root.adoptedStyleSheets.includes(entry.sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, entry.sheet];
  if (changed) entry.sheet.replaceSync(`:host { ${[...entry.vars].filter(([, value]) => value).map(([name, value]) => `${name}: ${value};`).join(" ")} }`);
}
