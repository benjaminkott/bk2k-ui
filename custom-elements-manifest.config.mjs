/**
 * Only the public API goes into the manifest (and so into the docs and Storybook controls):
 * private/protected members and the attributes Lit derives from private `static properties`
 * (internal state) are dropped; members documented as "Read-only" are marked `readonly`, so
 * Storybook shows them without a control.
 */
/**
 * Platform members the analyzer takes for fields (`this.internals.role = …` becomes a `role` field, the same for `aria*`).
 * A component never declares them: they belong to the element.
 */
const PLATFORM = new Set(["role", "ariaOrientation", "ariaHidden"]);
/**
 * Members that are not public API: inherited members a subclass ignores (an icon-only button has no
 * trailing icon), and state that only the hosting list sets (the roving Tab stop of a menu item).
 */
const OMIT = { "bk-icon-button": ["iconEnd", "icon-end"], "bk-menu-item": ["tabStop"], "bk-drawer": ["floating", "resizable", "persistKey", "persist-key", "moveLabel", "move-label", "resizeLabel", "resize-label"] };

const publicApiOnly = () => ({
  name: "bk-public-api-only",
  packageLinkPhase({ customElementsManifest }) {
    for (const mod of customElementsManifest.modules ?? []) {
      for (const decl of mod.declarations ?? []) {
        // The events of an element are the ones of `@fires`. The analyzer also reads events from the code, and there it
        // can take an argument of a constructor for the name (`new ShellAppToggleEvent(region, open)` gives `region`).
        if (decl.events) decl.events = decl.events.filter((e) => e.description);
        if (!decl.members) continue;
        const hidden = new Set(decl.members
          .filter((m) => m.privacy === "private" || m.privacy === "protected" || m.static || m.name.startsWith("#") || m.name.startsWith("_") || PLATFORM.has(m.name) || OMIT[decl.tagName]?.includes(m.name))
          .map((m) => m.name));
        decl.members = decl.members.filter((m) => !hidden.has(m.name));
        if (decl.attributes) decl.attributes = decl.attributes.filter((a) => !hidden.has(a.fieldName ?? a.name) && !OMIT[decl.tagName]?.includes(a.name));
        // A getter without a setter can't be set: document it as read-only (no control).
        for (const m of decl.members) if (m.readonly && !/\bRead-only\b/.test(m.description ?? "")) m.description = `${m.description ?? ""} Read-only.`.trim();
        for (const m of decl.members) if (/\bRead-only\b/.test(m.description ?? "")) m.readonly = true;
        for (const a of decl.attributes ?? []) if (/\bRead-only\b/.test(a.description ?? "")) a.readonly = true;
      }
    }
  },
});

/**
 * Keyboard and accessibility notes from the class JSDoc, for the docs page (.storybook/docs-page.ts):
 *
 *     @keyboard ArrowLeft, ArrowRight - Move to the previous or next tab.
 *     @a11y The tab list is a `tablist`; each tab names its panel with `aria-controls`.
 *
 * `@keyboard <keys> - <action>` becomes a row of `keyboard: [{ keys, action }]`, `@a11y <text>` a
 * paragraph of `a11y: [text]` on the declaration. The analyzer does not keep unknown tags itself.
 */
const keyboardAndA11y = () => ({
  name: "bk-keyboard-a11y",
  analyzePhase({ ts, node, moduleDoc }) {
    if (!ts.isClassDeclaration(node) || !node.name) return;
    const decl = moduleDoc.declarations?.find((d) => d.name === node.name.getText());
    if (!decl) return;
    const text = (comment) => (ts.getTextOfJSDocComment?.(comment) ?? (typeof comment === "string" ? comment : "")).trim();
    for (const tag of ts.getJSDocTags(node)) {
      const name = tag.tagName.getText();
      const body = text(tag.comment).replace(/\s+/g, " ");
      if (!body) continue;
      if (name === "keyboard") {
        const at = body.search(/\s-\s/);
        (decl.keyboard ??= []).push(at < 0 ? { keys: body, action: "" } : { keys: body.slice(0, at).trim(), action: body.slice(at + 3).trim() });
      } else if (name === "a11y") (decl.a11y ??= []).push(body);
    }
  },
});

export default {
  globs: ['src/components/*.ts', 'src/internal/*.ts'],
  exclude: ['src/**/*.stories.ts', 'src/**/*.test.ts'],
  outdir: '.',
  litelement: true,
  plugins: [publicApiOnly(), keyboardAndA11y()],
};
