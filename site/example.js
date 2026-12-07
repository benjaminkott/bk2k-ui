// Shows one example app of the library as a page of its own: `example.html?app=harbour&screen=rooms`.
// The screens are the stories of the example in src/stories/examples/. Each example loads as its own chunk.
// The fonts of the example apps (an app loads its own fonts).
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource-variable/source-serif-4";
import { html, render } from "lit";
import "../src/components/bk-button.ts";
import "../src/components/bk-select.ts";
import "../src/components/bk-toolbar.ts";
import { customize } from "./customize.js";

const modules = import.meta.glob(["../src/stories/examples/*/*.stories.ts", "../src/stories/examples/examples.stories.ts"]);
// A module namespace lists its exports by the alphabet. The source gives the order of the stories, as in Storybook.
const sources = import.meta.glob(["../src/stories/examples/*/*.stories.ts", "../src/stories/examples/examples.stories.ts"], { query: "?raw", import: "default" });
/** The name of an example in the address: the folder of its stories ("studio" for the stories at the top). */
const appOf = (path) => (path.endsWith("/examples.stories.ts") ? "studio" : path.split("/").at(-2));
const apps = new Map(Object.keys(modules).map((path) => [appOf(path), path]));
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const words = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
/** A story for a small screen (the stage of a tablet or a phone) is the same page: the real page is responsive. */
const small = (story) => ["tablet", "phone"].includes(story.parameters?.stage) || ["tablet", "phone"].includes(story.args?.screen);

const params = new URLSearchParams(location.search);
const app = apps.has(params.get("app")) ? params.get("app") : "studio";
const [mod, source] = await Promise.all([modules[apps.get(app)](), sources[apps.get(app)]()]);
const meta = mod.default;
const order = [...source.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
const screens = order.map((name) => [name, mod[name]])
  .filter(([, story]) => story && !small(story))
  .map(([name, story]) => ({ id: kebab(name), name: story.name ?? words(name), story }));
const title = meta.title.split("/").at(-1);

const show = (id) => {
  const screen = screens.find((s) => s.id === id) ?? screens[0];
  const fn = screen.story.render ?? meta.render;
  render(fn({ ...meta.args, ...screen.story.args }, { args: {}, parameters: {} }), document.getElementById("app"));
  document.title = `${title}: ${screen.name} · bk2k UI example`;
  return screen;
};

const storyId = (screen) => `${kebab(meta.title.replace("/", "-")).replace(/\s+/g, "-")}--${screen.id}`;
const bar = (screen) => render(html`<bk-toolbar variant="floating" label="Example">
    <bk-button variant="ghost" size="sm" icon="arrow-back" href="./#examples">bk2k UI</bk-button>
    ${screens.length > 1 ? html`<bk-select size="sm" aria-label="Screen of ${title}" .value=${screen.id} @change=${onChange}>
      ${screens.map((s) => html`<option value=${s.id}>${s.name}</option>`)}
    </bk-select>` : html`<span>${title}</span>`}
    <bk-button variant="ghost" size="sm" icon="code" label="Open in Storybook" href=${`storybook/?path=/story/${storyId(screen)}`}></bk-button>
  </bk-toolbar>`, document.getElementById("bar"));
/** The root of the example: the element with its look (a class and data-bk-scope). */
const lookRoot = () => document.querySelector("#app [data-bk-scope]") ?? document.documentElement;
const onChange = (e) => go(e.target.value);
const go = (id) => {
  const screen = show(id);
  // The new screen has a new root element: the changed knobs apply to it again.
  knobs.apply();
  const url = new URL(location.href);
  url.searchParams.set("screen", screen.id);
  history.replaceState(null, "", url);
  scrollTo(0, 0);
  bar(screen);
};
bar(show(params.get("screen")));
// The knobs start with the look of the example and change it on its root.
const el = lookRoot();
const knobs = customize({ target: lookRoot, selector: el === document.documentElement ? ":root" : `.${el.classList[0]}[data-bk-scope]`, own: "The look of the example" });

// The links of the stories point to "#". On this page a link opens the screen that its text names.
// Each entry is a pattern for the text of the link and the screen that it opens; the name of a screen matches by itself.
const routes = {
  studio: [[/^(published|draft|review|archived) /, "project-detail"]],
  metrics: [[/^Funnels$/, "funnel"], [/^Alerts$/, "alerts"], [/^Pages$|^All pages$|^Open the page$/, "report"]],
  "pages-editor": [[/^Media$/, "media"], [/^Forms$/, "form-errors"]],
  workbench: [[/ · |^(Order total|Import of|Search index|Release notes|Flaky|Invoice|Dependency)/, "conversation"]],
  library: [[/^(Recently added|Favourites|Field notes|Recipes|Reading list|Travel journal|Photographs|Research papers|Team handbook|Design references)$/, "collection"]],
  site: [[/^Product$|^Features$|^Go home$/, "home"], [/^(Get started|Start for free|Get started for free|Start a 14-day trial|Sign in)$/, "sign-up"],
    [/^(Documentation|Read the docs|Open the docs|API reference|Command line|Examples|Edit this page|Quickstart|Install the CLI|Your first deploy|Pipelines|Environments|Previews|Rollbacks|Configuration|Secrets|Webhooks|API)$/, "docs"],
    [/^(Read the release notes|All versions)$/, "changelog"], [/^(Talk to sales|Help|Community forum)$/, "contact"], [/./, "not-found"]],
  thimbleoak: [[/€/, "product-detail"], [/^(Seating|Tables|Lighting|Storage|Textiles|Ceramics|All products|All seating|Shop the range)$/, "products"],
    [/^(Read our story|Visit the workshop|Book a tour)$/, "about"], [/^Meet the team$/, "team"], [/^See open positions$/, "careers"],
    [/^(Cabinet maker|Upholsterer|Apprentice|Studio potter|Shop assistant|Customer service)/, "job"], [/ min read |^Read the story$|^Read about the work$/, "article"],
    [/^(Write to us|Directions|Delivery|Returns|Care and repair guides)$/, "contact"]],
  harbour: [[/^The house$/, "home"], [/^(See the rooms|All rooms|Book .*|Offers|See the offers)$/, "rooms"], [/ min read |^(Journal|All stories|About the kitchen|Kitchen)$/, "article"], [/^See the photos$/, "gallery"]],
};
const target = (el) => {
  if (el.localName === "bk-brand") return screens[0].id;
  const text = (el.getAttribute("label") || el.textContent).trim().replace(/\s+/g, " ");
  const named = screens.find((s) => s.name.toLowerCase() === text.toLowerCase());
  if (named) return named.id;
  return (routes[app] ?? []).find(([pattern, id]) => pattern.test(text) && screens.some((s) => s.id === id))?.[1];
};
document.getElementById("app").addEventListener("click", (e) => {
  // The link of the app (not the inner <a> of a component): the first element in the document with an href.
  const el = e.composedPath().find((n) => n instanceof Element && n.getRootNode() === document && n.hasAttribute("href"));
  const href = el?.getAttribute("href");
  if (!href?.startsWith("#")) return;
  if (href.length > 1 && document.getElementById(href.slice(1))) return;
  e.preventDefault();
  const id = target(el);
  if (id) go(id);
});
// Customize is the last control of the toolbar: a small ghost button, and its panel opens above the toolbar.
// Lit leaves the popover alone when the toolbar renders again: it is after the last part of the template.
const popover = document.getElementById("customize");
popover.placement = "top";
Object.assign(popover.querySelector(":scope > bk-button"), { floating: false, size: "sm", variant: "ghost" });
document.querySelector("#bar bk-toolbar").append(popover);
