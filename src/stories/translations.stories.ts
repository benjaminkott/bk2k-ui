import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { registerTranslations } from "../i18n.js";
import { toast } from "../components/bk-toast-group.js";
import "../components/bk-button.js";
import "../components/bk-chip.js";
import "../components/bk-cluster.js";
import "../components/bk-grid.js";
import "../components/bk-progress.js";
import "../components/bk-select.js";
import "../components/bk-stack.js";
import "../components/bk-surface.js";

const meta = {
  title: "Foundations/Translations",
  parameters: {
    docs: {
      description: {
        component: `Every text a component renders itself (close buttons, remove buttons, announcements, validation messages, …) comes from a translation catalog.

- The language is the closest \`lang\` attribute (through shadow roots), else \`<html lang>\`. Changing it re-renders everything.
- English and German ship with the library. Add languages or override single texts with \`registerTranslations(locale, messages)\` from \`@bk2k/ui/i18n.js\`.
- Per-instance attributes such as \`close-label\` or \`remove-label\` win over the catalog.
- Numbers and dates are formatted with \`Intl\` in the same locale.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const sample = (lang: string) => html`<bk-surface lang=${lang} padding="4"><bk-stack>
  <strong>lang="${lang}"</strong>
  <bk-cluster><bk-chip removable>Lit</bk-chip><bk-chip removable tone="accent">Tokens</bk-chip></bk-cluster>
  <bk-progress value="62" show-value label="Upload"></bk-progress>
  <bk-select label="Plan" required placeholder="—"><option>A</option></bk-select>
  <bk-button @click=${(e: Event) => (e.target as HTMLElement).closest("bk-stack")!.querySelector("bk-select")!.reportValidity()}>Validate</bk-button>
</bk-stack></bk-surface>`;

export const SideBySide: StoryObj = {
  name: "Side by side",
  render: () => {
    registerTranslations("fr", { removeItem: "Retirer {item}", selectRequired: "Veuillez choisir un élément.", progress: "Progression" });
    return html`<bk-grid min="240px">${sample("en")}${sample("de")}${sample("fr")}</bk-grid>`;
  },
};

export const SwitchLanguage: StoryObj = {
  name: "Switch <html lang>",
  render: () => html`<bk-cluster>
    <bk-button @click=${() => { document.documentElement.lang = "de"; toast("Sprache: Deutsch"); }}>Deutsch</bk-button>
    <bk-button @click=${() => { document.documentElement.lang = "en"; toast("Language: English"); }}>English</bk-button>
  </bk-cluster>`,
};
