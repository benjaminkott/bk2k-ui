/**
 * The viewport helper: sets `--bk-keyboard-inset` on `<html>` to the height of the on-screen keyboard (or any
 * other UI that shrinks the visual viewport) over the layout viewport. A `:root` rule in a stylesheet of the document
 * holds the value, so `<html>` gets no `style` attribute that the hydration of a framework could see. Regions at the bottom edge (toasts,
 * composer, sheet footers, action bar) lift by it: `bottom: calc(var(--space) + var(--bk-keyboard-inset))`.
 *
 * Without a `visualViewport` the token stays 0. Every user calls `trackKeyboardInset()` and later the function it
 * returns; the listeners exist while at least one user is there.
 */
let users = 0;
let stop;
export function trackKeyboardInset() {
    if (typeof window === "undefined" || !window.visualViewport)
        return () => { };
    if (!users++)
        stop = start(window.visualViewport);
    let done = false;
    return () => {
        if (done)
            return;
        done = true;
        if (!--users) {
            stop?.();
            stop = undefined;
        }
    };
}
function start(vv) {
    const sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    let frame = 0;
    let last = -1;
    const update = () => {
        frame = 0;
        // The part of the layout viewport under the visual one: below its bottom edge.
        const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        if (inset === last)
            return;
        last = inset;
        sheet.replaceSync(`:root { --bk-keyboard-inset: ${inset}px; }`);
    };
    const schedule = () => { frame ||= requestAnimationFrame(update); };
    vv.addEventListener("resize", schedule);
    vv.addEventListener("scroll", schedule);
    update();
    return () => {
        vv.removeEventListener("resize", schedule);
        vv.removeEventListener("scroll", schedule);
        cancelAnimationFrame(frame);
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
    };
}
//# sourceMappingURL=viewport.js.map