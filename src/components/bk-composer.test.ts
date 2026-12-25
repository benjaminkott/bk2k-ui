import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-composer.js";
import type { BkComposer, ComposerDictateDetail, ComposerSendDetail } from "./bk-composer.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkComposer> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector("bk-composer")!;
}
const field = (el: BkComposer) => el.shadowRoot!.querySelector("textarea")!;
const button = (el: BkComposer, cls: string) => el.shadowRoot!.querySelector<HTMLElement & { disabled: boolean }>(`.${cls}`);
const sends = (el: BkComposer) => {
  const got: string[] = [];
  el.addEventListener("send", (e) => got.push((e as CustomEvent<ComposerSendDetail>).detail.value));
  return got;
};

afterEach(() => (document.body.innerHTML = ""));

describe("bk-composer", () => {
  it("Enter sends the trimmed text and empties the field; Shift+Enter adds a line", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    const got = sends(el);
    await userEvent.click(field(el));
    await userEvent.keyboard("Hello{Shift>}{Enter}{/Shift}world  ");
    expect(el.value).toBe("Hello\nworld  ");
    expect(got).toEqual([]);
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(got).toEqual(["Hello\nworld"]);
    expect(el.value).toBe("");
    expect(field(el).value).toBe("");
    expect(deepActiveElement()).toBe(field(el));
  });

  it("send-on=mod-enter: Enter is a new line, Ctrl+Enter sends", async () => {
    const el = await mount(`<bk-composer send-on="mod-enter"></bk-composer>`);
    const got = sends(el);
    await userEvent.click(field(el));
    await userEvent.keyboard("a{Enter}b");
    expect(el.value).toBe("a\nb");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await el.updateComplete;
    expect(got).toEqual(["a\nb"]);
    expect(el.value).toBe("");
  });

  it("a cancelled send keeps the text; empty text sends nothing", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    const got = sends(el);
    el.addEventListener("send", (e) => e.preventDefault(), { once: true });
    await userEvent.click(field(el));
    await userEvent.keyboard("   {Enter}");
    expect(got).toEqual([]);
    el.value = "Keep me";
    await el.updateComplete;
    expect(el.send()).toBe(false);
    expect(got).toEqual(["Keep me"]);
    expect(el.value).toBe("Keep me");
  });

  it("the send button is disabled while empty, sends on click and returns focus to the field", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    const got = sends(el);
    const send = button(el, "send")!;
    expect(send.disabled).toBe(true);
    expect(send.getAttribute("label")).toBe("Send");
    await userEvent.click(field(el));
    await userEvent.keyboard("Hi");
    await el.updateComplete;
    expect(send.disabled).toBe(false);
    send.shadowRoot!.querySelector("button")!.click();
    await el.updateComplete;
    expect(got).toEqual(["Hi"]);
    expect(send.disabled).toBe(true);
    expect(deepActiveElement()).toBe(field(el));
  });

  it("the above slot is a strip of the box: edge to edge, its own surface, the field on it with its corners; no content, no strip", async () => {
    const el = await mount(`<bk-composer><span slot="above">Runs the tests</span></bk-composer>`);
    const box = el.shadowRoot!.querySelector<HTMLElement>(".box")!;
    const strip = el.shadowRoot!.querySelector<HTMLElement>(".above")!;
    const [b, s] = [box.getBoundingClientRect(), strip.getBoundingClientRect()];
    const line = parseFloat(getComputedStyle(box).borderTopWidth);
    expect([s.left - b.left, s.top - b.top, b.right - s.right].map((n) => Math.round(n * 10) / 10)).toEqual([line, line, line]);
    expect(s.bottom).toBeLessThanOrEqual(field(el).getBoundingClientRect().top);
    const style = getComputedStyle(strip);
    expect(style.backgroundColor).not.toBe(getComputedStyle(box).backgroundColor);
    expect(parseFloat(style.borderTopLeftRadius)).toBe(parseFloat(getComputedStyle(box).borderTopLeftRadius) - line);
    // The field lies on the strip like a card: a cap with the surface, the border and the top corners of the box.
    const cap = getComputedStyle(strip, "::after");
    expect(cap.backgroundColor).toBe(getComputedStyle(box).backgroundColor);
    expect(cap.borderTopLeftRadius).toBe(getComputedStyle(box).borderTopLeftRadius);
    expect([cap.borderTopWidth, cap.borderTopColor]).toEqual([getComputedStyle(box).borderTopWidth, getComputedStyle(box).borderTopColor]);
    field(el).focus();
    await settle();
    await new Promise((r) => setTimeout(r, 250));
    expect(getComputedStyle(strip, "::after").borderTopColor).toBe(getComputedStyle(box).borderTopColor);
    field(el).blur();
    // A press on the strip is not a press on the box: the field does not take the focus from a control in it.
    strip.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(deepActiveElement()).not.toBe(field(el));
    const plain = await mount(`<bk-composer></bk-composer>`);
    expect(getComputedStyle(plain.shadowRoot!.querySelector(".above")!).display).toBe("none");
  });

  it("dictation adds a microphone button that fires dictate; without it there is none", async () => {
    expect(button(await mount(`<bk-composer></bk-composer>`), "dictate")).toBeNull();
    document.body.innerHTML = "";
    const el = await mount(`<bk-composer dictation="ready" lang="de"></bk-composer>`);
    const got: boolean[] = [];
    el.addEventListener("dictate", (e) => got.push((e as CustomEvent<ComposerDictateDetail>).detail.active));
    expect(button(el, "dictate")!.getAttribute("label")).toBe("Diktieren");
    expect(el.shadowRoot!.querySelector(".waveform")).toBeNull();
    await userEvent.click(button(el, "dictate")!);
    expect(deepActiveElement()).toBe(field(el));
    el.dictation = "recording";
    await el.updateComplete;
    expect(button(el, "dictate")!.getAttribute("label")).toBe("Diktat beenden");
    // A native click: the locator of userEvent looks for the button by the name that it had before.
    button(el, "dictate")!.click();
    expect(got).toEqual([true, false]);
  });

  it("a recording shows italic text and the levels, hides the end slot and the stop button, and sends without text", async () => {
    const el = await mount(`<bk-composer dictation="recording" busy><button slot="end">Model</button></bk-composer>`);
    const got = sends(el);
    el.levels = [0, 0.5, 2];
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll<HTMLElement>(".waveform i")].map((bar) => bar.style.height)).toEqual(["0%", "40%", "80%"]);
    expect(getComputedStyle(field(el)).fontStyle).toBe("italic");
    expect(el.querySelector("button")!.getClientRects().length).toBe(0);
    expect(button(el, "stop")).toBeNull();
    expect(button(el, "send")!.disabled).toBe(false);
    await userEvent.click(field(el));
    await userEvent.keyboard("{Enter}");
    expect(got).toEqual([""]);
    el.dictation = "ready";
    await el.updateComplete;
    expect(getComputedStyle(field(el)).fontStyle).toBe("normal");
    expect(el.querySelector("button")!.getClientRects().length).toBe(1);
    expect(button(el, "stop")).not.toBeNull();
  });

  it("a finishing dictation does not send or stop a second time", async () => {
    const el = await mount(`<bk-composer dictation="finishing" value="Hello"></bk-composer>`);
    const got = sends(el);
    expect(button(el, "dictate")!.disabled).toBe(true);
    await userEvent.click(field(el));
    await userEvent.keyboard("{Enter}");
    expect(got).toEqual([]);
  });

  it("new dictated text leaves the caret where the user set it, and follows a caret at the end", async () => {
    const el = await mount(`<bk-composer dictation="recording" value="one two"></bk-composer>`);
    const say = async (value: string) => {
      el.value = value;
      await el.updateComplete;
    };
    el.focus();
    el.setSelectionRange(3, 3);
    await say("one two three");
    expect([el.selectionStart, el.selectionEnd]).toEqual([3, 3]);
    el.setSelectionRange(13, 13);
    await say("one two three four");
    expect(el.selectionStart).toBe(18);
    // The last words can come together with the end of the dictation.
    el.setSelectionRange(4, 7);
    el.dictation = "ready";
    await say("one two three four five");
    expect([el.selectionStart, el.selectionEnd]).toEqual([4, 7]);
  });

  it("a long dictation keeps the newest words in view, unless the user scrolled up", async () => {
    const el = await mount(`<bk-composer dictation="recording" max-rows="3"></bk-composer>`);
    const say = async (lines: number) => {
      el.value = Array(lines).fill("A line").join("\n");
      await el.updateComplete;
    };
    for (let i = 1; i < 9; i++) await say(i);
    const { scrollHeight, clientHeight } = field(el);
    expect(scrollHeight).toBeGreaterThan(clientHeight);
    expect(field(el).scrollTop).toBeGreaterThan(scrollHeight - clientHeight - 2);
    field(el).scrollTop = 0;
    await say(10);
    expect(field(el).scrollTop).toBe(0);
    // The next recording goes on at the end.
    el.dictation = "ready";
    await el.updateComplete;
    expect(field(el).scrollTop).toBe(0);
    el.dictation = "recording";
    await say(11);
    expect(field(el).scrollTop).toBeGreaterThan(field(el).scrollHeight - field(el).clientHeight - 2);
  });

  it("the history does not replace dictated text", async () => {
    const el = await mount(`<bk-composer history dictation="ready"></bk-composer>`);
    el.value = "old";
    el.send();
    el.dictation = "recording";
    el.value = "spoken";
    await el.updateComplete;
    await userEvent.click(field(el));
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("spoken");
  });

  it("levels without a usable number draw the lowest bar", async () => {
    const el = await mount(`<bk-composer dictation="recording"></bk-composer>`);
    el.levels = [NaN, -1, 0.5];
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll<HTMLElement>(".waveform i")].map((bar) => bar.style.height)).toEqual(["0%", "0%", "40%"]);
    el.levels = undefined as unknown as number[];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".waveform i").length).toBe(0);
  });

  it("a recording moves the focus to the field when it hides the focused control", async () => {
    const el = await mount(`<bk-composer dictation="ready" busy><button slot="end">Model</button></bk-composer>`);
    for (const control of [el.querySelector("button")!, button(el, "stop")!]) {
      control.focus();
      el.dictation = "recording";
      await el.updateComplete;
      expect(deepActiveElement()).toBe(field(el));
      el.dictation = "ready";
      await el.updateComplete;
    }
  });

  it("in a narrow box the toolbar wraps and stays in the box, and the waveform keeps its width", async () => {
    const el = await mount(`<div style="width: 200px"><bk-composer dictation="ready" busy cancelable>
      <button slot="start" style="width: 90px">Attach</button><button slot="end" style="width: 100px">Model</button></bk-composer></div>`);
    const box = el.shadowRoot!.querySelector(".box")!.getBoundingClientRect();
    for (const dictation of ["ready", "recording"] as const) {
      el.dictation = dictation;
      await el.updateComplete;
      for (const cls of ["dictate", "cancel", "send"]) {
        const r = button(el, cls)!.getBoundingClientRect();
        expect(r.left).toBeGreaterThanOrEqual(box.left);
        expect(r.right).toBeLessThanOrEqual(box.right);
      }
    }
    expect(el.shadowRoot!.querySelector(".waveform")!.clientWidth).toBeGreaterThanOrEqual(56);
  });

  it("busy shows a stop button that fires stop; it goes away when not busy", async () => {
    const el = await mount(`<bk-composer busy lang="de"></bk-composer>`);
    let stopped = 0;
    document.body.addEventListener("stop", () => stopped++);
    const stop = button(el, "stop")!;
    expect(stop.getAttribute("label")).toBe("Stoppen");
    stop.shadowRoot!.querySelector("button")!.click();
    expect(stopped).toBe(1);
    el.busy = false;
    await el.updateComplete;
    expect(button(el, "stop")).toBeNull();
  });

  it("disabled: nothing sends, also from a disabled fieldset", async () => {
    const el = await mount(`<form><fieldset disabled><bk-composer name="msg" value="x"></bk-composer></fieldset></form>`);
    const got = sends(el);
    await el.updateComplete;
    expect(field(el).disabled).toBe(true);
    expect(el.send()).toBe(false);
    expect(got).toEqual([]);
  });

  it("takes part in a form: value under its name, reset restores the default", async () => {
    const el = await mount(`<form><bk-composer name="msg" value="Draft"></bk-composer></form>`);
    const form = el.closest("form")!;
    expect(new FormData(form).get("msg")).toBe("Draft");
    el.value = "Changed";
    await el.updateComplete;
    expect(new FormData(form).get("msg")).toBe("Changed");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("Draft");
  });

  it("names the field: label attribute, else i18n", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    expect(field(el).getAttribute("aria-label")).toBe("Message");
    el.label = "Reply to Ada";
    await el.updateComplete;
    expect(field(el).getAttribute("aria-label")).toBe("Reply to Ada");
  });

  it("grows with the content up to max-rows", async () => {
    const el = await mount(`<bk-composer max-rows="3"></bk-composer>`);
    const h1 = field(el).getBoundingClientRect().height;
    el.value = "1\n2";
    await el.updateComplete;
    const h2 = field(el).getBoundingClientRect().height;
    expect(h2).toBeGreaterThan(h1);
    el.value = "1\n2\n3\n4\n5\n6\n7";
    await el.updateComplete;
    const h3 = field(el).getBoundingClientRect().height;
    el.value = "1\n2\n3\n4\n5\n6\n7\n8\n9\n10";
    await el.updateComplete;
    expect(field(el).getBoundingClientRect().height).toBe(h3);
  });
});

