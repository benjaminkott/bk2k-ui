// Brand marks that Material Symbols does not have: operating systems and the like.
// The library draws them by hand on a 24 grid, in one colour (`currentColor`), so they follow the text and the
// tone like every other icon. The registry always registers them, next to the core set.
const mark = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`;

export const brandIcons = {
  /** Windows: four squares. */
  "windows": mark('<path d="M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z"/>'),
  /** Linux: the penguin, with the belly and the eyes cut out. */
  "linux": mark(
    '<path fill-rule="evenodd" d="M12 3.5c3.9 0 6.6 4 6.6 9s-2.7 8.6-6.6 8.6-6.6-3.6-6.6-8.6 2.7-9 6.6-9Zm0 6.2c-2.2 0-3.9 2.4-3.9 5.4s1.7 4.9 3.9 4.9 3.9-1.9 3.9-4.9-1.7-5.4-3.9-5.4ZM10.2 6.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>'
    + '<path d="M10.4 9.2h3.2L12 11.2z"/>'
    + '<path d="M5.6 20.4c0-.8 1.2-1.4 2.7-1.4s2.7.6 2.7 1.4-1.2 1.4-2.7 1.4-2.7-.6-2.7-1.4Zm7.4 0c0-.8 1.2-1.4 2.7-1.4s2.7.6 2.7 1.4-1.2 1.4-2.7 1.4-2.7-.6-2.7-1.4Z"/>',
  ),
} as const;

export type BrandIconName = keyof typeof brandIcons;
