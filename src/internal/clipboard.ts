import type { ReactiveController, ReactiveControllerHost } from "lit";

/**
 * Writes `text` to the clipboard. Uses the async Clipboard API; where it is missing or refused
 * (an insecure context, an old browser), it falls back to a hidden `<textarea>` and
 * `document.execCommand("copy")`. Resolves `true` when the text was copied.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Refused (no permission, no focus): try the fallback.
  }
  return copyWithSelection(text);
}

function copyWithSelection(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.style.pointerEvents = "none";
  const active = document.activeElement as HTMLElement | null;
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  active?.focus?.({ preventScroll: true });
  return ok;
}

/**
 * The "copied" state of a copy control: `copy(text)` writes to the clipboard and sets `copied`
 * for `duration` ms (default 2000), then resets it. Re-renders the host on each change.
 *
 *   private clip = new CopyController(this);
 *   render() { return html`<bk-button variant="ghost" icon=${this.clip.copied ? "check" : "copy"} …>`; }
 */
export class CopyController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private timer?: ReturnType<typeof setTimeout>;
  /** True for a short time after a successful copy. */
  copied = false;
  duration: number;

  constructor(host: ReactiveControllerHost, duration = 2000) {
    this.host = host;
    this.duration = duration;
    host.addController(this);
  }

  /** Copies `text`; resolves `true` on success. A failed copy leaves `copied` unchanged. */
  async copy(text: string) {
    const ok = await copyText(text);
    if (!ok) return false;
    this.copied = true;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.copied = false;
      this.host.requestUpdate();
    }, this.duration);
    this.host.requestUpdate();
    return true;
  }

  hostDisconnected() {
    clearTimeout(this.timer);
    this.copied = false;
  }
}