describe("bk-composer completion and attachments", () => {
  const COMMANDS = [
    { value: "/review", label: "/review", description: "Review the changes", group: "Commands" },
    { value: "/resume", label: "/resume", description: "Continue a conversation", group: "Commands" },
    { value: "/clear", label: "/clear", group: "Commands" },
  ];
  async function withCompletions() {
    const el = await mount(`<bk-composer triggers="/@"></bk-composer>`);
    const asked: string[] = [];
    el.completions = ({ trigger, query, start }) => {
      asked.push(`${trigger}${query}@${start}`);
      return trigger === "/" && start === 0 ? COMMANDS.filter((c) => c.value.startsWith(`/${query}`)) : [];
    };
    return { el, asked };
  }
  const popup = (el: BkComposer) => el.shadowRoot!.querySelector<HTMLElement>(".completions")!;
  const options = (el: BkComposer) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".completions [role=option]")];

  it("typing a trigger at the start of a word shows the completions; the field keeps focus", async () => {
    const { el, asked } = await withCompletions();
    await userEvent.click(field(el));
    await userEvent.keyboard("/re");
    await el.updateComplete;
    expect(asked.at(-1)).toBe("/re@0");
    expect(popup(el).matches(":popover-open")).toBe(true);
    expect(options(el).map((o) => o.querySelector(".label")!.textContent)).toEqual(["/review", "/resume"]);
    expect(deepActiveElement()).toBe(field(el));
    expect(field(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
    await userEvent.keyboard("{ArrowDown}");
    await el.updateComplete;
    expect(field(el).getAttribute("aria-activedescendant")).toBe(options(el)[1].id);
    // A space ends the word: no completion.
    await userEvent.keyboard(" ");
    await el.updateComplete;
    expect(popup(el).matches(":popover-open")).toBe(false);
  });

  it("says that the field has a popup and announces how many suggestions show", async () => {
    const { el } = await withCompletions();
    expect(field(el).getAttribute("aria-haspopup")).toBe("listbox");
    expect(field(el).hasAttribute("role")).toBe(false);
    await userEvent.click(field(el));
    await userEvent.keyboard("/re");
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 80));
    expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("2 results");
  });

  it("Enter chooses: the value replaces the typed word, nothing is sent", async () => {
    const { el } = await withCompletions();
    const got = sends(el);
    const completed: string[] = [];
    el.addEventListener("complete", (e) => completed.push((e as CustomEvent).detail.option.value));
    await userEvent.click(field(el));
    await userEvent.keyboard("/res");
    await el.updateComplete;
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(completed).toEqual(["/resume"]);
    expect(got).toEqual([]);
    expect(el.value).toBe("/resume ");
    expect(popup(el).matches(":popover-open")).toBe(false);
    // Now Enter sends.
    await userEvent.keyboard("{Enter}");
    expect(got).toEqual(["/resume"]);
  });

  it("Enter sends a command that is typed out; Tab still completes it", async () => {
    const { el } = await withCompletions();
    const got = sends(el);
    await userEvent.click(field(el));
    await userEvent.keyboard("/clear");
    await el.updateComplete;
    expect(popup(el).matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Tab}");
    await el.updateComplete;
    expect(el.value).toBe("/clear ");
    expect(got).toEqual([]);
    el.value = "";
    await el.updateComplete;
    await userEvent.keyboard("/clear");
    await el.updateComplete;
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(got).toEqual(["/clear"]);
    expect(popup(el).matches(":popover-open")).toBe(false);
  });

  it("option rows show meta text, a badge and a status dot", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    el.completions = () => [{ value: "@fix-login", label: "fix-login", meta: "Assistant · web", badge: "session", status: "attention" }];
    await userEvent.click(field(el));
    await userEvent.keyboard("@f");
    await el.updateComplete;
    const row = options(el)[0];
    expect(row.querySelector(".meta")!.textContent).toBe("Assistant · web");
    expect(row.querySelector(".badge")!.textContent).toBe("session");
    expect(getComputedStyle(row.querySelector(".status")!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("a cancelled complete keeps the text; Esc closes without closing anything around", async () => {
    const { el } = await withCompletions();
    el.addEventListener("complete", (e) => e.preventDefault());
    let escaped = false;
    document.body.addEventListener("keydown", (e) => { if (e.key === "Escape") escaped = true; });
    await userEvent.click(field(el));
    await userEvent.keyboard("/cl");
    await el.updateComplete;
    await userEvent.keyboard("{Tab}");
    await el.updateComplete;
    expect(el.value).toBe("/cl");
    await userEvent.keyboard("{Backspace}l");
    await el.updateComplete;
    expect(popup(el).matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(popup(el).matches(":popover-open")).toBe(false);
    expect(escaped).toBe(false);
  });

  it("a click on an option chooses it; a late answer of an earlier query is dropped", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    let release!: () => void;
    el.completions = ({ query }) => query === "a"
      ? new Promise((r) => (release = () => r([{ value: "@stale", label: "stale" }])))
      : [{ value: "@ab.ts", label: "ab.ts" }];
    await userEvent.click(field(el));
    await userEvent.keyboard("see @a");
    await userEvent.keyboard("b");
    await el.updateComplete;
    release();
    await settle();
    await el.updateComplete;
    expect(options(el).map((o) => o.textContent!.trim())).toEqual(["ab.ts"]);
    options(el)[0].click();
    await el.updateComplete;
    expect(el.value).toBe("see @ab.ts ");
  });

  it("the arrow keys keep the active option in view in a long list", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    el.completions = () => Array.from({ length: 40 }, (_, i) => ({ value: `@person-${i}`, label: `Person ${i}` }));
    await userEvent.click(field(el));
    await userEvent.keyboard("@");
    await el.updateComplete;
    for (let i = 0; i < 30; i++) await userEvent.keyboard("{ArrowDown}");
    await el.updateComplete;
    const list = popup(el).getBoundingClientRect();
    const row = popup(el).querySelector(".active")!.getBoundingClientRect();
    expect(popup(el).scrollHeight).toBeGreaterThan(popup(el).clientHeight);
    expect(row.top).toBeGreaterThanOrEqual(list.top - 1);
    expect(row.bottom).toBeLessThanOrEqual(list.bottom + 1);
  });

  it("inline: the completions show in the box under the field, and the box grows with them", async () => {
    const el = await mount(`<bk-composer triggers="/@" inline></bk-composer>`);
    el.completions = ({ query }) => COMMANDS.filter((c) => c.value.startsWith(`/${query}`));
    await el.updateComplete;
    const box = el.shadowRoot!.querySelector<HTMLElement>(".box")!;
    const list = popup(el);
    expect(list.hasAttribute("popover")).toBe(false);
    expect(list.parentElement).toBe(box);
    expect(list.hidden).toBe(true);
    expect(field(el).getAttribute("aria-controls")).toBe(list.id);
    const rest = box.offsetHeight;
    await userEvent.click(field(el));
    await userEvent.keyboard("/re");
    await el.updateComplete;
    expect(list.hidden).toBe(false);
    expect(box.offsetHeight).toBeGreaterThan(rest);
    // In the flow: under the field, inside the box.
    expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(field(el).getBoundingClientRect().bottom);
    expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.getBoundingClientRect().bottom);
    expect(deepActiveElement()).toBe(field(el));
    expect(field(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
    // A click on a row chooses it and keeps the focus in the field.
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(el.value).toBe("/resume ");
    expect(list.hidden).toBe(true);
    expect(box.offsetHeight).toBe(rest);
    expect(deepActiveElement()).toBe(field(el));
  });

  it("inline can change while the composer lives: the popup comes back", async () => {
    const { el } = await withCompletions();
    el.inline = true;
    await el.updateComplete;
    expect(popup(el).hasAttribute("popover")).toBe(false);
    el.inline = false;
    await el.updateComplete;
    await userEvent.click(field(el));
    await userEvent.keyboard("/re");
    await el.updateComplete;
    expect(popup(el).matches(":popover-open")).toBe(true);
  });

  it("sending: the send button shows a spinner and nothing sends a second time", async () => {
    const el = await mount(`<bk-composer value="Looks good"></bk-composer>`);
    const got = sends(el);
    el.addEventListener("send", (e) => { e.preventDefault(); el.sending = true; });
    await userEvent.click(field(el));
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(got).toEqual(["Looks good"]);
    expect(el.value).toBe("Looks good");
    const send = button(el, "send") as HTMLElement & { loading: boolean; disabled: boolean };
    expect(send.loading).toBe(true);
    expect(send.disabled).toBe(false);
    await userEvent.keyboard("{Enter}");
    send.click();
    expect(el.send()).toBe(false);
    expect(got).toEqual(["Looks good"]);
    // The text can still change while the app saves.
    await userEvent.keyboard("!");
    expect(el.value).toBe("Looks good!");
    // Saved: the app empties the field. The spinner shows until `sending` ends, also on the empty field.
    el.value = "";
    await el.updateComplete;
    expect(send.loading).toBe(true);
    expect(send.disabled).toBe(false);
    el.sending = false;
    await el.updateComplete;
    expect(send.loading).toBe(false);
    expect(send.disabled).toBe(true);
  });

  it("maxlength: the field takes no more characters, and a completion is cut at the limit", async () => {
    const { el } = await withCompletions();
    el.maxlength = 6;
    await el.updateComplete;
    expect(field(el).maxLength).toBe(6);
    await userEvent.click(field(el));
    await userEvent.keyboard("/res");
    await el.updateComplete;
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("/resum");
    await userEvent.keyboard("abc");
    expect(el.value).toBe("/resum");
    el.maxlength = undefined;
    await el.updateComplete;
    expect(field(el).hasAttribute("maxlength")).toBe(false);
  });

  it("pasted or dropped files fire attach", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    const got: string[] = [];
    el.addEventListener("attach", (e) => got.push(...(e as CustomEvent).detail.files.map((f: File) => f.name)));
    const data = new DataTransfer();
    data.items.add(new File(["x"], "shot.png", { type: "image/png" }));
    const paste = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true, composed: true });
    field(el).dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    const box = el.shadowRoot!.querySelector<HTMLElement>(".box")!;
    const over = new DragEvent("dragover", { dataTransfer: data, bubbles: true, cancelable: true });
    box.dispatchEvent(over);
    await el.updateComplete;
    expect(over.defaultPrevented).toBe(true);
    expect(box.classList.contains("dropping")).toBe(true);
    box.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
    await el.updateComplete;
    expect(box.classList.contains("dropping")).toBe(false);
    expect(got).toEqual(["shot.png", "shot.png"]);
  });

  it("a paste with files and text pastes the text too", async () => {
    const el = await mount(`<bk-composer></bk-composer>`);
    const data = new DataTransfer();
    data.items.add(new File(["x"], "shot.png", { type: "image/png" }));
    data.setData("text/plain", "shot.png");
    const paste = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true, composed: true });
    field(el).dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(false);
  });

  it("attached: sends without text, the send button is on", async () => {
    const el = await mount(`<bk-composer attached></bk-composer>`);
    const got = sends(el);
    expect(button(el, "send")!.disabled).toBe(false);
    await userEvent.click(field(el));
    await userEvent.keyboard("{Enter}");
    expect(got).toEqual([""]);
    el.attached = false;
    await el.updateComplete;
    expect(button(el, "send")!.disabled).toBe(true);
    expect(el.send()).toBe(false);
  });

  it("optional: sends without text, the send button is on", async () => {
    const el = await mount(`<bk-composer optional></bk-composer>`);
    const got = sends(el);
    expect(button(el, "send")!.disabled).toBe(false);
    await userEvent.click(field(el));
    await userEvent.keyboard("{Enter}");
    expect(got).toEqual([""]);
  });

  it("selection works as on a textarea", async () => {
    const el = await mount(`<bk-composer value="hello world"></bk-composer>`);
    el.setSelectionRange(6, 11);
    expect([el.selectionStart, el.selectionEnd]).toEqual([6, 11]);
    el.select();
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, 11]);
  });

  it("the toolbar is a size container: a collapse button shows only its icon in a narrow box", async () => {
    const el = await mount(`<bk-composer style="width: 320px"><bk-button slot="start" icon="add" collapse="sm">Attach files</bk-button></bk-composer>`);
    const toolbar = el.shadowRoot!.querySelector<HTMLElement>(".toolbar")!;
    expect(getComputedStyle(toolbar).containerType).toBe("inline-size");
    const btn = el.querySelector("bk-button")!;
    await btn.updateComplete;
    expect(btn.getBoundingClientRect().width).toBeLessThan(60);
  });
});

