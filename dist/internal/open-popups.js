function openPopups(states) {
  const open = /* @__PURE__ */ new Set();
  return {
    capture: true,
    handleEvent(e) {
      if (e.type === "open")
        open.add(e.target);
      else
        open.delete(e.target);
      if (open.size)
        states().add("popup-open");
      else
        states().delete("popup-open");
    }
  };
}
export {
  openPopups
};
//# sourceMappingURL=open-popups.js.map
