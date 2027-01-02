import { afterEach, describe, expect, it } from "vitest";
import "./bk-steps.js";
import "./bk-timeline.js";
import "./bk-card.js";
import type { BkStepsItem } from "./bk-steps-item.js";
import type { BkSteps } from "./bk-steps.js";
import type { BkTimelineItem } from "./bk-timeline-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.firstElementChild as T;
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const text = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.textContent!.replace(/\s+/g, " ").trim();

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

const list = (attrs = "") => `<bk-steps label="Boot" ${attrs}>
  <bk-steps-item state="done" heading="Download"></bk-steps-item>
  <bk-steps-item state="current" heading="Install"></bk-steps-item>
  <bk-steps-item heading="Database" description="MariaDB 11"></bk-steps-item>
  <bk-steps-item state="error" heading="Warm up"></bk-steps-item>
</bk-steps>`;

describe("bk-steps", () => {
  it("is a named list of list items; the current step is aria-current=step", async () => {
    const el = await mount<BkSteps>(list());
    const steps = [...el.querySelectorAll<BkStepsItem>("bk-steps-item")];
    expect(internals(el).role).toBe("list");
    expect(internals(el).ariaLabel).toBe("Boot");
    expect(steps.map((s) => internals(s).role)).toEqual(["listitem", "listitem", "listitem", "listitem"]);
    expect(steps.map((s) => internals(s).ariaCurrent)).toEqual([null, "step", null, null]);
  });

  it("marks each state and announces it after the title", async () => {
    const el = await mount<BkSteps>(list());
    const [done, current, pending, error] = [...el.querySelectorAll<BkStepsItem>("bk-steps-item")];
    expect(done.shadowRoot!.querySelector(".marker bk-icon")!.getAttribute("name")).toBe("check");
    expect(current.shadowRoot!.querySelector(".marker bk-spinner")).not.toBeNull();
    expect(text(pending, ".marker")).toBe("3");
    expect(error.shadowRoot!.querySelector(".marker bk-icon")!.getAttribute("name")).toBe("close");
    expect([done, current, pending, error].map((s) => text(s, ".title"))).toEqual(["Download, completed", "Install, current", "Database, pending", "Warm up, failed"]);
    expect(text(pending, ".desc")).toBe("MariaDB 11");
    expect(done.shadowRoot!.querySelector(".marker")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("speaks German", async () => {
    document.documentElement.lang = "de";
    const el = await mount<BkSteps>(list());
    expect(text(el.querySelector("bk-steps-item")!, ".title .sr-only")).toBe(", abgeschlossen");
  });

  it("numbers steps again when one is added, and has no line after the last", async () => {
    const el = await mount<BkSteps>(list());
    const added = document.createElement("bk-steps-item");
    el.prepend(added);
    await settle();
    const last = el.querySelector<BkStepsItem>("bk-steps-item:last-child")!;
    await last.updateComplete;
    expect(text(added, ".marker")).toBe("1");
    expect(text(el.querySelectorAll("bk-steps-item")[3], ".marker")).toBe("4");
    expect(getComputedStyle(last.shadowRoot!.querySelector(".line")!).display).toBe("none");
  });

  it("horizontal puts the steps in a row", async () => {
    const el = await mount<BkSteps>(list(`orientation="horizontal" style="width:800px"`));
    const [a, b] = [...el.querySelectorAll("bk-steps-item")];
    expect(a.getBoundingClientRect().top).toBe(b.getBoundingClientRect().top);
    expect(a.getBoundingClientRect().right).toBeLessThanOrEqual(b.getBoundingClientRect().left + 1);
    expect(getComputedStyle(a.shadowRoot!.querySelector(".step")!).flexDirection).toBe("column");
  });

  it("horizontal: the last step's marker closes the row, its title ends under it", async () => {
    const el = await mount<BkSteps>(`<bk-steps orientation="horizontal" style="width:600px"><bk-steps-item state="current" heading="Folder"></bk-steps-item>
      <bk-steps-item heading="Session with a long title"></bk-steps-item></bk-steps>`);
    const last = el.querySelectorAll("bk-steps-item")[1];
    const marker = last.shadowRoot!.querySelector(".marker")!.getBoundingClientRect();
    const title = last.shadowRoot!.querySelector(".title")!.getBoundingClientRect();
    const row = el.getBoundingClientRect();
    expect(Math.round(marker.right)).toBe(Math.round(row.right));
    expect(Math.round(title.right)).toBe(Math.round(row.right));
  });

  it("horizontal: the line runs without a break to the last step's marker, in the colour of the step before", async () => {
    const el = await mount<BkSteps>(`<bk-steps orientation="horizontal" style="width:600px"><bk-steps-item state="done" heading="Folder"></bk-steps-item>
      <bk-steps-item state="current" heading="Session with a long title"></bk-steps-item></bk-steps>`);
    const [first, last] = el.querySelectorAll("bk-steps-item");
    const line = (step: Element) => step.shadowRoot!.querySelector(".line")!;
    const gap = parseFloat(getComputedStyle(line(last)).marginInlineEnd);
    expect(gap).toBeGreaterThan(0);
    expect(Math.round(line(first).getBoundingClientRect().right)).toBe(Math.round(line(last).getBoundingClientRect().left));
    expect(Math.round(line(last).getBoundingClientRect().right + gap)).toBe(Math.round(last.shadowRoot!.querySelector(".marker")!.getBoundingClientRect().left));
    expect(getComputedStyle(line(last)).backgroundColor).toBe(getComputedStyle(line(first)).backgroundColor);

    // The step before goes back to pending: the last step's part of the line follows.
    (first as BkStepsItem).state = "pending";
    await (first as BkStepsItem).updateComplete;
    await (last as BkStepsItem).updateComplete;
    expect(getComputedStyle(line(last)).backgroundColor).toBe(getComputedStyle(line(first)).backgroundColor);
  });

  it("horizontal with descriptions: the steps are columns of the same width, each text starts under its marker", async () => {
    const el = await mount<BkSteps>(`<bk-steps orientation="horizontal" style="width:800px">
      <bk-steps-item state="done" heading="Connect" description="Sign in and pick the repository."></bk-steps-item>
      <bk-steps-item state="current" heading="Push" description="Every push starts a build."></bk-steps-item>
      <bk-steps-item heading="Go live" description="Merge."></bk-steps-item></bk-steps>`);
    const steps = [...el.querySelectorAll("bk-steps-item")];
    for (const s of steps) await (s as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const widths = steps.map((s) => Math.round(s.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    const last = steps[2];
    const marker = last.shadowRoot!.querySelector(".marker")!.getBoundingClientRect();
    const title = last.shadowRoot!.querySelector(".title")!.getBoundingClientRect();
    expect(Math.round(title.left)).toBe(Math.round(marker.left));
    expect(Math.round(marker.left)).toBe(Math.round(last.getBoundingClientRect().left));
  });

  it("horizontal: a last step with a long text takes one share of the row and leaves the others their room", async () => {
    const el = await mount<BkSteps>(`<bk-steps orientation="horizontal" style="width:600px">
      <bk-steps-item state="done" heading="Connect" description="Pick the repository."></bk-steps-item>
      <bk-steps-item state="done" heading="Push" description="Every push starts a build."></bk-steps-item>
      <bk-steps-item state="current" heading="Review" description="Share the preview."></bk-steps-item>
      <bk-steps-item heading="Go live" description="Merge. The release is online and the address stays the same."></bk-steps-item></bk-steps>`);
    const steps = [...el.querySelectorAll("bk-steps-item")].map((s) => s.getBoundingClientRect());
    const row = el.getBoundingClientRect();
    expect(steps[3].width).toBeLessThanOrEqual(row.width / 4 + 1);
    for (const s of steps.slice(0, 3)) expect(s.width).toBeGreaterThan(row.width / 5);
    expect(Math.round(steps[3].right)).toBe(Math.round(row.right));
  });

  it("uses the state tokens", async () => {
    const el = await mount<BkSteps>(`<bk-steps style="--bk-steps-item-done-bg: rgb(1, 2, 3)"><bk-steps-item state="done"></bk-steps-item></bk-steps>`);
    expect(getComputedStyle(el.querySelector("bk-steps-item")!.shadowRoot!.querySelector(".marker")!).backgroundColor).toBe("rgb(1, 2, 3)");
  });

  it("highlights the current row and colours done titles with tokens; rows stay aligned", async () => {
    const el = await mount<BkSteps>(`<bk-steps style="--bk-steps-item-current-row-bg: rgb(9, 8, 7); --bk-steps-item-row-padding-block: 4px; --bk-steps-item-row-padding-inline: 6px; --bk-steps-item-done-title-fg: rgb(1, 1, 1); --bk-steps-item-spacing: 0px">
      <bk-steps-item state="done" heading="A"></bk-steps-item><bk-steps-item state="current" heading="B"></bk-steps-item><bk-steps-item heading="C"></bk-steps-item></bk-steps>`);
    const [done, current, pending] = [...el.querySelectorAll<BkStepsItem>("bk-steps-item")];
    const row = (s: BkStepsItem) => getComputedStyle(s.shadowRoot!.querySelector(".step")!);
    expect(row(current).backgroundColor).toBe("rgb(9, 8, 7)");
    expect(row(done).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(row(pending).paddingLeft).toBe("6px");
    expect(row(done).paddingTop).toBe("4px");
    expect(getComputedStyle(done.shadowRoot!.querySelector(".title")!).color).toBe("rgb(1, 1, 1)");
    // The line runs through the padding to the next marker, a line gap away.
    const line = done.shadowRoot!.querySelector(".line")!.getBoundingClientRect();
    const next = current.shadowRoot!.querySelector(".marker")!.getBoundingClientRect();
    expect(Math.round(next.top - line.bottom)).toBe(Math.round(parseFloat(getComputedStyle(done.shadowRoot!.querySelector(".line")!).marginTop)));
  });
});

describe("bk-timeline", () => {
  it("is a list of items; current is aria-current", async () => {
    const el = await mount<HTMLElement>(`<bk-timeline label="History">
      <bk-timeline-item current heading="Published"></bk-timeline-item>
      <bk-timeline-item heading="Draft"></bk-timeline-item>
    </bk-timeline>`);
    const items = [...el.querySelectorAll<BkTimelineItem>("bk-timeline-item")];
    expect(internals(el).role).toBe("list");
    expect(internals(el).ariaLabel).toBe("History");
    expect(items.map((i) => internals(i).role)).toEqual(["listitem", "listitem"]);
    expect(items.map((i) => internals(i).ariaCurrent)).toEqual(["true", null]);
    expect(getComputedStyle(items[1].shadowRoot!.querySelector(".line")!).display).toBe("none");
  });

  it("formats time in the page locale inside a time element", async () => {
    document.documentElement.lang = "de";
    const el = await mount<BkTimelineItem>(`<bk-timeline-item heading="Draft" time="2026-11-14"></bk-timeline-item>`);
    const time = el.shadowRoot!.querySelector("time")!;
    expect(time.getAttribute("datetime")).toBe("2026-11-14");
    expect(time.textContent).toBe(new Intl.DateTimeFormat("de", { dateStyle: "medium", timeZone: "UTC" }).format(new Date("2026-11-14")));
    const timed = await mount<BkTimelineItem>(`<bk-timeline-item time="2026-11-14T09:30"></bk-timeline-item>`);
    expect(timed.shadowRoot!.querySelector("time")!.textContent).toBe(
      new Intl.DateTimeFormat("de", { dateStyle: "medium", timeStyle: "short" }).format(new Date("2026-11-14T09:30")));
  });

  it("hides empty regions and takes slots instead", async () => {
    const el = await mount<BkTimelineItem>(`<bk-timeline-item tone="success" style="--bk-success-solid: rgb(7, 8, 9)">
      <strong slot="heading">Rich</strong><span slot="end">now</span>Body
    </bk-timeline-item>`);
    const root = el.shadowRoot!;
    expect(root.querySelector<HTMLElement>(".desc")!.hidden).toBe(true);
    expect(root.querySelector<HTMLElement>(".end")!.hidden).toBe(false);
    expect(root.querySelector<HTMLElement>(".body")!.hidden).toBe(false);
    expect(getComputedStyle(root.querySelector(".dot")!).backgroundColor).toBe("rgb(7, 8, 9)");
    const bare = await mount<BkTimelineItem>(`<bk-timeline-item heading="Only a title"></bk-timeline-item>`);
    expect(bare.shadowRoot!.querySelector<HTMLElement>(".end")!.hidden).toBe(true);
    expect(bare.shadowRoot!.querySelector<HTMLElement>(".body")!.hidden).toBe(true);
  });

  it("puts a card beside the marker; the card of the current item takes the tone border", async () => {
    const el = await mount<HTMLElement>(`<bk-timeline style="--bk-timeline-card-border: rgb(3, 4, 5)">
      <bk-timeline-item current tone="success"><bk-card>Live</bk-card></bk-timeline-item>
      <bk-timeline-item><bk-card>Old</bk-card></bk-timeline-item></bk-timeline>`);
    const [live, old] = [...el.querySelectorAll<BkTimelineItem>("bk-timeline-item")];
    await Promise.all([...el.querySelectorAll("bk-card")].map((c) => (c as unknown as { updateComplete: Promise<unknown> }).updateComplete));
    expect(live.shadowRoot!.querySelector<HTMLElement>(".head")!.hidden).toBe(true);
    const card = live.querySelector("bk-card")!;
    const marker = live.shadowRoot!.querySelector(".marker")!.getBoundingClientRect();
    expect(Math.round(card.getBoundingClientRect().top)).toBe(Math.round(marker.top));
    const border = (c: Element) => getComputedStyle(c.shadowRoot!.querySelector(".card")!).borderTopColor;
    expect(border(card)).toBe("rgb(3, 4, 5)");
    expect(border(old.querySelector("bk-card")!)).not.toBe("rgb(3, 4, 5)");
  });
});

describe("bk-steps-item: hidden state text in a scroll area", () => {
  it("does not make an element around the scroll area scroll", async () => {
    const outer = await mount<HTMLElement>(`<div style="position: relative; overflow: auto; block-size: 200px; display: flex; flex-direction: column">
      <div style="flex: 1; min-block-size: 0; overflow: auto">
        <bk-steps label="Tools">${Array.from({ length: 20 }, (_, i) => `<bk-steps-item state="done" heading="Step ${i}"></bk-steps-item>`).join("")}</bk-steps>
      </div></div>`);
    const inner = outer.firstElementChild as HTMLElement;
    expect(inner.scrollHeight).toBeGreaterThan(inner.clientHeight);
    expect(outer.scrollHeight).toBe(outer.clientHeight);
  });

  it("a step's own token wins over the list's marker size", async () => {
    const steps = await mount<BkSteps>(list());
    const first = steps.querySelector<BkStepsItem>("bk-steps-item")!;
    first.style.setProperty("--bk-steps-item-marker-size", "40px");
    expect(first.shadowRoot!.querySelector<HTMLElement>(".marker")!.getBoundingClientRect().height).toBe(40);
  });
});

describe("bk-steps-item, an openable step", () => {
  it("an item with href renders a real link and fires a cancelable select", async () => {
    const el = await mount<BkSteps>(`<bk-steps label="Wizard"><bk-steps-item state="done" heading="Account" href="#account"></bk-steps-item><bk-steps-item heading="Review"></bk-steps-item></bk-steps>`);
    const item = el.querySelector<BkStepsItem>("bk-steps-item")!;
    const link = item.shadowRoot!.querySelector<HTMLAnchorElement>("a.link")!;
    expect(link.getAttribute("href")).toBe("#account");
    let detail: { position: number } | undefined;
    item.addEventListener("select", (e) => { detail = (e as CustomEvent).detail; e.preventDefault(); });
    const click = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true });
    link.dispatchEvent(click);
    expect(detail).toEqual({ position: 1 });
    expect(click.defaultPrevented).toBe(true);
  });

  it("a link keeps its native behaviour when select is not cancelled", async () => {
    const el = await mount<BkSteps>(`<bk-steps label="Wizard"><bk-steps-item heading="Account" href="#account"></bk-steps-item></bk-steps>`);
    const link = el.querySelector("bk-steps-item")!.shadowRoot!.querySelector<HTMLAnchorElement>("a.link")!;
    const click = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });

  it("selectable renders a button; disabled stops select and leaves the tab order", async () => {
    const el = await mount<BkSteps>(`<bk-steps label="Wizard"><bk-steps-item heading="Address" selectable></bk-steps-item><bk-steps-item heading="Review" selectable disabled></bk-steps-item></bk-steps>`);
    const [a, b] = [...el.querySelectorAll<BkStepsItem>("bk-steps-item")];
    expect(a.shadowRoot!.querySelector("button.link")).not.toBeNull();
    const off = b.shadowRoot!.querySelector<HTMLButtonElement>("button.link")!;
    expect(off.disabled).toBe(true);
    expect(internals(b).ariaDisabled).toBe("true");
    let fired = 0;
    el.addEventListener("select", () => fired++);
    a.shadowRoot!.querySelector<HTMLButtonElement>("button.link")!.click();
    off.click();
    expect(fired).toBe(1);
  });

  it("a step without href and selectable has no link or button", async () => {
    const el = await mount<BkSteps>(list());
    expect(el.querySelector("bk-steps-item")!.shadowRoot!.querySelector(".link")).toBeNull();
  });
});

describe("bk-steps-item output", () => {
  const job = (state = "current", attrs = "") => `<bk-steps label="Deploy">
    <bk-steps-item state="${state}" heading="Run migrations" ${attrs}><pre slot="output">ok</pre></bk-steps-item>
    <bk-steps-item heading="Warm up caches"></bk-steps-item>
  </bk-steps>`;
  const parts = (item: Element) => {
    const root = item.shadowRoot!;
    return { button: root.querySelector<HTMLButtonElement>("button.link"), toggle: root.querySelector<HTMLButtonElement>("button.toggle"), output: root.querySelector<HTMLElement>(".output")! };
  };

  it("the title opens and closes the output; it stands open while the step is not done", async () => {
    const steps = await mount<BkSteps>(job());
    const [item, plain] = [...steps.querySelectorAll("bk-steps-item")];
    const { button, output } = parts(item);
    expect(button!.getAttribute("aria-expanded")).toBe("true");
    expect(output.hidden).toBe(false);
    expect(parts(plain).button).toBeNull();
    expect(parts(plain).output.hidden).toBe(true);
    const events: ToggleEvent[] = [];
    item.addEventListener("toggle", (e) => events.push(e as ToggleEvent));
    button!.click();
    await (item as BkStepsItem).updateComplete;
    expect(output.hidden).toBe(true);
    expect(button!.getAttribute("aria-expanded")).toBe("false");
    expect(events.map((e) => [e.newState, e.bubbles])).toEqual([["closed", false]]);
  });

  it("a done step starts closed; the user's choice stays when the state changes", async () => {
    const steps = await mount<BkSteps>(job("done"));
    const item = steps.querySelector("bk-steps-item")! as BkStepsItem;
    expect(parts(item).output.hidden).toBe(true);
    item.state = "current";
    await item.updateComplete;
    expect(parts(item).output.hidden).toBe(false);
    parts(item).button!.click();
    await item.updateComplete;
    item.state = "error";
    await item.updateComplete;
    expect(parts(item).output.hidden).toBe(true);
  });

  it("title and description are the hit area and the tinted row; marker, rail and output stay outside", async () => {
    const steps = await mount<BkSteps>(job());
    const root = steps.querySelector("bk-steps-item")!.shadowRoot!;
    const summary = root.querySelector<HTMLElement>(".summary")!;
    expect(getComputedStyle(root.querySelector(".step")!).position).toBe("static");
    expect(getComputedStyle(summary).position).toBe("relative");
    expect(summary.contains(root.querySelector(".output"))).toBe(false);
    const box = summary.getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(root.querySelector(".marker")!.getBoundingClientRect().right);
    expect(Math.round(box.right)).toBeLessThanOrEqual(Math.round(root.querySelector(".body")!.getBoundingClientRect().right));
  });

  it("a step with href keeps its link and gets a separate toggle named Output", async () => {
    const steps = await mount<BkSteps>(job("error", 'href="#job"'));
    const item = steps.querySelector("bk-steps-item")!;
    const { button, toggle } = parts(item);
    expect(button).toBeNull();
    expect(item.shadowRoot!.querySelector("a.link")!.getAttribute("href")).toBe("#job");
    expect(toggle!.getAttribute("aria-label")).toBe("Output");
    expect(toggle!.getAttribute("aria-expanded")).toBe("true");
  });

  it("a horizontal row shows no output", async () => {
    const steps = await mount<BkSteps>(job("current").replace('label="Deploy"', 'label="Deploy" orientation="horizontal"'));
    const { button, output } = parts(steps.querySelector("bk-steps-item")!);
    expect(button).toBeNull();
    expect(output.hidden).toBe(true);
  });

  it("skipped and cancelled have their own symbol and state word", async () => {
    document.documentElement.lang = "de";
    const steps = await mount<BkSteps>(`<bk-steps label="Run"><bk-steps-item state="skipped" heading="Seed"></bk-steps-item><bk-steps-item state="cancelled" heading="Deploy"></bk-steps-item></bk-steps>`);
    const [skipped, cancelled] = [...steps.querySelectorAll("bk-steps-item")];
    expect(skipped.shadowRoot!.querySelector(".marker bk-icon")!.getAttribute("name")).toBe("remove");
    expect(cancelled.shadowRoot!.querySelector(".marker bk-icon")!.getAttribute("name")).toBe("block");
    expect(text(skipped, ".sr-only")).toBe(", übersprungen");
    expect(text(cancelled, ".sr-only")).toBe(", abgebrochen");
  });

  it("times line up: a step without output beside one with output keeps the room of the chevron", async () => {
    const steps = await mount<BkSteps>(`<bk-steps label="Deploy">
      <bk-steps-item state="done" heading="Install"><span slot="end">0:42</span><pre slot="output">ok</pre></bk-steps-item>
      <bk-steps-item state="done" heading="Build"><span slot="end">1:10</span></bk-steps-item>
    </bk-steps>`);
    const [open, plain] = [...steps.querySelectorAll("bk-steps-item")];
    const end = (el: Element) => el.querySelector('[slot="end"]')!.getBoundingClientRect().right;
    expect(plain.shadowRoot!.querySelector(".chevron.room")).not.toBeNull();
    expect(Math.abs(end(open) - end(plain))).toBeLessThan(1);
  });

  it("a horizontal list stacks its steps in a narrow container and stands in a row in a wide one", async () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `<bk-steps label="Checkout" orientation="horizontal">
      <bk-steps-item state="done" heading="Cart"></bk-steps-item>
      <bk-steps-item state="current" heading="Payment"></bk-steps-item>
      <bk-steps-item heading="Review"></bk-steps-item>
    </bk-steps>`;
    document.body.append(wrap);
    const steps = wrap.firstElementChild as BkSteps;
    const items = [...steps.querySelectorAll("bk-steps-item")];
    await settle();
    await Promise.all(items.map((i) => (i as BkStepsItem).updateComplete));
    wrap.style.inlineSize = "390px";
    const rects = () => items.map((i) => i.getBoundingClientRect());
    let r = rects();
    expect(new Set(r.map((x) => Math.round(x.top))).size).toBe(3);
    expect(r[0].width).toBeGreaterThan(300);
    wrap.style.inlineSize = "1000px";
    r = rects();
    expect(new Set(r.map((x) => Math.round(x.top))).size).toBe(1);
  });

  it("narrow=line: a narrow list is one line with the step that counts, a wide one is a row", async () => {
    const wrap = document.createElement("div");
    wrap.style.inlineSize = "390px";
    wrap.innerHTML = `<bk-steps label="Checkout" orientation="horizontal" variant="guide" narrow="line">
      <bk-steps-item state="done" heading="Cart"></bk-steps-item>
      <bk-steps-item state="current" heading="Payment"></bk-steps-item>
      <bk-steps-item heading="Review"></bk-steps-item>
    </bk-steps>`;
    document.body.append(wrap);
    const items = [...wrap.querySelectorAll<BkStepsItem>("bk-steps-item")];
    const ready = async () => { await settle(); await Promise.all(items.map((i) => i.updateComplete)); await Promise.all(items.map((i) => i.updateComplete)); };
    const shown = () => items.filter((i) => i.getClientRects().length).map((i) => i.heading);
    await ready();
    expect(shown()).toEqual(["Payment"]);
    expect(text(items[1], ".title")).toBe("Step 2 of 3 · Payment, current");
    expect(getComputedStyle(items[1].shadowRoot!.querySelector(".rail")!).display).toBe("none");
    expect(wrap.getBoundingClientRect().height).toBeLessThan(32);
    // The next step; then a fault; then all done.
    items[1].state = "done"; items[2].state = "current";
    await ready();
    expect(shown()).toEqual(["Review"]);
    items[2].state = "error";
    await ready();
    expect(shown()).toEqual(["Review"]);
    expect(getComputedStyle(items[2].shadowRoot!.querySelector(".rail")!).display).not.toBe("none");
    for (const i of items) i.state = "done";
    await ready();
    expect(text(items[2], ".title")).toMatch(/^Step 3 of 3 · Review/);
    expect(shown()).toEqual(["Review"]);
    wrap.style.inlineSize = "1000px";
    expect(shown()).toHaveLength(3);
    expect(items[2].shadowRoot!.querySelector(".count")!.getClientRects()).toHaveLength(0);
  });

  it("variant=guide: the current step shows its number, and a done step that opens says that it can be changed", async () => {
    const el = await mount<BkSteps>(`<bk-steps variant="guide"><bk-steps-item state="done" heading="Size" selectable></bk-steps-item>
      <bk-steps-item state="done" heading="Paid"></bk-steps-item><bk-steps-item state="done" heading="Locked" selectable disabled></bk-steps-item>
      <bk-steps-item state="done" heading="Colour" href="#colour"></bk-steps-item><bk-steps-item state="current" heading="Text"></bk-steps-item></bk-steps>`);
    const items = [...el.querySelectorAll<BkStepsItem>("bk-steps-item")];
    expect(items.map((s) => text(s, ".title"))).toEqual(["Size, completed, can be changed", "Paid, completed", "Locked, completed", "Colour, completed, can be changed", "Text, current"]);
    expect(text(items[4], ".marker")).toBe("5");
    expect(items[4].shadowRoot!.querySelector("bk-spinner")).toBeNull();
    // Back to the default: the steps render again.
    el.variant = "default";
    await el.updateComplete;
    await Promise.all(items.map((s) => s.updateComplete));
    expect(items[4].shadowRoot!.querySelector("bk-spinner")).not.toBeNull();
    expect(text(items[0], ".title")).toBe("Size, completed");
  });
});
