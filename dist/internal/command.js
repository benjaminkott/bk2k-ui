let installed = false;
const nativeCommands = () => typeof window !== "undefined" && "CommandEvent" in window;
const synthesised = /* @__PURE__ */ new WeakMap();
function installCommandFallback() {
  if (installed || typeof document === "undefined")
    return;
  installed = true;
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented)
      return;
    const source = e.composedPath().find((n) => n instanceof HTMLElement && !!n.getAttribute("commandfor"));
    if (!source || source.disabled)
      return;
    const target = source.getRootNode().getElementById?.(source.getAttribute("commandfor") ?? "");
    const command = source.getAttribute("command");
    if (!target || !command)
      return;
    if (nativeCommands() && (command.startsWith("--") || !target.localName.includes("-")))
      return;
    const event = new Event("command", { cancelable: true });
    Object.defineProperties(event, { command: { value: command }, source: { value: source } });
    synthesised.set(source, performance.now());
    target.dispatchEvent(event);
  });
}
function commandOf(e) {
  const { command, source } = e;
  const button = source instanceof HTMLElement ? source : null;
  const at = button && e.isTrusted ? synthesised.get(button) : void 0;
  if (at !== void 0 && performance.now() - at < 100)
    return { command: "", source: button };
  return { command: String(command ?? ""), source: button };
}
export {
  commandOf,
  installCommandFallback
};
//# sourceMappingURL=command.js.map
