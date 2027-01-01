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
export declare function setHostVars(el: HTMLElement, vars: Record<string, string>): void;
//# sourceMappingURL=host-vars.d.ts.map