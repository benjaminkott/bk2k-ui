function bind(values, on) {
  return (el) => {
    if (!el)
      return;
    Object.assign(el, values);
    if (!on)
      return;
    const entries = Object.entries(on);
    for (const [type, listener] of entries)
      el.addEventListener(type, listener);
    return () => {
      for (const [type, listener] of entries)
        el.removeEventListener(type, listener);
    };
  };
}
export {
  bind
};
//# sourceMappingURL=bind.js.map