describe("bk-composer tokens and history", () => {
  const people = [{ value: "@mina", label: "Mina Okafor", token: true }];

  it("a token completion is one unit: Backspace removes it whole; send lists the tokens in order", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    el.completions = () => people;
    const got: ComposerSendDetail[] = [];
    el.addEventListener("send", (e) => got.push((e as CustomEvent<ComposerSendDetail>).detail));
    await userEvent.click(field(el));
    await userEvent.keyboard("Ask @mi");
    await el.updateComplete;
    await settle();
    await el.updateComplete;
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("Ask @mina ");
    expect(el.tokens).toEqual([{ trigger: "@", value: "@mina", label: "Mina Okafor", start: 4, end: 9 }]);
    expect(el.shadowRoot!.querySelector("[part=token]")!.textContent).toBe("@mina");
    await userEvent.keyboard("{Backspace}{Backspace}");
    await el.updateComplete;
    expect(el.value).toBe("Ask ");
    expect(el.tokens).toEqual([]);
    await userEvent.keyboard("@mi");
    await el.updateComplete;
    await settle();
    await el.updateComplete;
    await userEvent.keyboard("{Enter}about it{Enter}");
    await el.updateComplete;
    expect(got.at(-1)).toEqual({ value: "Ask @mina about it", tokens: [{ trigger: "@", value: "@mina", label: "Mina Okafor", start: 4, end: 9 }] });
  });

  it("ArrowLeft steps over a token", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    el.completions = () => people;
    await userEvent.click(field(el));
    await userEvent.keyboard("@mi");
    await el.updateComplete;
    await settle();
    await el.updateComplete;
    await userEvent.keyboard("{Enter}{ArrowLeft}{ArrowLeft}");
    expect(field(el).selectionStart).toBe(0);
  });

  it("Up and Down walk the history and restore the draft", async () => {
    const el = await mount(`<bk-composer history></bk-composer>`);
    await userEvent.click(field(el));
    await userEvent.keyboard("one{Enter}two{Enter}dra");
    await userEvent.keyboard("{Home}{ArrowUp}");
    expect(el.value).toBe("two");
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("one");
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("one");
    await userEvent.keyboard("{ArrowDown}");
    expect(el.value).toBe("two");
    await userEvent.keyboard("{ArrowDown}");
    expect(el.value).toBe("dra");
    await userEvent.keyboard("{ArrowUp}{Escape}");
    expect(el.value).toBe("dra");
  });
});

