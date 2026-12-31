import { LitElement } from "lit";

/**
 * The base of each element of the library. It has the two things that depend on the time of an update, so no element
 * writes them itself: which parts must load before the element renders, and when `updateComplete` is complete.
 */
export class BkElement extends LitElement {
  /**
   * The load of the optional parts that the next render needs (`LateLoad.start()`, `lateLoads()`). The element renders
   * after it. Use it for a part that takes room or gets the focus. A part that can appear later loads in `willUpdate`.
   */
  protected renderParts?(): Promise<unknown> | undefined;

  /**
   * What `updateComplete` waits for after the render: a late part, a measurement (`LayoutController.done`), a nested
   * element. When this work asks for another update, `updateComplete` waits for that update too.
   */
  protected settling?(): unknown;

  /** The load of the texts in the language of the element. `LocalizeController` sets it. */
  declare languageLoad?: () => Promise<unknown> | undefined;

  protected override scheduleUpdate(): void | Promise<unknown> {
    const parts = this.renderParts?.(), texts = this.hasUpdated ? undefined : this.languageLoad?.();
    const wait = parts && texts ? Promise.all([parts, texts]) : parts ?? texts;
    return wait ? wait.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }

  protected override getUpdateComplete(): Promise<boolean> {
    return this.settling ? this.settled() : super.getUpdateComplete();
  }

  /** The end of the render alone, for work that is itself a part of `settling`. */
  protected renderDone(): Promise<boolean> {
    return super.getUpdateComplete();
  }

  private async settled(): Promise<boolean> {
    let done: boolean;
    do {
      done = await this.renderDone();
      await this.settling!();
    } while (this.isUpdatePending);
    return done;
  }
}
