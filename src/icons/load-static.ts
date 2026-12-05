// The icon loaders in a bundle with the condition `bk-static`: none. The app imports each icon that its markup names
// (`import "@bk2k/ui/icons/home.js"`). <bk-icon> shows a warning for a name without an import.
/** No loaders: see load.ts. */
export const iconLoaders: Readonly<Record<string, () => Promise<unknown>>> = {};
