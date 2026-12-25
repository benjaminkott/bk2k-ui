import { textsLoaded } from "./i18n.js";
function frames(n = 2) {
  return new Promise((resolve) => {
    const step = (left) => left <= 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });
}
function deepElements(root) {
  const out = [];
  const walk = (node) => {
    for (const el of node.querySelectorAll("*")) {
      out.push(el);
      if (el.shadowRoot)
        walk(el.shadowRoot);
    }
  };
  if (root instanceof Element) {
    out.push(root);
    if (root.shadowRoot)
      walk(root.shadowRoot);
  }
  walk(root);
  return out;
}
async function updated(el) {
  const host = el;
  for (let round = 0; round < 10; round++)
    if (await host.updateComplete !== false)
      return;
}
async function settled(root = document.body) {
  await document.fonts?.ready;
  for (let round = 0; round < 10; round++) {
    const els = deepElements(root);
    const undefinedTags = [...new Set(els.filter((el) => el.localName.includes("-") && !customElements.get(el.localName)).map((el) => el.localName))];
    await Promise.race([Promise.all(undefinedTags.map((t) => customElements.whenDefined(t))), frames(1)]);
    const results = await Promise.all(els.map((el) => el.updateComplete));
    if (await textsLoaded())
      continue;
    await frames(1);
    if (results.every((r) => r !== false) && deepElements(root).length === els.length)
      return;
  }
}
function nextEvent(target, event) {
  return new Promise((resolve) => target.addEventListener(event, (e) => resolve(e), { once: true }));
}
const text = (el) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
function inputOf(el) {
  const root = el.shadowRoot;
  const input = root?.querySelector("[part~='input']") ?? root?.querySelector("input, textarea");
  if (!input)
    throw new Error(`${el.localName} has no text input`);
  return input;
}
async function chooseOption(el, option) {
  await updated(el);
  el.showPicker();
  await updated(el);
  const rows = [...el.shadowRoot?.querySelectorAll("[role='option']") ?? []];
  const label = (r) => text(r.querySelector(".label") ?? r);
  const row = rows.find((r) => r.dataset.value === option) ?? rows.find((r) => label(r) === option) ?? rows.find((r) => text(r).startsWith(option));
  if (!row)
    throw new Error(`${el.localName} has no option "${option}" (options: ${rows.map(label).join(", ")})`);
  row.click();
  await updated(el);
  await frames(1);
}
async function fill(el, value) {
  await updated(el);
  const input = inputOf(el);
  input.focus();
  input.value = value;
  input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertText", data: value }));
  await updated(el);
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await updated(el);
}
function fillDate(el, date) {
  return fill(el, date);
}
async function toggle(el) {
  await updated(el);
  const input = el.shadowRoot?.querySelector("input[type='checkbox']");
  if (!input)
    throw new Error(`${el.localName} has no checkbox control`);
  input.click();
  await updated(el);
}
export {
  chooseOption,
  fill,
  fillDate,
  frames,
  nextEvent,
  settled,
  toggle,
  updated
};
//# sourceMappingURL=testing.js.map
