/**
 * The plain text of a heading: the text of the elements in the `heading` slot, else the `heading`
 * attribute. The slot wins, as in the rendering. The function reads the light DOM, so it works before
 * the first render. On the server it returns the attribute.
 */
export declare function headingText(host: HTMLElement & {
    heading: string;
}): string;
//# sourceMappingURL=heading-text.d.ts.map