// A fresh element has only the attributes that it was given. Lit reflects a property with a
// default (`reflect: true` with `useDefault: true`) only after a set, so the server HTML and the
// hydration of a framework see no attributes that the app did not write.
import { expect, test } from "vitest";
import { LitElement } from "lit";
import "./index.js";
import "./components/bk-button.js";
import { settled } from "./test-utils.js";

/**
 * Attributes that an element still writes on its own host, by tag. None of them is a reflected default. Roles, names,
 * ARIA states, scopes and looks go through `ElementInternals` (`internals.role`, `internals.ariaLabel`, a custom state);
 * computed variables go into a `:host` rule of the shadow root (`setHostVars`).
 * - `tabindex="-1"`: the host is the target of the roving focus of a tree. Only an attribute makes a host focusable.
 * - `popover`: the toasts lie in the top layer. Only the attribute makes an element a popover.
 * An app that renders on a server writes these attributes in its markup: the element then keeps them.
 * BUILDING.md ("Server rendering") lists them, with the attributes on the children of the app.
 */
const allowed: Record<string, string[]> = {
  "bk-toast-group": ["popover"],
  "bk-tree-item": ["tabindex"],
};

test("a fresh element of the library has no attributes on its host", async () => {
  const tags = Object.keys(import.meta.glob("./components/bk-*.ts"))
    .filter((f) => !/\.(test|stories)\.ts$/.test(f))
    .map((f) => f.slice(13, -3));
  const found: Record<string, string[]> = {};
  for (const tag of tags) {
    if (!customElements.get(tag)) continue;
    const el = document.createElement(tag) as LitElement;
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const extra = el.getAttributeNames().filter((a) => !(allowed[tag] ?? []).includes(a));
    if (extra.length) found[tag] = extra.map((a) => `${a}=${el.getAttribute(a)}`);
    el.remove();
  }
  expect(found).toEqual({});
});

test("a reflected property with a default reflects a set value and returns to the default", async () => {
  const el = document.createElement("bk-button") as LitElement & { size: string };
  document.body.append(el);
  await el.updateComplete;
  expect([el.size, el.hasAttribute("size")]).toEqual(["md", false]);
  el.size = "lg";
  await el.updateComplete;
  expect(el.getAttribute("size")).toBe("lg");
  el.removeAttribute("size");
  await el.updateComplete;
  expect([el.size, el.hasAttribute("size")]).toEqual(["md", false]);
  el.remove();
});

test("an element with the attributes of an app writes no attribute of its own on its host", async () => {
  const host = document.createElement("div");
  host.innerHTML = `
    <bk-icon name="home" label="Home"></bk-icon><bk-icon name="home"></bk-icon>
    <bk-avatar name="Alex Rivera" status="online"></bk-avatar><bk-logo name="backoffice"></bk-logo>
    <bk-spinner label="Loading"></bk-spinner><bk-meter value="40"></bk-meter><bk-progress value="40"></bk-progress>
    <bk-brand href="/">Backoffice</bk-brand>
    <bk-swatch-palette palette="ocean"></bk-swatch-palette><bk-grid min="200px" ratio="2:1"><p>a</p><p>b</p></bk-grid>
    <bk-nav orientation="horizontal" label="Site"><bk-nav-item href="#a" current>A</bk-nav-item><bk-nav-divider></bk-nav-divider>
      <bk-nav-group label="G"><bk-nav-item href="#b">B</bk-nav-item><bk-nav-group label="H"><bk-nav-item href="#c">C</bk-nav-item></bk-nav-group></bk-nav-group></bk-nav>
    <bk-nav collapsed label="Rail"><bk-nav-item href="#d" icon="home">D</bk-nav-item></bk-nav>
    <bk-tree aria-label="Files" selection="multiple"><bk-tree-item label="src" expanded><bk-tree-item label="a.ts"></bk-tree-item></bk-tree-item></bk-tree>
    <bk-shell-app><span slot="header">Brand</span><p>x</p></bk-shell-app>
    <bk-segmented value="b" label="Mode"><bk-segmented-item value="a" icon="edit" label="Edit"></bk-segmented-item><bk-segmented-item value="b">B</bk-segmented-item></bk-segmented>
    <bk-dialog alert heading="Delete?">Body</bk-dialog>
    <form><bk-error-summary></bk-error-summary><input required aria-label="Name"></form>
    <bk-menu><bk-button slot="trigger">Menu</bk-button><bk-menu-item description="Second line">Item</bk-menu-item></bk-menu>
    <bk-message-feedback value="up"></bk-message-feedback>
    <bk-avatar-group max="1"><bk-avatar name="A B"></bk-avatar><bk-avatar name="C D"></bk-avatar></bk-avatar-group>
    <bk-page-section band="ink" heading="Band"><p>x</p></bk-page-section><bk-surface layered padding="sm"><p>x</p></bk-surface>
    <bk-shell-sites><a href="#s" aria-current="page">Site</a></bk-shell-sites>
    <bk-text overflow="lines" lines="3">Text</bk-text><bk-facts min="200px"><bk-facts-item label="A">1</bk-facts-item></bk-facts>
    <bk-stat-group min="120px"><bk-stat label="A" value="1"></bk-stat></bk-stat-group>
    <bk-steps><bk-steps-item>One</bk-steps-item><bk-steps-item>Two</bk-steps-item></bk-steps>
    <div style="height:200px"><bk-panel heading="Panel" busy><bk-split><div>a</div><div>b</div></bk-split></bk-panel></div>
    <div style="height:200px"><bk-pane busy><bk-split><div>a</div><div>b</div></bk-split></bk-pane></div>
    <bk-card busy heading="Card">Body</bk-card>`;
  const given = new Map([...host.querySelectorAll("*")].map((el) => [el, el.getAttributeNames()]));
  document.body.append(host);
  await settled(host);
  await new Promise((r) => requestAnimationFrame(r));
  const found: string[] = [];
  for (const [el, names] of given) {
    const own = allowed[el.localName] ?? [];
    const extra = el.getAttributeNames().filter((a) => !names.includes(a) && !own.includes(a));
    if (extra.length) found.push(`${el.localName}: ${extra.map((a) => `${a}=${el.getAttribute(a)}`).join(" ")}`);
  }
  // The shell sets the scroll padding of the document in a stylesheet, not in the `style` attribute of `<html>`.
  if (document.documentElement.hasAttribute("style")) found.push(`html: style=${document.documentElement.getAttribute("style")}`);
  host.remove();
  expect(found).toEqual([]);
});
