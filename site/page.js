// The behaviour of the site pages: the theme, the knobs, and the demos of the pages that have them.
import { resolvedTheme, setTheme, THEME_CHANGE_EVENT } from "@bk2k/ui/theme.js";

const root = document.documentElement;
const $ = (id) => document.getElementById(id);
const THEME = "bk2k-site-theme";

// The theme: light or dark on the root. It stays when the visitor goes to another page.
const themeButton = $("theme");
// Without a choice the page follows the system, so the button reads the theme that is on the screen.
const showTheme = () => {
  const dark = resolvedTheme() === "dark";
  themeButton.pressed = dark;
  themeButton.icon = dark ? "light-mode" : "dark-mode";
};
showTheme();
themeButton.addEventListener("click", () => setTheme(resolvedTheme() === "dark" ? "light" : "dark", { storageKey: THEME }));
// The theme control of the customizer and the system change the theme too.
addEventListener(THEME_CHANGE_EVENT, showTheme);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", showTheme);

// The saved tokens already apply in head.html. Load the editor and its font
// choices when it opens, rather than while the visitor reads the page.
let customizer;
let customizerReady = false;
const loadCustomizer = () => customizer ??= import("./customize.js").then(({ customize }) =>
  customize({ target: () => root, selector: ":root", persist: true })).then((instance) => {
    customizerReady = true;
    return instance;
  });
// The home page only explains: it has no customizer.
const panel = $("customize");
// Let the module's stylesheet finish loading before the first panel opens.
panel?.querySelector(':scope > [slot="trigger"]').addEventListener("click", async (event) => {
  if (customizerReady) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  await loadCustomizer();
  panel.show();
}, { capture: true });
panel?.addEventListener("open", () => { void loadCustomizer(); }, { once: true });
// The cards of the looks (looks.mjs) and a saved typeface need their fonts at once.
try {
  const saved = JSON.parse(localStorage.getItem("bk2k-site-look") || "{}");
  if (document.querySelector(".look") || saved.tokens?.["--bk-font"] || saved.tokens?.["--bk-font-heading"]) void import("./fonts.css");
} catch {}

// On the theming page the button of a card applies its look to the whole site.
const lookChoice = $("look-choice");
if (lookChoice) {
  const cards = [...lookChoice.querySelectorAll("[data-look]")];
  const key = ({ look = "", palette = "", headingFont = "", textFont = "" }) => [look, palette, headingFont, textFont].join(" ");
  const mark = (look) => {
    for (const card of cards) {
      const used = key(card.dataset) === look;
      const button = card.querySelector("bk-button");
      card.selected = used;
      button.pressed = used;
      button.textContent = used ? "In use" : "Apply";
      button.setAttribute("aria-label", `${button.textContent}: ${card.heading}`);
    }
  };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("bk2k-site-look") || "{}"); } catch {}
  // A look that the visitor changed with the knobs is none of the cards.
  const own = ({ shape, density, changes = {}, ...choice }) =>
    shape || density || Object.keys(changes).length ? null : key(choice);
  mark(own(saved));
  for (const card of cards)
    card.querySelector("bk-button").addEventListener("click", async () => {
      const { look } = await loadCustomizer();
      // On a phone the cards are below the heading, and a font can break it into other lines. The card stays under the finger.
      const top = card.getBoundingClientRect().top;
      await look({ ...card.dataset });
      scrollBy({ top: card.getBoundingClientRect().top - top, behavior: "instant" });
    });
  // The customizer can change the look too.
  addEventListener("bk2k-look", (e) => mark(own(e.detail)));
}

// The filter of the examples: all, the apps or the websites.
$("example-filter")?.addEventListener("change", (e) => {
  for (const card of document.querySelectorAll("[data-kind-of-example]"))
    card.hidden = e.currentTarget.value !== "all" && card.dataset.kindOfExample !== e.currentTarget.value;
});

// The demo form: "Book" shows the FormData as JSON. The form does not send.
const form = $("demo-form");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  $("form-view").value = "data";
  $("form-data").textContent = JSON.stringify(Object.fromEntries(new FormData(form)), null, 2);
});
form?.addEventListener("reset", () => {
  $("form-data").textContent = '{ "name": "Book the slot to see your data" }';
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
