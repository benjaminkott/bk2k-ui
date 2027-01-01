/**
 * Registers a custom element once. Two copies of the library on one page (or HMR) must not throw,
 * so an existing definition wins. Also makes sure the design tokens are in the document, and that an
 * element renders over the HTML of the server (see `renderOverServerHtml`).
 * In the browser, each call also schedules the check for elements of the library that no code defines.
 */
export declare function define(tag: string, ctor: CustomElementConstructor): void;
/** The tags that showed a warning. Each tag shows one warning (also the warning of internal/late.ts). */
export declare const warnedTags: Set<string>;
/**
 * The tags that a component of the library loads late by itself (internal/late.ts, a loader exists). In a shadow root of
 * the library such a tag stays undefined until its feature is in use: the check shows no warning for it.
 */
export declare const lateTags: Set<string>;
/**
 * Shows a warning for each element of the library in `root` that no code defines, with the first such element. It also looks into the open
 * shadow root of each defined element of the library: a part that a component renders but that did not load. There it
 * skips a tag that the component loads late by itself (`lateTags`): the component loads it when its feature is in use.
 * Internal: define() calls it when the browser is idle. Tests call it directly.
 */
export declare function reportUndefinedElements(root?: Document | ShadowRoot): void;
//# sourceMappingURL=define.d.ts.map