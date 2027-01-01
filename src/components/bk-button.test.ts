import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../testing.js";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import { setTriggerAria } from "../internal/anchor.js";
import "./bk-button.js";
import type { BkButton } from "./bk-button.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import "./bk-input-text.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import type { BkMenu } from "./bk-menu.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const control = (b: Element) => b.shadowRoot!.querySelector<HTMLElement>("[part=control]")!;
const textSlot = (b: Element) => b.shadowRoot!.querySelector<HTMLElement>(".label")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-button: collapse, floating, quiet", () => {
  it("collapse hides the label below the container width and keeps it as name and tooltip", async () => {
    const host = await mount(`<div style="container-type: inline-size; width: 800px">
      <bk-button collapse icon="add">New document</bk-button><bk-button collapse="sm" icon="add">Small</bk-button></div>`);
    const [md, sm] = [...host.querySelectorAll<BkButton>("bk-button")];
    expect(control(md).getAttribute("aria-label")).toBe("New document");
    expect(control(md).getAttribute("title")).toBe("New document");
    expect(getComputedStyle(textSlot(md)).display).not.toBe("none");
    (host.firstElementChild as HTMLElement).style.width = "600px";
    await new Promise((r) => requestAnimationFrame(r));
    expect(getComputedStyle(textSlot(md)).display).toBe("none");
    expect(getComputedStyle(textSlot(sm)).display).not.toBe("none");
    expect(control(md).getBoundingClientRect().width).toBe(control(md).getBoundingClientRect().height);
    (host.firstElementChild as HTMLElement).style.width = "400px";
    await new Promise((r) => requestAnimationFrame(r));
    expect(getComputedStyle(textSlot(sm)).display).toBe("none");
  });

  it("an icon sits level with the label; the padding on its side gives back the glyph inner space", async () => {
    const host = await mount(`<bk-button icon="add" size="lg">Share</bk-button><bk-button size="lg">Share</bk-button>
      <bk-button size="lg"><bk-icon slot="start" name="add"></bk-icon>Share</bk-button>`);
    const [withIcon, plain, slotted] = [...host.querySelectorAll<BkButton>("bk-button")];
    const icon = withIcon.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
    const label = textSlot(withIcon).getBoundingClientRect(); 
    expect(Math.abs(icon.top + icon.height / 2 - (label.top + label.height / 2))).toBeLessThanOrEqual(0.5);
    const pad = (b: Element, side: "Left" | "Right") => parseFloat(getComputedStyle(control(b))[`padding${side}`]);
    expect(pad(withIcon, "Left")).toBeLessThan(pad(plain, "Left"));
    expect(pad(withIcon, "Right")).toBe(pad(plain, "Right"));
    expect(pad(slotted, "Left")).toBe(pad(withIcon, "Left"));
  });

  it("without collapse the label is not repeated as aria-label", async () => {
    const host = await mount(`<bk-button icon="add">New</bk-button>`);
    expect(control(host.firstElementChild!).hasAttribute("aria-label")).toBe(false);
  });

  it("variant picks the look, tone the colours", async () => {
    const tokens = "--bk-danger-solid: rgb(200, 0, 0); --bk-on-danger: rgb(255, 255, 254); --bk-danger-text: rgb(150, 0, 0); --bk-danger-soft: rgb(250, 220, 220); --bk-text: rgb(3, 3, 3)";
    const host = await mount(`<bk-button variant="solid" tone="danger" style="${tokens}">A</bk-button>
      <bk-button variant="soft" tone="danger" style="${tokens}">B</bk-button>
      <bk-button variant="outline" tone="danger" style="${tokens}">C</bk-button>
      <bk-button variant="ghost" tone="danger" style="${tokens}">D</bk-button>
      <bk-button style="--bk-surface: rgb(1, 1, 1); --bk-text: rgb(2, 2, 2)">E</bk-button>`);
    const buttons = [...host.querySelectorAll("bk-button")];
    for (const b of buttons) await userEvent.unhover(b);
    const [solid, soft, outline, ghost, plain] = buttons.map((b) => {
      control(b).getAnimations().forEach((a) => a.finish());
      return getComputedStyle(control(b));
    });
    expect([solid.backgroundColor, solid.color]).toEqual(["rgb(200, 0, 0)", "rgb(255, 255, 254)"]);
    expect([soft.backgroundColor, soft.color]).toEqual(["rgb(250, 220, 220)", "rgb(3, 3, 3)"]);
    expect([outline.borderTopColor, outline.color]).toEqual(["rgb(200, 0, 0)", "rgb(3, 3, 3)"]);
    expect([ghost.backgroundColor, ghost.color]).toEqual(["rgba(0, 0, 0, 0)", "rgb(150, 0, 0)"]);
    expect(buttons[4].variant).toBe("outline");
    expect(buttons[4].tone).toBe("neutral");
    expect([plain.backgroundColor, plain.color]).toEqual(["rgb(1, 1, 1)", "rgb(2, 2, 2)"]);
  });

  it("a quiet destructive button has a red icon and a label as any other; without an icon the label is red", async () => {
    const host = await mount(`<div style="--bk-danger-text: rgb(150, 0, 0); --bk-on-danger: rgb(255, 255, 254); --bk-text: rgb(3, 3, 3)">
      ${["ghost", "quiet", "soft", "outline"].map((v) => `<bk-button variant="${v}" tone="danger" icon="delete">Delete</bk-button>`).join("")}
      <bk-button variant="ghost" tone="danger" icon="delete" label="Delete"></bk-button>
      <bk-button variant="ghost" tone="danger"><bk-icon slot="start" name="delete"></bk-icon>Delete</bk-button>
      <bk-button variant="quiet" tone="danger">Delete</bk-button>
      <bk-button variant="solid" tone="danger" icon="delete">Delete</bk-button></div>`);
    const colours = [...host.querySelectorAll("bk-button")].map((b) => {
      const icon = b.querySelector("bk-icon") ?? b.shadowRoot!.querySelector("bk-icon");
      return [getComputedStyle(control(b)).color, icon && getComputedStyle(icon).color];
    });
    const calm = ["rgb(3, 3, 3)", "rgb(150, 0, 0)"];
    expect(colours).toEqual([calm, calm, calm, calm, calm, calm, ["rgb(150, 0, 0)", null], ["rgb(255, 255, 254)", "rgb(255, 255, 254)"]]);
  });

  it("the button of an open menu keeps the hover look", async () => {
    const host = await mount(`<bk-button variant="ghost" icon="more-vert" label="More" style="--bk-hover: rgb(1, 2, 3)"></bk-button>`);
    const button = host.querySelector("bk-button")!;
    const tint = async () => {
      await button.updateComplete;
      control(button).getAnimations({ subtree: true }).forEach((a) => a.finish());
      return getComputedStyle(control(button), "::after").backgroundColor;
    };
    await userEvent.unhover(button);
    const rest = await tint();
    setTriggerAria(button, { haspopup: "menu", expanded: true });
    expect(await tint()).toBe("rgb(1, 2, 3)");
    setTriggerAria(button, { haspopup: "menu", expanded: false });
    expect(await tint()).toBe(rest);
  });

  it("floating is a pill on the overlay layer; quiet has no frame", async () => {
    const host = await mount(`<bk-button floating style="--bk-layer-overlay-bg: rgb(9, 9, 9)">Jump</bk-button>
      <bk-button floating icon="add" label="Add"></bk-button>
      <bk-button variant="quiet" style="--bk-text-muted: rgb(1, 2, 3)">Quiet</bk-button>`);
    const [floating, icon, quiet] = [...host.querySelectorAll<HTMLElement>("bk-button")];
    // the pointer may rest where the button renders: :hover would switch quiet to its hover colour
    await userEvent.unhover(quiet);
    [floating, icon, quiet].forEach((b) => control(b).getAnimations().forEach((a) => a.finish()));
    const f = getComputedStyle(control(floating));
    expect(f.backgroundColor).toBe("rgb(9, 9, 9)");
    expect(f.borderTopLeftRadius).toBe("999px");
    expect(f.boxShadow).not.toBe("none");
    expect(getComputedStyle(control(icon)).borderTopLeftRadius).toBe("999px");
    const q = getComputedStyle(control(quiet));
    expect(q.color).toBe("rgb(1, 2, 3)");
    expect(q.borderTopColor).toBe("rgba(0, 0, 0, 0)");
    expect(q.boxShadow).toBe("none");
  });
});