describe("bk-composer: a box for one task (edit, answer)", () => {
  it("autofocus focuses the field on the first render with the caret at the end, and again when it connects again", async () => {
    const el = await mount(`<button>Before</button><bk-composer autofocus value="Fix the typo"></bk-composer>`);
    expect(deepActiveElement()).toBe(field(el));
    expect(field(el).selectionStart).toBe("Fix the typo".length);
    const before = document.querySelector("button")!;
    before.focus();
    const parent = el.parentElement!;
    el.remove();
    parent.append(el);
    await el.updateComplete;
    await settle();
    expect(deepActiveElement()).toBe(field(el));
  });

  it("autofocus: a composer that the app inserts later gets the focus; without it, the focus stays", async () => {
    const host = await mount(`<bk-composer></bk-composer>`);
    expect(deepActiveElement()).not.toBe(field(host));
    const reply = document.createElement("bk-composer");
    reply.autofocus = true;
    document.body.append(reply);
    await reply.updateComplete;
    expect(deepActiveElement()).toBe(field(reply));
  });

  it("cancelable: Esc and the Cancel button fire cancel; it does not bubble; the text stays", async () => {
    const el = await mount(`<bk-composer cancelable value="Draft"></bk-composer>`);
    const got: Event[] = [];
    let bubbled = 0;
    el.addEventListener("cancel", (e) => got.push(e));
    document.body.addEventListener("cancel", () => bubbled++, true);
    document.body.addEventListener("cancel", () => bubbled++);
    const cancel = button(el, "cancel")!;
    expect(cancel.textContent!.trim()).toBe("Cancel");
    await userEvent.click(field(el));
    await userEvent.keyboard("{Escape}");
    cancel.click();
    expect(got).toHaveLength(2);
    expect(got.every((e) => !e.bubbles && !e.composed)).toBe(true);
    expect(bubbled).toBe(2); // the capture listener only: the event does not bubble
    expect(el.value).toBe("Draft");
  });

  it("cancelable: Esc closes the suggestions first, then fires cancel; without cancelable Esc does nothing", async () => {
    const el = await mount(`<bk-composer cancelable triggers="@"></bk-composer>`);
    el.completions = () => [{ value: "@mina", label: "Mina Okafor", avatar: "" }];
    let cancels = 0;
    el.addEventListener("cancel", () => cancels++);
    await userEvent.click(field(el));
    await userEvent.keyboard("@mi");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll("[role=option]")).toHaveLength(1);
    expect(el.shadowRoot!.querySelector("[role=option] bk-avatar")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(cancels).toBe(0);
    await userEvent.keyboard("{Escape}");
    expect(cancels).toBe(1);
    document.body.innerHTML = "";
    const plain = await mount(`<bk-composer></bk-composer>`);
    let none = 0;
    plain.addEventListener("cancel", () => none++);
    await userEvent.click(field(plain));
    await userEvent.keyboard("{Escape}");
    expect(none).toBe(0);
    expect(button(plain, "cancel")).toBeNull();
  });

  it("cancelable in a bk-dialog: Esc cancels the box, and the dialog stays open", async () => {
    await import("./bk-dialog.js");
    const host = document.createElement("div");
    host.innerHTML = `<bk-dialog heading="Edit"><bk-composer cancelable></bk-composer></bk-dialog>`;
    document.body.append(host);
    const dialog = host.querySelector("bk-dialog")!;
    const el = host.querySelector("bk-composer")!;
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;
    let cancels = 0;
    let dialogCancels = 0;
    el.addEventListener("cancel", () => cancels++);
    dialog.addEventListener("cancel", () => dialogCancels++);
    field(el).focus();
    await userEvent.keyboard("{Escape}");
    await dialog.updateComplete;
    expect(cancels).toBe(1);
    expect(dialogCancels).toBe(0);
    expect(dialog.open).toBe(true);
  });

  it("cancel-label and German name the button; disabled disables it", async () => {
    const el = await mount(`<bk-composer cancelable cancel-label="Discard edit"></bk-composer>`);
    expect(button(el, "cancel")!.textContent!.trim()).toBe("Discard edit");
    document.body.innerHTML = "";
    const de = await mount(`<div lang="de"><bk-composer cancelable disabled></bk-composer></div>`);
    await settle();
    await de.updateComplete;
    await expect.poll(() => button(de, "cancel")!.textContent!.trim()).toBe("Abbrechen");
    expect(button(de, "cancel")!.disabled).toBe(true);
  });

  it("setRangeText inserts text as on a textarea: at the end with the caret after it; tokens after the range move", async () => {
    const el = await mount(`<bk-composer triggers="@"></bk-composer>`);
    el.completions = () => [{ value: "@mina", label: "Mina Okafor", token: true }];
    await userEvent.click(field(el));
    await userEvent.keyboard("@mi{Enter}thanks");
    await el.updateComplete;
    expect(el.value).toBe("@mina thanks");
    el.setRangeText("> A quote\n\n", 0, 0, "preserve");
    await el.updateComplete;
    expect(el.value).toBe("> A quote\n\n@mina thanks");
    expect(field(el).value).toBe(el.value);
    expect(el.tokens.map((t) => [t.start, t.end])).toEqual([[11, 16]]);
    const end = el.value.length;
    el.setRangeText("\n\n> More", end, end, "end");
    await el.updateComplete;
    expect(el.value.endsWith("> More")).toBe(true);
    expect(el.selectionStart).toBe(el.value.length);
    // Without start and end it replaces the selection.
    el.setSelectionRange(0, 1);
    el.setRangeText("»");
    expect(el.value.startsWith("» A quote")).toBe(true);
  });
});

