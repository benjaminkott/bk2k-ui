// The behaviour of the site pages: the theme, the knobs, and the demos of the pages that have them.
import { THEME_CHANGE_EVENT } from "@bk2k/ui/theme.js";

const root = document.documentElement;
const $ = (id) => document.getElementById(id);
const THEME = "bk2k-site-theme";

// The theme: light or dark on the root. It stays when the visitor goes to another page.
const themeButton = $("theme");
themeButton.pressed = root.dataset.theme === "dark";
themeButton.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.pressed = dark;
  localStorage.setItem(THEME, root.dataset.theme);
  dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: root.dataset.theme }));
});
// The theme control of the customizer changes the theme too.
addEventListener(THEME_CHANGE_EVENT, () => { themeButton.pressed = root.dataset.theme === "dark"; });

// The saved tokens already apply in head.html. Load the editor and its font
// choices when it opens, rather than while the visitor reads the page.
let customizer;
let customizerReady = false;
const loadCustomizer = () => customizer ??= import("./customize.js").then(({ customize }) =>
  customize({ target: () => root, selector: ":root", persist: true })).then((instance) => {
    customizerReady = true;
    return instance;
  });
const showCustomizer = async () => {
  await loadCustomizer();
  $("customize").show();
};
// Let the module's stylesheet finish loading before the first panel opens.
$("customize").querySelector(':scope > [slot="trigger"]').addEventListener("click", (event) => {
  if (customizerReady) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  void showCustomizer();
}, { capture: true });
$("customize").addEventListener("open", () => { void loadCustomizer(); }, { once: true });
// A saved typeface also needs its font definitions before the editor opens.
try {
  const saved = JSON.parse(localStorage.getItem("bk2k-site-look") || "{}");
  if (saved.headingFont || saved.textFont || saved.tokens?.["--bk-font"] || saved.tokens?.["--bk-font-heading"])
    void loadCustomizer();
} catch {}

// The buttons in the page open the knobs too. "Try the look" in the hero of the home page moves to the cards first.
$("open-customize")?.addEventListener("click", () => { void showCustomizer(); });
$("try-look")?.addEventListener("click", () => {
  $("try")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  void showCustomizer();
});

// The demo form: "Book" shows the FormData as JSON. The form does not send.
const form = $("demo-form");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  $("form-data").textContent = JSON.stringify(Object.fromEntries(new FormData(form)), null, 2);
});
form?.addEventListener("reset", () => {
  $("form-data").textContent = '{ "submit": "the form to see its data" }';
});

// The keys of the controls in the section "Keyboard": a list for bk-kbd-shortcuts (the page registers no shortcuts).
const keys = [
  ["Select", "ArrowDown", "Open the list, or move to the next option"],
  ["Select", "Enter", "Select the option and close the list"],
  ["Select", "Escape", "Close the list without a change"],
  ["Tabs", "ArrowRight", "Select the next tab"],
  ["Tabs", "Home", "Select the first tab"],
  ["Radio group", "ArrowRight", "Check the next option"],
  ["Slider", "ArrowRight", "Raise the value by one step"],
  ["Slider", "PageUp", "Raise the value by a large step"],
  ["Menu", "Enter", "Open the menu, or run the command"],
  ["Menu", "Escape", "Close the menu"],
];
if ($("keys")) $("keys").shortcuts = keys.map(([group, k, label], i) => ({ id: `k${i}`, group, keys: k, label }));
