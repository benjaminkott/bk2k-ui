import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-tasks.js";
import "./bk-tasks-item.js";
import "./bk-button.js";
import "./bk-progress.js";
import "../icons/set/close.js";
import type { BkTasks } from "./bk-tasks.js";
import type { BkTasksItem } from "./bk-tasks-item.js";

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
const row = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>(".row")!;
const content = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>(".content")!;

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
  document.documentElement.dir = "";
});

const history = `<bk-tasks label="Jobs" divided>
  <bk-tasks-item state="done" heading="Deploy" description="2 days ago" level="3"><span slot="end">3:41</span><pre>ok</pre></bk-tasks-item>
  <bk-tasks-item state="running" heading="Import"><span slot="end">0:08</span>
    <bk-tasks label="Steps">
      <bk-tasks-item state="done" heading="Read"><span slot="end">0:01</span></bk-tasks-item>
      <bk-tasks-item state="running" heading="Write" open><span slot="end">0:07</span><pre>…</pre></bk-tasks-item>
    </bk-tasks>
  </bk-tasks-item>
  <bk-tasks-item state="pending" heading="Warm up"></bk-tasks-item>
</bk-tasks>`;

describe("bk-tasks", () => {
  it("is a named list of list items; a hairline separates the rows with divided", async () => {
    const list = await mount<BkTasks>(history);
    const items = [...list.children] as BkTasksItem[];
    expect(internals(list).role).toBe("list");
    expect(internals(list).ariaLabel).toBe("Jobs");
    expect(items.map((i) => internals(i).role)).toEqual(["listitem", "listitem", "listitem"]);
    expect(getComputedStyle(items[0]).borderBlockStartWidth).toBe("0px");
    expect(getComputedStyle(items[1]).borderBlockStartWidth).not.toBe("0px");
    list.divided = false;
    await list.updateComplete;
    expect(getComputedStyle(items[1]).borderBlockStartWidth).toBe("0px");
  });

  it("a row with content is a disclosure button that announces the state; a row without content is text", async () => {
    const list = await mount<BkTasks>(history);
    const [deploy, , warm] = [...list.children] as BkTasksItem[];
    const button = row(deploy);
    expect(button.localName).toBe("button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent!.replace(/\s+/g, " ")).toContain("Deploy, done");
    expect(deploy.shadowRoot!.querySelector('[role="heading"]')!.getAttribute("aria-level")).toBe("3");
    expect(content(deploy).hidden).toBe(true);
    const events: ToggleEvent[] = [];
    deploy.addEventListener("toggle", (e) => events.push(e as ToggleEvent));
    button.click();
    await deploy.updateComplete;
    expect(deploy.open).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(content(deploy).hidden).toBe(false);
    expect(events.map((e) => e.newState)).toEqual(["open"]);
    expect(row(warm).localName).toBe("div");
    expect(row(warm).textContent!.replace(/\s+/g, " ")).toContain("Warm up, queued");
  });

  it("the ends and the chevrons of a list in a row line up with the row's", async () => {
    const list = await mount<BkTasks>(history);
    const job = list.children[1] as BkTasksItem;
    job.open = true;
    await job.updateComplete;
    const [read, write] = [...job.querySelectorAll("bk-tasks-item")] as BkTasksItem[];
    const right = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect().right;
    const left = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect().left;
    expect(Math.abs(right(job, ".chevron") - right(write, ".chevron"))).toBeLessThan(1);
    expect(Math.abs(right(job, ".end") - right(read, ".end"))).toBeLessThan(1);
    expect(Math.abs(left(job, ".title") - left(read, ".symbol"))).toBeLessThan(1);
  });

  it("a list in a wrapper in the content lines up too", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item state="done" heading="Job" open><span slot="end">1:00</span>
        <div><bk-tasks label="Steps"><bk-tasks-item state="done" heading="Step"><span slot="end">0:30</span><pre>ok</pre></bk-tasks-item></bk-tasks></div>
      </bk-tasks-item>
    </bk-tasks>`);
    const job = list.firstElementChild as BkTasksItem;
    const step = job.querySelector("bk-tasks-item")!;
    const right = (el: Element) => el.shadowRoot!.querySelector(".chevron")!.getBoundingClientRect().right;
    expect(Math.abs(right(job) - right(step))).toBeLessThan(1);
  });

  it("Arrow keys, Home and End move between the rows that open", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item heading="A"><pre>a</pre></bk-tasks-item>
      <bk-tasks-item heading="B"></bk-tasks-item>
      <bk-tasks-item heading="C"><pre>c</pre></bk-tasks-item>
    </bk-tasks>`);
    const [a, , c] = [...list.children] as BkTasksItem[];
    const key = (k: string) => row(document.activeElement as Element).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true }));
    a.focus();
    expect(document.activeElement).toBe(a);
    key("ArrowDown");
    expect(document.activeElement).toBe(c);
    key("Home");
    expect(document.activeElement).toBe(a);
    key("End");
    expect(document.activeElement).toBe(c);
  });

  it("speaks German; state-text replaces the state word", async () => {
    document.documentElement.lang = "de";
    const list = await mount<BkTasks>(`<bk-tasks label="Aufgaben"><bk-tasks-item state="waiting" heading="Freigabe"></bk-tasks-item>
      <bk-tasks-item state="error" heading="Import" state-text="3 Zeilen fehlerhaft"></bk-tasks-item></bk-tasks>`);
    const [wait, error] = [...list.children];
    expect(row(wait).textContent!.replace(/\s+/g, " ")).toContain("Freigabe, wartet auf Sie");
    expect(row(error).textContent!.replace(/\s+/g, " ")).toContain("Import, 3 Zeilen fehlerhaft");
  });

  const rect = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
  const full = async (el: BkTasksItem) => { await el.updateComplete; await settle(); await el.updateComplete; };
  const region = () => document.querySelector("[data-bk-announcer='']")?.textContent ?? "";
  const png = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='100'/>";
  const job = `<div style="width: 360px"><bk-tasks label="Jobs">
    <bk-tasks-item state="running" heading="Render"><img slot="start" src="${png}" alt=""><span slot="end">40 %</span>
      <bk-progress slot="progress" label="Render" hide-label value="40"></bk-progress>
      <bk-button slot="actions" size="sm" variant="soft" label="Cancel Render" icon="close"></bk-button></bk-tasks-item>
    <bk-tasks-item state="done" heading="Read"><span slot="end">0:01</span><pre>ok</pre></bk-tasks-item>
  </bk-tasks></div>`;

  const box = (el: Element) => el.getBoundingClientRect();
  const middle = (r: DOMRect) => r.top + r.height / 2;

  it("a job row has the thumbnail, the text with the bar, and the end beside each other", async () => {
    const host = await mount<BkTasks>(job);
    const item = host.querySelector("bk-tasks-item")!;
    await full(item);
    const img = box(item.querySelector("img")!);
    const title = rect(item, ".title");
    const bar = box(item.querySelector("bk-progress")!);
    const button = box(item.querySelector("bk-button")!);
    const end = rect(item, ".end");
    expect(img.width).toBeGreaterThan(0);
    expect(Math.abs(img.width - img.height)).toBeLessThan(1);
    expect(img.right).toBeLessThan(title.left);
    expect(Math.abs(bar.left - title.left)).toBeLessThan(1);
    expect(bar.top).toBeGreaterThanOrEqual(title.bottom);
    expect(bar.width).toBeGreaterThan(100);
    expect(bar.right).toBeLessThan(end.left);
    expect(end.right).toBeLessThan(button.left);
    // The thumbnail, the detail and the button have one centre line, and nothing makes the row higher than the thumbnail.
    expect(Math.abs(middle(img) - middle(button))).toBeLessThan(1);
    expect(Math.abs(middle(end) - middle(button))).toBeLessThan(1);
    expect(rect(item, ".line").height).toBeLessThanOrEqual(img.height + 17);
  });

  it("a queued row has its button beside the text; in a narrow row the buttons go below the text, at the same edge", async () => {
    const host = await mount<HTMLElement>(`<div style="width: 360px"><bk-tasks label="Jobs">
      <bk-tasks-item heading="Poster" description="2nd in the queue"><bk-button slot="actions" size="sm" label="Cancel Poster" icon="close"></bk-button></bk-tasks-item>
      <bk-tasks-item state="error" heading="Video" description="The disk is full."><span slot="end">0:14</span>
        <bk-button slot="actions" size="sm">Retry</bk-button><bk-button slot="actions" size="sm" label="Dismiss Video" icon="close"></bk-button></bk-tasks-item>
    </bk-tasks></div>`);
    const [queued, failed] = [...host.querySelectorAll("bk-tasks-item")];
    await full(queued);
    await full(failed);
    const beside = (el: Element) => rect(el, ".actions").top < rect(el, ".description").top;
    const wide = rect(queued, ".line").height;
    expect(beside(queued)).toBe(true);
    expect(beside(failed)).toBe(true);
    expect(rect(queued, ".text").bottom).toBeGreaterThanOrEqual(rect(queued, ".actions").bottom - 1);
    host.style.width = "240px";
    expect(beside(queued)).toBe(true);
    expect(rect(queued, ".line").height).toBe(wide);
    expect(rect(failed, ".actions").top).toBeGreaterThanOrEqual(rect(failed, ".text").bottom);
    expect(Math.abs(rect(failed, ".actions").right - rect(failed, ".end").right)).toBeLessThan(1);
    expect(Math.abs(rect(failed, ".actions").right - rect(queued, ".actions").right)).toBeLessThan(1);
  });

  it("the ends and the buttons of job rows align with the ends of other rows, also in a nested list and right to left", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.body.innerHTML = "";
      document.documentElement.dir = dir;
      const host = await mount<HTMLElement>(`<div style="width: 360px"><bk-tasks label="Jobs">
        <bk-tasks-item state="running" heading="Job" open><span slot="end">1:00</span>
          <bk-tasks label="Steps"><bk-tasks-item state="running" heading="Step">
            <bk-progress slot="progress" label="Step" hide-label value="40"></bk-progress>
            <bk-button slot="actions" size="sm" variant="soft" label="Cancel Step" icon="close"></bk-button></bk-tasks-item></bk-tasks>
        </bk-tasks-item>
        <bk-tasks-item state="done" heading="Done" href="#done"><span slot="end">0:01</span></bk-tasks-item>
        <bk-tasks-item state="done" heading="Log" href="#log"><span slot="end">0:02</span><pre>ok</pre></bk-tasks-item>
        <bk-tasks-item heading="Next"><bk-button slot="actions" size="sm" label="Cancel Next" icon="close"></bk-button></bk-tasks-item>
      </bk-tasks></div>`);
      const [outer, step, done, log, next] = [...host.querySelectorAll("bk-tasks-item")];
      await Promise.all([outer, step, done, log, next].map(full));
      const edge = (r: DOMRect) => (dir === "rtl" ? r.left : r.right);
      const start = (r: DOMRect) => (dir === "rtl" ? r.right : r.left);
      const ends = [box(step.querySelector("bk-button")!), rect(done, ".end"), rect(log, ".end"), box(next.querySelector("bk-button")!)];
      for (const r of ends) expect(Math.abs(edge(r) - edge(rect(outer, ".end")))).toBeLessThan(1);
      expect(Math.abs(edge(rect(log, ".chevron")) - edge(rect(outer, ".chevron")))).toBeLessThan(1);
      expect(Math.abs(start(box(step.querySelector("bk-progress")!)) - start(rect(step, ".title")))).toBeLessThan(1);
    }
  });

  it("a list of jobs has a column for the chevrons only while a row opens; a list without jobs always has it", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs"><bk-tasks-item heading="A"><bk-button slot="actions" size="sm">Cancel</bk-button></bk-tasks-item>
      <bk-tasks-item heading="B"><span slot="end">0:01</span></bk-tasks-item></bk-tasks>`);
    const [a, b] = [...list.children] as BkTasksItem[];
    await full(a);
    const pad = () => box(list).right - rect(b, ".end").right;
    expect(pad()).toBeLessThan(10);
    expect(Math.abs(rect(a, ".actions").right - rect(b, ".end").right)).toBeLessThan(1);
    const log = document.createElement("pre");
    a.append(log);
    log.textContent = "ok";
    await full(a);
    expect(pad()).toBeGreaterThan(30);
    a.remove();
    await settle();
    expect(pad()).toBeGreaterThan(30);
  });

  it("the control of a job row covers the whole row under its buttons, and has the texts of the row as its name", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs"><bk-tasks-item state="error" heading="Video" description="The disk is full." level="3">
      <span slot="end">0:14</span><bk-progress slot="progress" label="Video" hide-label value="40"></bk-progress>
      <bk-button slot="actions" size="sm">Retry</bk-button><pre>log</pre></bk-tasks-item></bk-tasks>`);
    const item = list.firstElementChild as BkTasksItem;
    await full(item);
    const control = row(item);
    expect(control.localName).toBe("button");
    expect(control.childElementCount).toBe(0);
    expect(control.closest('[role="heading"]')!.getAttribute("aria-level")).toBe("3");
    const named = control.getAttribute("aria-labelledby")!.split(" ").map((id) => item.shadowRoot!.getElementById(id));
    expect(named.map((el) => el!.getAttribute("part"))).toEqual(["title", "description", "end"]);
    const outer = rect(item, ".line");
    const own = box(control);
    expect([own.left, own.top, own.right, own.bottom]).toEqual([outer.left, outer.top, outer.right, outer.bottom]);
    const hit = (r: DOMRect) => {
      const el = document.elementFromPoint(r.left + r.width / 2, middle(r));
      return el === item ? item.shadowRoot!.elementFromPoint(r.left + r.width / 2, middle(r)) : el;
    };
    for (const part of [".title", ".description", ".end", ".chevron", ".progress"]) expect(hit(rect(item, part)), part).toBe(control);
    expect(hit(box(item.querySelector("bk-button")!))).toBe(item.querySelector("bk-button"));
    control.click();
    await item.updateComplete;
    expect(item.open).toBe(true);
  });

  it("a row keeps its focus when it gets its first button", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs"><bk-tasks-item heading="A"><pre>log</pre></bk-tasks-item></bk-tasks>`);
    const item = list.firstElementChild as BkTasksItem;
    item.focus();
    const before = row(item);
    item.insertAdjacentHTML("beforeend", `<bk-button slot="actions" size="sm">Retry</bk-button>`);
    await full(item);
    expect(row(item)).not.toBe(before);
    expect(item.shadowRoot!.activeElement).toBe(row(item));
  });

  it("a row with href is a link; its buttons are not inside it, and the chevron of a row with content is its own button", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item state="done" heading="Photos" href="#photos" target="_blank"><bk-button slot="actions">Download</bk-button></bk-tasks-item>
      <bk-tasks-item state="error" heading="Video" href="#video"><span slot="end">0:14</span><pre>log</pre></bk-tasks-item>
    </bk-tasks>`);
    const [photos, video] = [...list.children] as BkTasksItem[];
    await full(photos);
    await full(video);
    const link = row(photos) as HTMLAnchorElement;
    expect(link.localName).toBe("a");
    expect(link.getAttribute("href")).toBe("#photos");
    expect(link.rel).toBe("noopener noreferrer");
    expect(link.querySelector("button, a, slot[name='actions']")).toBeNull();
    expect(row(video).querySelector("button")).toBeNull();
    const navigated: string[] = [];
    list.addEventListener("navigate", (e) => { navigated.push((e as CustomEvent<{ href: string }>).detail.href); e.preventDefault(); });
    row(video).click();
    expect(navigated).toEqual(["#video"]);
    expect(video.open).toBe(false);
    const toggle = video.shadowRoot!.querySelector<HTMLButtonElement>(".toggle")!;
    expect(toggle.getAttribute("aria-label")).toBe("Video");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    toggle.click();
    await video.updateComplete;
    expect(video.open).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(content(video).hidden).toBe(false);
  });

  it("Arrow keys move between links, toggles and buttons of rows", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item heading="A" href="#a"></bk-tasks-item>
      <bk-tasks-item heading="B" href="#b"><pre>b</pre></bk-tasks-item>
      <bk-tasks-item heading="C"><pre>c</pre></bk-tasks-item>
    </bk-tasks>`);
    const [a, b, c] = [...list.children] as BkTasksItem[];
    const key = (from: Element, k: string) => from.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true }));
    a.focus();
    key(row(a), "ArrowDown");
    expect(document.activeElement).toBe(b);
    key(b.shadowRoot!.querySelector(".toggle")!, "ArrowDown");
    expect(document.activeElement).toBe(c);
  });

  it("a job announces a change of its state, not the values of its bar; a plain row announces nothing", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const host = document.createElement("div");
      host.innerHTML = job;
      document.body.append(host);
      const [render, read] = [...host.querySelectorAll("bk-tasks-item")];
      const step = async () => { await vi.advanceTimersByTimeAsync(100); await render.updateComplete; await read.updateComplete; await vi.advanceTimersByTimeAsync(100); };
      await step();
      document.querySelector("[data-bk-announcer='']")?.replaceChildren();
      render.querySelector("bk-progress")!.value = 80;
      read.state = "error";
      await step();
      expect(region()).toBe("");
      // The app removes the bar and the button in the same update as it sets the state.
      render.querySelectorAll("[slot='progress'], [slot='actions']").forEach((el) => el.remove());
      render.state = "done";
      await step();
      expect(region()).toBe("Render, done");
    } finally {
      vi.useRealTimers();
    }
  });

  it("each state has its own symbol", async () => {
    const states = ["pending", "waiting", "done", "error", "skipped", "cancelled"];
    const list = await mount<BkTasks>(`<bk-tasks label="S">${states.map((s) => `<bk-tasks-item state="${s}" heading="${s}"></bk-tasks-item>`).join("")}
      <bk-tasks-item state="running" heading="r"></bk-tasks-item></bk-tasks>`);
    const names = [...list.children].slice(0, -1).map((i) => i.shadowRoot!.querySelector(".symbol bk-icon")!.getAttribute("name"));
    expect(new Set(names).size).toBe(states.length);
    expect(list.lastElementChild!.shadowRoot!.querySelector(".symbol bk-spinner")).not.toBeNull();
  });
});