describe("bk-composer without the send button (hide-send)", () => {
  const form = async (attrs = "") => {
    const el = await mount(`<form><bk-composer hide-send name="prompt" ${attrs}></bk-composer><button>Generate</button></form>`);
    const submitted: (FormDataEntryValue | null)[] = [];
    const node = el.closest("form")!;
    node.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted.push(new FormData(node).get("prompt"));
    });
    return { el, node, submitted };
  };
  const shows = (part: Element | null) => !!part && part.getClientRects().length > 0;

  it("has no send button, and Enter starts a new line without send or submit", async () => {
    for (const attrs of ["", `send-on="mod-enter"`]) {
      const { el, submitted } = await form(attrs);
      const got = sends(el);
      expect(button(el, "send")).toBeNull();
      expect(field(el).getAttribute("enterkeyhint")).toBe("enter");
      await userEvent.click(field(el));
      await userEvent.keyboard("a{Enter}b{Shift>}{Enter}{/Shift}c");
      expect(el.value).toBe("a\nb\nc");
      expect(got).toEqual([]);
      expect(submitted).toEqual([]);
      document.body.innerHTML = "";
    }
  });

  it("Ctrl+Enter and ⌘+Enter submit the form with the value and keep the text", async () => {
    const { el, submitted } = await form();
    const got = sends(el);
    await userEvent.click(field(el));
    await userEvent.keyboard("A lighthouse{Control>}{Enter}{/Control}{Meta>}{Enter}{/Meta}");
    expect(submitted).toEqual(["A lighthouse", "A lighthouse"]);
    expect(el.value).toBe("A lighthouse");
    expect(got).toEqual([]);
  });

  it("a disabled default button blocks Ctrl+Enter; without a form the key does nothing", async () => {
    const { el, node, submitted } = await form();
    node.querySelector("button")!.disabled = true;
    await userEvent.click(field(el));
    await userEvent.keyboard("x{Control>}{Enter}{/Control}");
    expect(submitted).toEqual([]);
    document.body.innerHTML = "";
    const lone = await mount(`<bk-composer hide-send></bk-composer>`);
    const got = sends(lone);
    await userEvent.click(field(lone));
    await userEvent.keyboard("x{Control>}{Enter}{/Control}");
    expect(got).toEqual([]);
    expect(lone.value).toBe("x");
  });

  it("an invalid required composer shows its message and takes the focus; a text clears it", async () => {
    const { el, node, submitted } = await form("required");
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    node.querySelector("button")!.click();
    await el.updateComplete;
    const error = el.shadowRoot!.querySelector(".error")!;
    expect(submitted).toEqual([]);
    expect(error.textContent).not.toBe("");
    expect(field(el).getAttribute("aria-invalid")).toBe("true");
    expect(field(el).getAttribute("aria-describedby")).toBe(error.id);
    expect(deepActiveElement()).toBe(field(el));
    await userEvent.keyboard("A lighthouse");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    expect(field(el).hasAttribute("aria-invalid")).toBe(false);
  });

  it("an empty toolbar takes no space; busy, cancelable, dictation and slotted controls keep it", async () => {
    const el = await mount(`<bk-composer hide-send></bk-composer>`);
    const toolbar = () => el.shadowRoot!.querySelector(".toolbar");
    const box = el.shadowRoot!.querySelector(".box")!;
    const space = () => box.getBoundingClientRect().bottom - field(el).getBoundingClientRect().bottom;
    expect(shows(toolbar())).toBe(false);
    expect(space()).toBeCloseTo(field(el).getBoundingClientRect().top - box.getBoundingClientRect().top, 0);
    for (const prop of ["busy", "cancelable", "dictation"] as const) {
      Object.assign(el, { [prop]: prop === "dictation" ? "ready" : true });
      await el.updateComplete;
      expect(shows(toolbar())).toBe(true);
      Object.assign(el, { [prop]: prop === "dictation" ? undefined : false });
      await el.updateComplete;
      expect(shows(toolbar())).toBe(false);
    }
    for (const slot of ["start", "end"]) {
      const item = Object.assign(document.createElement("span"), { slot, textContent: "x" });
      el.append(item);
      await settle();
      await el.updateComplete;
      expect(shows(toolbar())).toBe(true);
      item.remove();
      await settle();
      await el.updateComplete;
    }
  });

  it("busy shows the stop button, and a finishing dictation shows its spinner on the microphone", async () => {
    const el = await mount(`<bk-composer hide-send busy></bk-composer>`);
    expect(shows(button(el, "stop"))).toBe(true);
    el.busy = false;
    el.dictation = "finishing";
    await el.updateComplete;
    expect((button(el, "dictate") as unknown as { loading: boolean }).loading).toBe(true);
  });

  it("Enter chooses a suggestion that is typed out, as there is no send", async () => {
    const el = await mount(`<bk-composer hide-send triggers="/"></bk-composer>`);
    el.completions = () => [{ value: "/compact", label: "/compact" }];
    await userEvent.click(field(el));
    await userEvent.keyboard("/compact{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("/compact ");
  });
});
