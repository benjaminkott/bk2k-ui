import { LitElement } from "lit";
class BkElement extends LitElement {
  scheduleUpdate() {
    const parts = this.renderParts?.(), texts = this.hasUpdated ? void 0 : this.languageLoad?.();
    const wait = parts && texts ? Promise.all([parts, texts]) : parts ?? texts;
    return wait ? wait.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }
  getUpdateComplete() {
    return this.settling ? this.settled() : super.getUpdateComplete();
  }
  /** The end of the render alone, for work that is itself a part of `settling`. */
  renderDone() {
    return super.getUpdateComplete();
  }
  async settled() {
    let done;
    do {
      done = await this.renderDone();
      await this.settling();
    } while (this.isUpdatePending);
    return done;
  }
}
export {
  BkElement
};
//# sourceMappingURL=element.js.map
