import { afterEach, expect, it } from "vitest";
import "../components/bk-nav.js";
import "../components/bk-nav-item.js";
import { readSoon, unwatchSize, watchSize } from "./layout.js";
import { resizeObserver } from "./server.js";

const frames = (n = 2) => new Promise<void>((r) => { const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r()); step(n); });

function boxes(n: number) {
  return Array.from({ length: n }, () => {
    const el = document.createElement("div");
    el.style.cssText = "inline-size: 100px; block-size: 10px";
    document.body.append(el);
    return el;
  });
}

afterEach(() => (document.body.innerHTML = ""));

it("watchSize reads for all elements of a frame before it writes, and stops after unwatchSize", async () => {
  const all = boxes(3);
  const log: string[] = [];
  const reads = all.map((_, i) => () => { log.push(`read ${i}`); return () => { log.push(`write ${i}`); }; });
  all.forEach((el, i) => watchSize(el, reads[i]));
  await frames();
  expect(log).toEqual(["read 0", "read 1", "read 2", "write 0", "write 1", "write 2"]);
  log.length = 0;
  unwatchSize(all[0], reads[0]);
  for (const el of all) el.style.inlineSize = "50px";
  await frames();
  expect(log).toEqual(["read 1", "read 2", "write 1", "write 2"]);
});

it("one read for several elements runs once, and one element can have several reads", async () => {
  const [a, b] = boxes(2);
  let shared = 0;
  let own = 0;
  const read = () => { shared++; return () => {}; };
  watchSize(a, read);
  watchSize(b, read);
  watchSize(b, () => { own++; return () => {}; });
  await frames();
  expect([shared, own]).toEqual([1, 1]);
});

it("a nav item that moves in the document still shows the tooltip of a cut label", async () => {
  document.body.innerHTML = `<div id="a"></div><div id="b"><bk-nav label="Main"><bk-nav-item href="#">A long name of an item</bk-nav-item></bk-nav></div>`;
  const nav = document.querySelector("bk-nav")!;
  await frames(3);
  document.querySelector("#a")!.append(nav);
  await frames(3);
  const item = nav.querySelector("bk-nav-item")!;
  expect(item.shadowRoot!.querySelector("a")!.hasAttribute("aria-label")).toBe(false);
  nav.style.inlineSize = "90px";
  await frames(4);
  expect(item.shadowRoot!.querySelector("a")!.getAttribute("aria-label")).toBe("A long name of an item");
});

it("readSoon reads for all before it writes, a cancelled read does not run, and an error does not stop the others", async () => {
  const log: string[] = [], errors: string[] = [];
  const onError = (e: ErrorEvent) => { errors.push(e.message); e.preventDefault(); };
  window.addEventListener("error", onError);
  const job = (name: string) => () => { log.push(`read ${name}`); return () => { log.push(`write ${name}`); }; };
  readSoon(job("a"));
  readSoon(() => { throw new Error("broken"); });
  const cancel = readSoon(job("b"));
  readSoon(job("c"));
  cancel();
  expect(log).toEqual([]);
  await frames(1);
  window.removeEventListener("error", onError);
  expect(log).toEqual(["read a", "read c", "write a", "write c"]);
  expect(errors.join()).toContain("broken");
});

it("resizeObserver: all callbacks of a frame run before the elements render, and an element can have several observers", async () => {
  const [a, b] = boxes(2);
  const log: string[] = [];
  const watch = (name: string) => resizeObserver((entries) => { log.push(`${name} ${entries.length}`); void Promise.resolve().then(() => log.push(`render ${name}`)); });
  const one = watch("one"), two = watch("two");
  one.observe(a);
  one.observe(b);
  two.observe(b);
  await frames();
  expect(log).toEqual(["one 2", "two 1", "render one", "render two"]);
  log.length = 0;
  one.unobserve(b);
  b.style.inlineSize = "50px";
  await frames();
  expect(log).toEqual(["two 1", "render two"]);
  log.length = 0;
  two.disconnect();
  b.style.inlineSize = "60px";
  await frames();
  expect(log).toEqual([]);
});

it("resizeObserver: a callback can return what it writes, and the writes run after all reads", async () => {
  const log: string[] = [], all = boxes(2);
  all.forEach((el, i) => resizeObserver(() => { log.push(`read ${i}`); return () => { log.push(`write ${i}`); }; }).observe(el));
  await frames();
  expect(log).toEqual(["read 0", "read 1", "write 0", "write 1"]);
});
