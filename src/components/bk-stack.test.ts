import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../test-utils.js";
import "./bk-stack.js";
import "./bk-grid.js";
import "./bk-card.js";
import "./bk-surface.js";
import "./bk-panel.js";

afterEach(() => { document.body.innerHTML = ""; });

async function mount(content: string) {
  document.body.innerHTML = `<div style="--bk-space-flow: 13px; --bk-space-components: 29px">
    <bk-stack>${content}</bk-stack><bk-grid><div>Reference</div></bk-grid></div>`;
  await settled();
  return document.querySelector("bk-stack")!;
}

describe("bk-stack container rhythm", () => {
  for (const tags of [["bk-card", "bk-card"], ["bk-surface", "bk-surface"], ["bk-panel", "bk-panel"], ["bk-card", "bk-surface", "bk-panel"]]) {
    it(`spaces ${tags.join(" + ")} like containers in a grid`, async () => {
      const stack = await mount(tags.map((tag) => `<${tag}>Project content</${tag}>`).join(""));
      expect(getComputedStyle(stack).rowGap).toBe(getComputedStyle(document.querySelector("bk-grid")!).columnGap);
      const items = [...stack.children];
      for (let i = 1; i < items.length; i++) {
        expect(items[i].getBoundingClientRect().top - items[i - 1].getBoundingClientRect().bottom).toBeCloseTo(29, 0);
      }
    });
  }

  it("updates the rhythm when text is hidden, shown, added or removed", async () => {
    const stack = await mount('<bk-card>Summary</bk-card><p>Explanation</p><bk-surface>Notes</bk-surface>');
    const text = stack.querySelector("p")!;
    expect(getComputedStyle(stack).rowGap).toBe("13px");
    text.hidden = true;
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("29px");
    text.hidden = false;
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("13px");
    text.remove();
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("29px");
    stack.append(text);
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("13px");
  });

  it("keeps wrappers as independent content structures", async () => {
    const stack = await mount("<section><bk-card>Summary</bk-card></section><bk-surface>Notes</bk-surface>");
    expect(getComputedStyle(stack).rowGap).toBe("13px");
  });

  it("reacts when an existing whitespace node becomes visible text", async () => {
    const stack = await mount("<bk-card>Summary</bk-card> <bk-panel>Activity</bk-panel>");
    const text = [...stack.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!;
    expect(getComputedStyle(stack).rowGap).toBe("29px");
    text.textContent = "Explanation";
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("13px");
    text.textContent = " ";
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("29px");
  });

  it("keeps the component token in priority when the structure changes", async () => {
    const stack = await mount("<bk-card>Summary</bk-card><bk-surface>Notes</bk-surface>");
    stack.style.setProperty("--bk-stack-gap", "19px");
    expect(getComputedStyle(stack).rowGap).toBe("19px");
    stack.append(document.createElement("p"));
    await settled();
    expect(getComputedStyle(stack).rowGap).toBe("19px");
  });
});
