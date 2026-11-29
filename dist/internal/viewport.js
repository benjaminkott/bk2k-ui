/**
 * The viewport helper: sets `--bk-keyboard-inset` on `<html>` to the height of the on-screen keyboard (or any
 * other UI that shrinks the visual viewport) over the layout viewport. Regions at the bottom edge (toasts,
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
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
        frame = 0;
        // The part of the layout viewport under the visual one: below its bottom edge.
        const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        root.style.setProperty("--bk-keyboard-inset", `${inset}px`);
    };
    const schedule = () => { frame ||= requestAnimationFrame(update); };
    vv.addEventListener("resize", schedule);
    vv.addEventListener("scroll", schedule);
    update();
    return () => {
        vv.removeEventListener("resize", schedule);
        vv.removeEventListener("scroll", schedule);
        cancelAnimationFrame(frame);
        root.style.removeProperty("--bk-keyboard-inset");
    };
}
//# sourceMappingURL=viewport.js.map