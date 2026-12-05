/**
 * Registers a custom element once. Two copies of the library on one page (or HMR) must not throw,
 * so an existing definition wins. Also makes sure the design tokens are in the document, and that an
 * element renders over the HTML of the server (see `renderOverServerHtml`).
 */
export declare function define(tag: string, ctor: CustomElementConstructor): void;
//# sourceMappingURL=define.d.ts.map