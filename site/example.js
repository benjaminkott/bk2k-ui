// Shows one example app of the library as a page of its own: `example.html?app=harbour&screen=rooms`.
// The screens are the stories of the example in src/stories/examples/. Each example loads as its own chunk.
// The fonts of the example apps (an app loads its own fonts).
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource-variable/figtree";
import "@fontsource-variable/source-serif-4";
import "@fontsource/bagel-fat-one";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import { html, render } from "lit";
import "@bk2k/ui/bk-button.js";
import "@bk2k/ui/icons/arrow-back.js";
import "@bk2k/ui/icons/code.js";
import "@bk2k/ui/icons/tune.js";
import "@bk2k/ui/bk-select.js";
import "@bk2k/ui/bk-spinner.js";
import "@bk2k/ui/bk-toolbar.js";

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
    <bk-button id="open-knobs" variant="ghost" size="sm" icon="tune" @click=${openKnobs}>Customize</bk-button>
  </bk-toolbar>`, document.getElementById("bar"));
/** The root of the example: the element with its look (a class and data-bk-scope). */
const lookRoot = () => document.querySelector("#app [data-bk-scope]") ?? document.documentElement;
const onChange = (e) => go(e.target.value);
const go = (id) => {
  const screen = show(id);
  // The new screen has a new root element: the changed knobs apply to it again.
  void knobs?.then((k) => k.apply());
  const url = new URL(location.href);
  url.searchParams.set("screen", screen.id);
  history.replaceState(null, "", url);
  scrollTo(0, 0);
  bar(screen);
};
/** The customizer, from the moment the visitor opens it: its knobs, their elements and their fonts load only then. */
let knobs;
async function openKnobs(e) {
  const button = e.currentTarget;
  if (knobs) return;
  button.loading = true;
  const popover = document.getElementById("knobs").content.querySelector("#customize");
  knobs = import("./knobs.js").then(({ customize }) => {
    // The popover takes the place of the button. It is the last control of the toolbar: a small ghost button, and its
    // panel opens above the toolbar. Lit leaves it alone when the toolbar renders again: the button stays, hidden.
    document.adoptNode(popover);
    popover.placement = "top";
    Object.assign(popover.querySelector(":scope > bk-button"), { floating: false, size: "sm", variant: "ghost" });
    button.hidden = true;
    button.after(popover);
    // The knobs start with the look of the example and change it on its root.
    const el = lookRoot();
    return customize({ target: lookRoot, selector: el === document.documentElement ? ":root" : `.${el.classList[0]}[data-bk-scope]`, own: "The look of the example" });
  });
  try {
    await knobs;
    await popover.updateComplete;
    popover.show();
  } catch {
    // The files did not load: the next press tries again.
    knobs = undefined;
  } finally {
    button.loading = false;
  }
}

bar(show(params.get("screen")));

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
  records: [[/^(Browse releases|All releases)$/, "releases"], [/^(Long Summer|Always summer|Sea and salt|Holidays|Pink clouds|Breakfast club|Night drive|Low tide|Second summer|Releases …)$/, "release"],
    [/^(Alex Rivera|The Tides|Marine|Les Palmes|Nuage|Petit Matin)$/, "artist"], [/^(Read the story|How we press a record|A week with the windows open|Ten records for a grey Sunday|Why the sleeve matters)$/, "article"],
    [/^(Join the club|Join now|Club Records|Choose .*|Playlists|Listening nights)$/, "club"], [/^(About|Send us a demo|Contact)$/, "journal"]],
  harbour: [[/^The house$/, "home"], [/^(See the rooms|All rooms|Book .*|Offers|See the offers)$/, "rooms"], [/ min read |^(Journal|All stories|About the kitchen|Kitchen)$/, "article"], [/^See the photos$/, "gallery"]],
};
const route = (text) => {
  const named = screens.find((s) => s.name.toLowerCase() === text.toLowerCase());
  if (named) return named.id;
  return (routes[app] ?? []).find(([pattern, id]) => pattern.test(text) && screens.some((s) => s.id === id))?.[1];
};
/** The screen of a link: by its label or its text, else by the heading of a card. */
const target = (el) => {
  if (el.localName === "bk-brand") return screens[0].id;
  const texts = [el.getAttribute("label") || el.textContent, el.getAttribute("heading")].filter(Boolean).map((t) => t.trim().replace(/\s+/g, " "));
  for (const text of texts) { const id = route(text); if (id) return id; }
};
document.getElementById("app").addEventListener("click", (e) => {
  // An example with its own router (Tilewick) opened the link itself.
  if (e.defaultPrevented) return;
  // The link of the app (not the inner <a> of a component): the first element in the document with an href.
  const el = e.composedPath().find((n) => n instanceof Element && n.getRootNode() === document && n.hasAttribute("href"));
  const href = el?.getAttribute("href");
  if (!href?.startsWith("#")) return;
  if (href.length > 1 && document.getElementById(href.slice(1))) return;
  e.preventDefault();
  const id = target(el);
  if (id) go(id);
});

// The page shows in one step: the elements have rendered, and the fonts of the example are there. A slow font does not
// keep the page back for longer than FONT_WAIT: then the text shows in the fallback font first.
const FONT_WAIT = 1500;
const frame = () => new Promise((done) => requestAnimationFrame(done));
// A page in the background draws no frames. It does not wait: nobody sees the change.
if (!document.hidden) {
  await Promise.all([...document.querySelectorAll("#app *, #bar *")].map((node) => node.updateComplete));
  // The layout of the first frame starts the downloads of the fonts.
  await frame();
  await frame();
  await Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, FONT_WAIT))]);
}
document.getElementById("loading").remove();
for (const node of document.querySelectorAll("[data-loading]")) node.removeAttribute("data-loading");
