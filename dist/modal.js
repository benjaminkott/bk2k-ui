import { topModal, watchModals } from "./internal/announcer.js";
function isModalOpen() {
  return typeof document !== "undefined" && topModal() !== void 0;
}
function onModalChange(listener) {
  let open = isModalOpen();
  return watchModals(() => {
    const now = isModalOpen();
    if (now === open)
      return;
    open = now;
    listener(now);
  });
}
export {
  isModalOpen,
  onModalChange
};
//# sourceMappingURL=modal.js.map
