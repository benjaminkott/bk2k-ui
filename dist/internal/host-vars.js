import { supportsAdoptingStyleSheets } from "lit";
const entries = new WeakMap();
/**
 * Sets private variables on the host of a component without a `style` attribute: a `:host` rule in a stylesheet of its
 * own shadow root. The server HTML and the hydration of a framework then see only the attributes of the app, and a
 * strict CSP allows a constructed stylesheet. Call it in `willUpdate`, `updated` or later (the shadow root exists then).
 * On the server it does nothing. An empty value removes the variable: the host then inherits it.
 *
 * The rule goes where Lit puts the styles of the component. Lit adopts constructed sheets where it can. With a ShadyCSS
 * polyfill on the page (Storybook sets one), Lit writes `<style>` elements, and the rule is a `<style>` element too.
 * The pseudo-states addon of Storybook rewrites only the adopted sheets of a root that has some. An adopted sheet
 * hides the `<style>` elements of the component from the addon, and the simulated states then show nothing.
 */
export function setHostVars(el, vars) {
    const root = el.shadowRoot;
    if (!root || typeof CSSStyleSheet === "undefined")
        return;
    let entry = entries.get(el);
    if (!entry)
        entries.set(el, (entry = { vars: new Map() }));
    let changed = false;
    for (const [name, value] of Object.entries(vars)) {
        if (entry.vars.get(name) === value)
            continue;
        entry.vars.set(name, value);
        changed = true;
    }
    // A higher specificity than the plain :host rules of the component: the values win whatever the order of the
    // stylesheets (Storybook writes the styles of Lit as <style> elements, and their order is not fixed).
    const rule = () => `:host(:not(#_)) { ${[...entry.vars].filter(([, value]) => value).map(([name, value]) => `${name}: ${value};`).join(" ")} }`;
    if (supportsAdoptingStyleSheets) {
        entry.sheet ??= new CSSStyleSheet();
        // Checked on every call: Lit sets the sheets of the root when it creates it.
        if (!root.adoptedStyleSheets.includes(entry.sheet))
            root.adoptedStyleSheets = [...root.adoptedStyleSheets, entry.sheet];
        if (changed)
            entry.sheet.replaceSync(rule());
        return;
    }
    if (!entry.style) {
        entry.style = document.createElement("style");
        const nonce = globalThis.litNonce;
        if (nonce !== undefined)
            entry.style.setAttribute("nonce", nonce);
    }
    if (entry.style.parentNode !== root) {
        // After the `<style>` elements of Lit (the first children of the root), so the rule wins over a default of the
        // component, as an adopted sheet does. Before the content: Lit removes its content when a template changes.
        let next = root.firstChild;
        while (next instanceof HTMLStyleElement)
            next = next.nextSibling;
        root.insertBefore(entry.style, next);
    }
    if (changed || !entry.style.textContent)
        entry.style.textContent = rule();
}
//# sourceMappingURL=host-vars.js.map