describe("bk-button: aria-current", () => {
  it("passes aria-current to the inner control and shows the pressed look", async () => {
    const host = await mount(`<bk-button id="a" aria-current="page" href="#">2</bk-button><bk-button id="b">3</bk-button>`);
    const a = host.querySelector<BkButton>("#a")!, b = host.querySelector<BkButton>("#b")!;
    expect(control(a).getAttribute("aria-current")).toBe("page");
    expect(control(b).hasAttribute("aria-current")).toBe(false);
    expect(getComputedStyle(control(a)).backgroundColor).not.toBe(getComputedStyle(control(b)).backgroundColor);
    a.removeAttribute("aria-current");
    b.setAttribute("aria-current", "step");
    await a.updateComplete; await b.updateComplete;
    expect(control(a).hasAttribute("aria-current")).toBe(false);
    expect(control(b).getAttribute("aria-current")).toBe("step");
  });
});

describe("bk-button: disabled-reason", () => {
  it("stays focusable, blocks clicks, says why as tooltip and description", async () => {
    const host = await mount(`<bk-button disabled-reason="A group holds at most 4 sessions">Add</bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    let clicks = 0;
    b.addEventListener("click", () => clicks++);
    const c = control(b);
    expect(c.hasAttribute("disabled")).toBe(false);
    expect(c.getAttribute("aria-disabled")).toBe("true");
    expect(b.inactive).toBe(true);
    await new Promise((r) => setTimeout(r, 50));
    expect(c.ariaDescription).toBe("A group holds at most 4 sessions");
    expect(c.hasAttribute("title")).toBe(false);
    await userEvent.keyboard("{Tab}");
    expect(b.shadowRoot!.activeElement).toBe(c);
    await userEvent.keyboard("{Enter}");
    c.click();
    expect(clicks).toBe(0);
    const tip = b.shadowRoot!.querySelector("bk-tooltip")!;
    expect(tip.open).toBe(true);
    expect(getComputedStyle(c).opacity).not.toBe("1");
  });

  it("an icon button shows its label before the reason; removing the reason turns it on", async () => {
    const host = await mount(`<bk-button icon="undo" label="Undo" disabled-reason="Nothing to undo"></bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    expect(b.shadowRoot!.querySelector("bk-tooltip")!.content).toBe("Undo. Nothing to undo");
    expect(control(b).getAttribute("aria-label")).toBe("Undo");
    b.removeAttribute("disabled-reason");
    await b.updateComplete;
    expect(b.shadowRoot!.querySelector("bk-tooltip")!.content).toBe("Undo"); // the label stays a tooltip
    expect(control(b).hasAttribute("aria-disabled")).toBe(false);
    expect(b.inactive).toBe(false);
  });

  it("an icon button with an avatar is round, the avatar fills it and names it", async () => {
    await import("./bk-avatar.js");
    const host = await mount(`<bk-button size="sm"><bk-avatar name="Alex Rivera" size="xl"></bk-avatar></bk-button>
      <bk-button><bk-avatar name="Design" shape="square"></bk-avatar></bk-button><bk-button icon="edit" label="Edit"></bk-button>`);
    const [round, square, plain] = [...host.querySelectorAll<BkButton>("bk-button")];
    // The button learns from slotchange that its slot holds only an avatar.
    await settle();
    await Promise.all([round, square, plain].map((b) => b.updateComplete));
    const box = control(round).getBoundingClientRect();
    const avatar = round.querySelector("bk-avatar")!.getBoundingClientRect();
    expect(box.width).toBe(box.height);
    expect(avatar.width).toBe(box.width - 4);
    expect(Math.abs(avatar.left + avatar.width / 2 - (box.left + box.width / 2))).toBeLessThan(0.6);
    expect(parseFloat(getComputedStyle(control(round)).borderRadius)).toBeGreaterThanOrEqual(box.height / 2);
    expect(getComputedStyle(control(square)).borderRadius).toBe(getComputedStyle(control(plain)).borderRadius);
    // The avatar names the button: no label covers it.
    expect(control(round).hasAttribute("aria-label")).toBe(false);
    expect(internals(round.querySelector("bk-avatar")!).ariaLabel).toBe("Alex Rivera");
  });

  it("a link with a reason has no href and stays focusable", async () => {
    const host = await mount(`<bk-button href="/next" disabled-reason="No next page">Next</bk-button>`);
    const c = control(host.querySelector("bk-button")!);
    expect(c.hasAttribute("href")).toBe(false);
    expect(c.getAttribute("tabindex")).toBe("0");
    expect(c.getAttribute("aria-disabled")).toBe("true");
  });
});

describe("bk-button: block", () => {
  it('align="start" puts the content at the start and lets a long label wrap', async () => {
    const host = await mount(`<div style="width: 200px"><bk-button block align="start">Yes, and don't ask again for this host in any sandbox</bk-button></div>`);
    const c = control(host.querySelector("bk-button")!);
    expect(getComputedStyle(c).textWrapMode).toBe("wrap");
    expect(getComputedStyle(c).justifyContent).toBe("start");
    expect(c.getBoundingClientRect().height).toBeGreaterThan(40);
    expect(c.getBoundingClientRect().width).toBe(200);
  });

  it("wraps by default; --bk-button-text-wrap: nowrap keeps one line", async () => {
    const one = await mount(`<div style="width: 200px; --bk-button-text-wrap: nowrap"><bk-button block>Yes, and don't ask again for this host in any sandbox</bk-button></div>`);
    expect(getComputedStyle(control(one.querySelector("bk-button")!)).textWrapMode).toBe("nowrap");
    const host = await mount(`<div style="width: 200px; --bk-button-justify: start"><bk-button block>Yes, and don't ask again for this host in any sandbox</bk-button></div>`);
    const c = control(host.querySelector("bk-button")!);
    expect(getComputedStyle(c).textWrapMode).toBe("wrap");
    expect(getComputedStyle(c).justifyContent).toBe("start");
    expect(c.getBoundingClientRect().height).toBeGreaterThan(40);
    expect(c.getBoundingClientRect().width).toBe(200);
  });
});

describe("bk-button: pressed", () => {
  it("a toggle announces aria-pressed also while off; a plain button has none", async () => {
    const host = await mount(`<bk-button id="plain">Save</bk-button><bk-button id="off" icon="terminal" label="Terminal"></bk-button><bk-button id="on" pressed>Bold</bk-button>`);
    const plain = host.querySelector<BkButton>("#plain")!, off = host.querySelector<BkButton>("#off")!, on = host.querySelector<BkButton>("#on")!;
    off.pressed = false; // as `.pressed=${false}` in a template
    await off.updateComplete;
    expect(control(plain).hasAttribute("aria-pressed")).toBe(false);
    expect(control(off).getAttribute("aria-pressed")).toBe("false");
    expect(control(on).getAttribute("aria-pressed")).toBe("true");
    on.removeAttribute("pressed");
    off.pressed = true;
    await on.updateComplete; await off.updateComplete;
    expect(control(on).getAttribute("aria-pressed")).toBe("false");
    expect(control(off).getAttribute("aria-pressed")).toBe("true");
    expect(off.hasAttribute("pressed")).toBe(true);
  });

  it("pressed=\"false\" in markup is an unpressed toggle, as aria-pressed; the property false writes no attribute", async () => {
    const host = await mount(`<bk-button id="off" pressed="false">Bold</bk-button><bk-button id="on" pressed="true">Italic</bk-button><bk-button id="plain">Save</bk-button>`);
    const off = host.querySelector<BkButton>("#off")!, on = host.querySelector<BkButton>("#on")!, plain = host.querySelector<BkButton>("#plain")!;
    expect([off.pressed, on.pressed, plain.pressed]).toEqual([false, true, undefined]);
    expect(control(off).getAttribute("aria-pressed")).toBe("false");
    expect(control(on).getAttribute("aria-pressed")).toBe("true");
    // The unpressed toggle has the look of a plain button.
    expect(getComputedStyle(control(off)).backgroundColor).toBe(getComputedStyle(control(plain)).backgroundColor);
    expect(getComputedStyle(control(on)).backgroundColor).not.toBe(getComputedStyle(control(plain)).backgroundColor);
    on.pressed = false;
    await on.updateComplete;
    expect(on.hasAttribute("pressed")).toBe(false);
    expect(control(on).getAttribute("aria-pressed")).toBe("false");
  });

  it("the pressed look follows the tone: the soft background and the text of the tone; neutral uses the accent", async () => {
    const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];
    const host = await mount(tones.map((t) => `<bk-button tone="${t}" pressed>On</bk-button><bk-button tone="${t}" variant="soft">Soft</bk-button>`).join("")
      + `<bk-button tone="accent" variant="soft">Accent</bk-button><bk-button tone="danger" pressed style="--bk-button-pressed-bg: rgb(1, 2, 3)">Token</bk-button>`);
    const buttons = [...host.querySelectorAll<BkButton>("bk-button")];
    const look = (b: BkButton) => { const cs = getComputedStyle(control(b)); return [cs.backgroundColor, cs.color]; };
    const accentSoft = look(buttons[tones.length * 2]);
    tones.forEach((t, i) => {
      expect(look(buttons[i * 2]), t).toEqual(t === "neutral" ? accentSoft : look(buttons[i * 2 + 1]));
    });
    expect(getComputedStyle(control(buttons.at(-1)!)).backgroundColor).toBe("rgb(1, 2, 3)");
  });

  it("loading shows only the spinner: the label, the icons and slotted content hide, the name and the size stay", async () => {
    const host = await mount(`<bk-button icon="save" icon-end="chevron-down">Save</bk-button>
      <bk-button><span slot="start">★</span>Star</bk-button>
      <bk-button icon="send" label="Send"></bk-button>`);
    const [save, star, send] = [...host.querySelectorAll<BkButton>("bk-button")];
    const width = save.offsetWidth;
    document.documentElement.style.setProperty("--bk-loading-delay", "0ms");
    document.documentElement.style.setProperty("--bk-loading-min", "0ms");
    for (const b of [save, star, send]) b.loading = true;
    await settled(host);
    const opacity = (el: Element) => getComputedStyle(el).opacity;
    expect(opacity(textSlot(save))).toBe("0");
    expect([...save.shadowRoot!.querySelectorAll(".content bk-icon")].map(opacity)).toEqual(["0", "0"]);
    expect(opacity(star.querySelector("[slot=start]")!)).toBe("0");
    expect(opacity(send.shadowRoot!.querySelector(".content bk-icon")!)).toBe("0");
    for (const b of [save, star, send]) expect(opacity(b.shadowRoot!.querySelector(".spinner")!)).toBe("1");
    expect(save.offsetWidth).toBe(width);
    expect(control(send).getAttribute("aria-label")).toBe("Send");
    expect(control(save).getAttribute("aria-busy")).toBe("true");
    save.loading = false;
    await save.updateComplete;
    expect(opacity(textSlot(save))).toBe("1");
    document.documentElement.style.removeProperty("--bk-loading-delay");
    document.documentElement.style.removeProperty("--bk-loading-min");
  });

  it("loading blocks at once, but the spinner waits for the delay and a short load never shows it", async () => {
    const host = await mount(`<bk-button>Save</bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    b.loading = true;
    await b.updateComplete;
    expect(control(b).getAttribute("aria-busy")).toBe("true");
    expect(b.shadowRoot!.querySelector(".spinner")).toBeNull();
    b.loading = false;
    await b.updateComplete;
    await new Promise((r) => setTimeout(r, 300));
    expect(b.shadowRoot!.querySelector(".spinner")).toBeNull();
    b.loading = true;
    await new Promise((r) => setTimeout(r, 300));
    await b.updateComplete;
    expect(b.shadowRoot!.querySelector(".spinner")).not.toBeNull();
    b.loading = false;
    await b.updateComplete;
    expect(b.shadowRoot!.querySelector(".spinner")).not.toBeNull(); // the minimum time
    await new Promise((r) => setTimeout(r, 500));
    await b.updateComplete;
    expect(b.shadowRoot!.querySelector(".spinner")).toBeNull();
  });
});

describe("bk-button: icon only", () => {
  it("an icon and no text make a square; text, an end icon or an end slot keep the label form", async () => {
    const host = await mount(`<bk-button id="icon" icon="edit" label="Edit"></bk-button>
      <bk-button id="slotted" label="Star"><bk-icon name="star"></bk-icon></bk-button>
      <bk-button id="text" icon="edit">Edit</bk-button>
      <bk-button id="end" icon="edit" icon-end="chevron-down" label="Edit"></bk-button>`);
    await settle();
    const square = (id: string) => control(host.querySelector(`#${id}`)!).classList.contains("icon-only");
    expect(square("icon")).toBe(true);
    expect(square("slotted")).toBe(true);
    expect(square("text")).toBe(false);
    expect(square("end")).toBe(false);
    const box = control(host.querySelector("#icon")!).getBoundingClientRect();
    expect(box.width).toBe(box.height);
    expect(control(host.querySelector("#icon")!).getAttribute("aria-label")).toBe("Edit");
  });

  it("text added later turns the square back into a labelled button", async () => {
    const host = await mount(`<bk-button icon="edit" label="Edit"></bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    b.append("Edit");
    await settle();
    await b.updateComplete;
    expect(control(b).classList.contains("icon-only")).toBe(false);
  });

});

describe("bk-button: count and dot", () => {
  it("shows a count badge capped at 99+ and adds it to the description", async () => {
    const host = await mount(`<bk-button icon="notifications" label="Alerts" count="3"></bk-button><bk-button icon="notifications" label="Alerts" count="150"></bk-button>
      <bk-button icon="notifications" label="Alerts" count="0"></bk-button>`);
    const [a, b, c] = [...host.querySelectorAll<BkButton>("bk-button")];
    const badge = (x: Element) => x.shadowRoot!.querySelector<HTMLElement>("[part=count]");
    expect(badge(a)!.getAttribute("data-count")).toBe("3");
    expect(badge(b)!.getAttribute("data-count")).toBe("99+");
    expect(badge(c)).toBeNull();
    expect(control(a).getAttribute("aria-description")).toBe("3 new");
    expect(control(b).getAttribute("aria-description")).toBe("150 new");
    expect(control(a).getAttribute("aria-label")).toBe("Alerts");
    const box = control(a).getBoundingClientRect();
    expect(box.width).toBe(box.height);
    const r = badge(a)!.getBoundingClientRect();
    expect(r.top).toBeLessThan(box.top + box.height / 2);
    expect(r.left).toBeGreaterThan(box.left + box.width / 2);
  });

  it("the dot of a ghost button sits on the corner of the icon, that of an outline button on the corner of the box", async () => {
    const host = await mount(["ghost", "quiet", "outline"].flatMap((v) => ["sm", "md", "lg"].map((s) => `<bk-button variant="${v}" size="${s}" icon="notifications" label="Alerts" dot></bk-button>`)).join(""));
    for (const el of host.querySelectorAll<BkButton>("bk-button")) {
      const at = (sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
      const dot = at(".dot");
      const corner = el.variant === "outline" ? el.getBoundingClientRect() : at("bk-icon");
      expect(Math.abs((dot.left + dot.right) / 2 - corner.right), `${el.variant} ${el.size}`).toBeLessThanOrEqual(2);
      expect(Math.abs((dot.top + dot.bottom) / 2 - corner.top), `${el.variant} ${el.size}`).toBeLessThanOrEqual(2);
    }
  });

  it("shows a dot and says so", async () => {
    const host = await mount(`<bk-button icon="notifications" label="Alerts" dot></bk-button><bk-button label="Save" dot>Save</bk-button>`);
    const [a, b] = [...host.querySelectorAll<BkButton>("bk-button")];
    expect(a.shadowRoot!.querySelector(".dot")).not.toBeNull();
    expect(control(a).getAttribute("aria-description")).toBe("New activity");
    // only an icon-only button carries badges
    expect(b.shadowRoot!.querySelector(".dot")).toBeNull();
    expect(control(b).hasAttribute("aria-description")).toBe(false);
  });

  it("speaks German", async () => {
    const host = await mount(`<div lang="de"><bk-button icon="notifications" label="Hinweise" count="1500"></bk-button></div>`);
    expect(control(host.querySelector("bk-button")!).getAttribute("aria-description")).toBe("1.500 neu");
  });
});

describe("bk-button icon-only tooltip and size floor", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows the label of an icon-only button as a tooltip, with no native title", async () => {
    const host = await mount(`<bk-button icon="plus" label="Add item"></bk-button><bk-button>Save</bk-button>`);
    const [icon, text] = [...host.querySelectorAll("bk-button")] as BkButton[];
    const tip = icon.shadowRoot!.querySelector("bk-tooltip")!;
    expect(tip.content).toBe("Add item");
    expect(icon.shadowRoot!.querySelector("button")!.getAttribute("aria-label")).toBe("Add item");
    expect(icon.shadowRoot!.querySelector("button")!.hasAttribute("title")).toBe(false);
    expect(text.shadowRoot!.querySelector("bk-tooltip")).toBeNull();
  });

  it("hide-tooltip switches off the tooltip and the native title, and keeps the name", async () => {
    const host = await mount(`<bk-button icon="plus" label="Add item" hide-tooltip></bk-button>`);
    const b = host.querySelector("bk-button") as BkButton;
    expect(b.hideTooltip).toBe(true);
    expect(b.shadowRoot!.querySelector("bk-tooltip")).toBeNull();
    const c = b.shadowRoot!.querySelector("button")!;
    expect(c.hasAttribute("title")).toBe(false);
    expect(c.getAttribute("aria-label")).toBe("Add item");
  });

  it("a popup trigger gets the tooltip, no native title", async () => {
    const host = await mount(`<bk-button icon="plus" label="Add item"></bk-button>`);
    const b = host.querySelector("bk-button") as BkButton;
    b.forwardAria({ haspopup: "menu", expanded: false });
    await b.updateComplete;
    expect(b.shadowRoot!.querySelector("bk-tooltip")).not.toBeNull();
    expect(b.shadowRoot!.querySelector("button")!.hasAttribute("title")).toBe(false);
  });

  it("a small control is at least 24px at a low control scale", async () => {
    const host = await mount(`<bk-button size="sm" style="--bk-control-scale: 0.5">Small</bk-button>`);
    const control = host.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
    expect(control.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  });

  it("a block button lets its label wrap", async () => {
    const host = await mount(`<div style="width: 120px"><bk-button block>A label that is much too long for one line</bk-button></div>`);
    const control = host.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
    expect(control.getBoundingClientRect().height).toBeGreaterThan(40);
  });

  it("command and commandfor open a native dialog and a bk-dialog without script", async () => {
    const host = await mount(`<bk-button commandfor="native" command="show-modal">Open native</bk-button>
      <dialog id="native"><p>Native</p></dialog>
      <bk-button commandfor="library" command="show-modal">Open library</bk-button>
      <bk-dialog id="library" heading="Library"><p>Library</p></bk-dialog>`);
    const [a, b] = [...host.querySelectorAll<BkButton>("bk-button")];
    if (!("commandForElement" in HTMLButtonElement.prototype)) return;
    control(a).click();
    expect(host.querySelector<HTMLDialogElement>("#native")!.open).toBe(true);
    host.querySelector<HTMLDialogElement>("#native")!.close();
    control(b).click();
    await settle();
    expect(host.querySelector<BkDialog>("#library")!.open).toBe(true);
  });
});

describe("bk-button type=file", () => {
  const input = (b: BkButton) => b.shadowRoot!.querySelector<HTMLInputElement>("input[type=file]")!;
  const choose = (b: BkButton, names: string[]) => {
    const dt = new DataTransfer();
    for (const n of names) dt.items.add(new File(["x"], n));
    input(b).files = dt.files;
    input(b).dispatchEvent(new Event("change"));
  };

  it("opens the file dialog on a click, once, and passes accept and multiple", async () => {
    const host = await mount(`<bk-button type="file" accept="image/*" multiple icon="attach-file" label="Attach files"></bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    await b.updateComplete;
    expect(input(b).accept).toBe("image/*");
    expect(input(b).multiple).toBe(true);
    let opened = 0, clicks = 0;
    input(b).click = () => { opened++; };
    b.addEventListener("click", () => clicks++);
    await userEvent.click(b);
    expect(opened).toBe(1);
    expect(clicks).toBe(1);
  });

  it("fires change with the files, and again for the same file", async () => {
    const host = await mount(`<bk-button type="file" label="Attach">Attach</bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    await b.updateComplete;
    const seen: string[][] = [];
    host.addEventListener("change", (e) => seen.push((e.target as BkButton).files.map((f) => f.name)));
    choose(b, ["a.txt", "b.png"]);
    choose(b, ["a.txt"]);
    expect(seen).toEqual([["a.txt", "b.png"], ["a.txt"]]);
    expect(input(b).value).toBe("");
  });

  it("keeps the input event of its inner file input inside: only change leaves the button", async () => {
    const host = await mount(`<bk-button type="file" label="Attach files"></bk-button>`);
    const b = host.querySelector("bk-button")!;
    const seen: string[] = [];
    host.addEventListener("input", () => seen.push("input"));
    input(b).dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    expect(seen).toEqual([]);
  });

  it("fires cancel on the button, not bubbling, and opens nothing while disabled", async () => {
    const host = await mount(`<bk-button type="file" disabled>Attach</bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    await b.updateComplete;
    let onHost = 0, onButton = 0;
    host.addEventListener("cancel", () => onHost++);
    b.addEventListener("cancel", () => onButton++);
    input(b).dispatchEvent(new Event("cancel", { bubbles: true }));
    expect([onButton, onHost]).toEqual([1, 0]);
    let opened = 0;
    input(b).click = () => { opened++; };
    b.showPicker();
    expect(opened).toBe(0);
  });
});

describe("bk-button: aria-expanded and aria-controls on the host", () => {
  it("passes them to the inner control; a popup that controls the button wins", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-button aria-expanded="false" aria-controls="panel-1">Details</bk-button><div id="panel-1" hidden>Text</div>`;
    document.body.append(host);
    const el = host.querySelector<BkButton>("bk-button")!;
    await el.updateComplete;
    const control = el.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
    expect(control.getAttribute("aria-expanded")).toBe("false");
    expect(control.ariaControlsElements).toEqual([host.querySelector("#panel-1")]);
    el.setAttribute("aria-expanded", "true");
    await el.updateComplete;
    expect(control.getAttribute("aria-expanded")).toBe("true");
    el.forwardAria({ expanded: false });
    await el.updateComplete;
    expect(control.getAttribute("aria-expanded")).toBe("false");
    host.remove();
  });
});

describe("bk-button collapse with only an end icon", () => {
  it("keeps the end icon when the container is narrow; a start icon hides the end icon", async () => {
    const host = document.createElement("div");
    host.style.cssText = "container-type: inline-size; width: 300px";
    host.innerHTML = `<bk-button collapse icon-end="arrow-forward">Next</bk-button><bk-button collapse icon="add" icon-end="arrow-forward">Add</bk-button>`;
    document.body.append(host);
    const [endOnly, both] = [...host.querySelectorAll<BkButton>("bk-button")];
    await endOnly.updateComplete; await both.updateComplete;
    const icon = (b: BkButton, slot: string) => b.shadowRoot!.querySelector(`slot[name='${slot}'] bk-icon`)!.getBoundingClientRect();
    expect(icon(endOnly, "end").width).toBeGreaterThan(0);
    expect(endOnly.shadowRoot!.querySelector<HTMLElement>(".label")!.getBoundingClientRect().width).toBe(0);
    expect(icon(both, "start").width).toBeGreaterThan(0);
    expect(icon(both, "end").width).toBe(0);
    host.remove();
  });
});

describe("bk-button: the default button of a form", () => {
  /** A form that counts its submissions and keeps the entries of the last one. */
  async function form(markup: string) {
    const host = await mount(`<form>${markup}</form>`);
    const f = host.querySelector("form")!;
    const sent: { entries: [string, FormDataEntryValue][] }[] = [];
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      sent.push({ entries: [...new FormData(f, (e as SubmitEvent).submitter).entries()] });
    });
    return { f, sent };
  }
  const enterIn = async (el: HTMLElement) => {
    el.focus();
    await userEvent.keyboard("{Enter}");
    await new Promise((r) => setTimeout(r, 20));
  };

  it("Enter in a native field of a form with two fields clicks the submit bk-button", async () => {
    const { f, sent } = await form(`<input name="a" value="1"><input name="b"><bk-button type="submit" name="action" value="save">Save</bk-button>`);
    await enterIn(f.querySelector<HTMLInputElement>("[name=a]")!);
    expect(sent).toHaveLength(1);
    expect(sent[0].entries).toEqual([["a", "1"], ["b", ""], ["action", "save"]]);
  });

  it("a disabled, loading or off submit bk-button blocks Enter, as a disabled default button", async () => {
    for (const state of ["disabled", "loading", `disabled-reason="Fill in the form"`]) {
      const { f, sent } = await form(`<input name="a"><input name="b"><bk-button type="submit" ${state}>Save</bk-button>`);
      await enterIn(f.querySelector<HTMLInputElement>("[name=a]")!);
      expect(sent, state).toHaveLength(0);
      document.body.innerHTML = "";
    }
    // Also with one field, where the browser submits without a default button.
    const { f, sent } = await form(`<input name="a"><bk-button type="submit" disabled>Save</bk-button>`);
    await enterIn(f.querySelector<HTMLInputElement>("[name=a]")!);
    expect(sent).toHaveLength(0);
  });

  it("the first submit button in tree order is the default button: a native one before it stays the default", async () => {
    const { f, sent } = await form(`<input name="a"><input name="b"><button type="submit" name="native" value="1" disabled>Native</button><bk-button type="submit">Save</bk-button>`);
    await enterIn(f.querySelector<HTMLInputElement>("[name=a]")!);
    expect(sent).toHaveLength(0);
    f.querySelector("button")!.disabled = false;
    await enterIn(f.querySelector<HTMLInputElement>("[name=a]")!);
    expect(sent).toHaveLength(1);
    expect(sent[0].entries).toContainEqual(["native", "1"]);
  });

  it("Enter in bk-input-text clicks the default button and respects a disabled one", async () => {
    const { f, sent } = await form(`<bk-input-text name="a" label="A" value="x"></bk-input-text><bk-input-text name="b" label="B"></bk-input-text>
      <bk-button type="submit" name="action" value="send">Send</bk-button>`);
    const [a] = [...f.querySelectorAll<HTMLElement>("bk-input-text")];
    const button = f.querySelector<BkButton>("bk-button")!;
    await enterIn(a);
    expect(sent).toHaveLength(1);
    expect(sent[0].entries).toContainEqual(["action", "send"]);
    button.disabled = true;
    await button.updateComplete;
    await enterIn(a);
    expect(sent).toHaveLength(1);
    // A disabled native default button blocks it too.
    button.remove();
    f.insertAdjacentHTML("beforeend", `<button type="submit" disabled>Send</button>`);
    await enterIn(a);
    expect(sent).toHaveLength(1);
    f.querySelector("button")!.disabled = false;
    await enterIn(a);
    expect(sent).toHaveLength(2);
  });

  it("a button that is not a submit button is not the default button", async () => {
    const { f, sent } = await form(`<bk-input-text name="a" label="A"></bk-input-text><bk-button type="button" disabled>Other</bk-button>`);
    await enterIn(f.querySelector<HTMLElement>("bk-input-text")!);
    expect(sent).toHaveLength(1);
  });
});

describe("bk-button: a disabled fieldset", () => {
  it("disables the button like a native button and enables it again", async () => {
    const host = await mount(`<form><fieldset disabled><bk-button type="submit">Save</bk-button><bk-button href="#top">Link</bk-button></fieldset></form>`);
    const f = host.querySelector("form")!, fieldset = host.querySelector("fieldset")!;
    const [b, link] = [...host.querySelectorAll<BkButton>("bk-button")];
    let sent = 0;
    f.addEventListener("submit", (e) => { e.preventDefault(); sent++; });
    await b.updateComplete;
    expect((control(b) as HTMLButtonElement).disabled).toBe(true);
    expect(b.inactive).toBe(true);
    expect(b.matches(":disabled")).toBe(true);
    expect(getComputedStyle(control(b)).opacity).not.toBe("1");
    b.click();
    await userEvent.click(b, { force: true }).catch(() => {});
    expect(sent).toBe(0);
    // A link button stays a link, as an <a> in a fieldset.
    expect(link.inactive).toBe(false);
    expect(control(link).getAttribute("href")).toBe("#top");
    fieldset.disabled = false;
    await b.updateComplete;
    expect((control(b) as HTMLButtonElement).disabled).toBe(false);
    expect(getComputedStyle(control(b)).opacity).toBe("1");
    b.click();
    expect(sent).toBe(1);
  });
});

describe("bk-button: a link to a new tab", () => {
  it("has the description that it opens a new tab", async () => {
    const host = await mount(`<bk-button href="https://example.com" target="_blank" icon-end="external">Docs</bk-button><bk-button href="#a">Here</bk-button>`);
    const [blank, same] = [...host.querySelectorAll<BkButton>("bk-button")].map((b) => b.shadowRoot!.querySelector("a")!);
    expect(blank.getAttribute("aria-description")).toBe("(opens in a new tab)");
    expect(same.hasAttribute("aria-description")).toBe(false);
  });
});

describe("bk-button: the tooltip in an overlay", () => {
  it("shows no built-in tooltip in a dialog, also inside the shadow root of another element", async () => {
    if (!customElements.get("x-inner-tool")) {
      customElements.define("x-inner-tool", class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          this.attachShadow({ mode: "open" }).innerHTML = `<bk-button icon="close" label="Next"></bk-button>`;
        }
      });
    }
    const host = await mount(`<bk-dialog><x-inner-tool></x-inner-tool></bk-dialog><x-inner-tool id="outside"></x-inner-tool>`);
    const inner = (el: Element) => el.shadowRoot!.querySelector<BkButton>("bk-button")!;
    const [inDialog, outside] = [...host.querySelectorAll("x-inner-tool")].map(inner);
    await inDialog.updateComplete;
    await outside.updateComplete;
    expect(inDialog.shadowRoot!.querySelector("bk-tooltip")).toBeNull();
    expect(outside.shadowRoot!.querySelector("bk-tooltip")).not.toBeNull();
  });
});


describe("bk-button hover lift and shadow", () => {
  const still = "--bk-duration-fast: 0s;";
  it("does nothing on hover by default", async () => {
    const host = await mount(`<div style="${still}"><bk-button>Save</bk-button></div>`);
    const c = control(host.querySelector("bk-button")!);
    const rest = getComputedStyle(c).boxShadow;
    await userEvent.hover(c);
    expect(getComputedStyle(c).translate).toMatch(/^(none|0px( 0px)?)$/);
    expect(getComputedStyle(c).boxShadow).toBe(rest);
  });

  it("moves up and changes the shadow on hover with the tokens", async () => {
    const host = await mount(`<div style="${still} --bk-button-lift-hover: 2px; --bk-button-shadow: none; --bk-button-shadow-hover: 0 4px 8px red">
      <bk-button>Save</bk-button><bk-button disabled>Off</bk-button></div>`);
    const [on, off] = [...host.querySelectorAll("bk-button")].map(control);
    await userEvent.hover(document.body); // the pointer of the earlier test can still be over the button
    await settle();
    expect(getComputedStyle(on).boxShadow).toBe("none");
    await userEvent.hover(on);
    expect(getComputedStyle(on).translate).toBe("0px -2px");
    expect(getComputedStyle(on).boxShadow).toContain("0px 4px 8px");
    await userEvent.hover(off);
    expect(getComputedStyle(off).translate).toMatch(/^(none|0px( 0px)?)$/);
    expect(getComputedStyle(off).boxShadow).toBe("none");
  });

  it("a token of the variant moves only the buttons of that variant", async () => {
    const host = await mount(`<div style="${still} --bk-button-shadow: none; --bk-button-solid-lift-hover: 1px; --bk-button-solid-shadow-hover: 0 4px 8px red">
      <bk-button variant="solid">Save</bk-button><bk-button variant="ghost">Cancel</bk-button><bk-button variant="outline">Edit</bk-button></div>`);
    const [solid, ghost, outline] = [...host.querySelectorAll("bk-button")].map(control);
    await userEvent.hover(solid);
    expect(getComputedStyle(solid).translate).toBe("0px -1px");
    expect(getComputedStyle(solid).boxShadow).toContain("0px 4px 8px");
    for (const c of [ghost, outline]) {
      await userEvent.hover(c);
      expect(getComputedStyle(c).translate).toMatch(/^(none|0px( 0px)?)$/);
      expect(getComputedStyle(c).boxShadow).toBe("none");
    }
  });
});

describe("bk-button state expanded", () => {
  it("follows aria-expanded on the host", async () => {
    const host = await mount(`<bk-button>Details</bk-button>`);
    const b = host.querySelector<BkButton>("bk-button")!;
    expect(b.matches(":state(expanded)")).toBe(false);
    b.setAttribute("aria-expanded", "true");
    await b.updateComplete;
    expect(b.matches(":state(expanded)")).toBe(true);
    expect(b.hasAttribute("class")).toBe(false);
    b.setAttribute("aria-expanded", "false");
    await b.updateComplete;
    expect(b.matches(":state(expanded)")).toBe(false);
  });

  it("is set while a menu that the button triggers is open", async () => {
    const host = await mount(`<bk-menu><bk-button slot="trigger" icon-end="chevron-down">More</bk-button><bk-menu-item value="a">A</bk-menu-item></bk-menu>`);
    const menu = host.querySelector<BkMenu>("bk-menu")!;
    const b = host.querySelector<BkButton>("bk-button")!;
    expect(b.matches(":state(expanded)")).toBe(false);
    menu.open = true;
    await menu.updateComplete; await b.updateComplete; await settle();
    expect(b.matches(":state(expanded)")).toBe(true);
    expect(b.shadowRoot!.querySelector("[part=icon-end]")).not.toBeNull();
    menu.open = false;
    await menu.updateComplete; await b.updateComplete; await settle();
    expect(b.matches(":state(expanded)")).toBe(false);
  });
});

describe("bk-button: the accent gradient", () => {
  it("starts at the outer edge of the transparent border: no line of the end colour at the start edge", async () => {
    // With the origin at the padding box, the gradient repeated into the 1px border.
    const host = await mount(`<bk-button variant="solid" tone="accent" style="--bk-gradient: 1; --bk-accent-2: #e8890c">Send</bk-button>`);
    const c = getComputedStyle(control(host.querySelector("bk-button")!));
    expect(c.backgroundImage).toContain("linear-gradient");
    expect(c.backgroundOrigin).toBe("border-box");
  });
});

describe("bk-button flush", () => {
  const icon = (b: Element) => b.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
  it.each(["sm", "md", "lg"])("the icon starts at the edge of the column at size %s, with and without text", async (size) => {
    const host = document.createElement("div");
    host.style.cssText = "display: flex; flex-direction: column; align-items: flex-start; margin: 40px; width: 300px";
    host.innerHTML = `<bk-button flush="start" variant="ghost" size="${size}" icon="search">Search</bk-button><bk-button flush="start" variant="ghost" size="${size}" icon="search" label="Search"></bk-button>`;
    document.body.append(host);
    const buttons = [...host.querySelectorAll("bk-button")];
    await Promise.all(buttons.map((b) => (b as unknown as { updateComplete: Promise<unknown> }).updateComplete));
    for (const b of buttons) expect(icon(b).left).toBeCloseTo(host.getBoundingClientRect().left, 0);
    host.remove();
  });

  it("flush=end puts the end of the icon on the edge", async () => {
    const host = document.createElement("div");
    host.style.cssText = "display: flex; justify-content: flex-end; margin: 40px; width: 300px";
    host.innerHTML = `<bk-button flush="end" variant="ghost" icon="search" label="Search"></bk-button>`;
    document.body.append(host);
    const b = host.querySelector("bk-button")!;
    await (b as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(icon(b).right).toBeCloseTo(host.getBoundingClientRect().right, 0);
    host.remove();
  });
});
