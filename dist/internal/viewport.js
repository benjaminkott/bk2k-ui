let users = 0;
let stop;
function trackKeyboardInset() {
  if (typeof window === "undefined" || !window.visualViewport)
    return () => {
    };
  if (!users++)
    stop = start(window.visualViewport);
  let done = false;
  return () => {
    if (done)
      return;
    done = true;
    if (!--users) {
      stop?.();
      stop = void 0;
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
    const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    if (inset === last)
      return;
    last = inset;
    sheet.replaceSync(`:root { --bk-keyboard-inset: ${inset}px; }`);
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };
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
export {
  trackKeyboardInset
};
//# sourceMappingURL=viewport.js.map
