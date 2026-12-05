import { afterEach, describe, expect, it } from "vitest";
import { css, html } from "lit";
import { FormControl, fieldTemplate, describedBy, fieldStyles, base, emit, LocalizeController, nameColors, nameHue } from "./kit.js";
import "./components/bk-avatar.js";

/** A control of an app, built from the kit: a field for a short code. */
class AppCodeField extends FormControl {
  static properties = { ...FormControl.properties, value: {}, label: {}, hint: {} };
  declare value: string;
  declare label: string;
  declare hint: string;
  defaultValue = "";
  i18n = new LocalizeController(this);

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.hint = "";
  }

  static styles = [base, fieldStyles, css`:host { display: block; }`];

  connectedCallback() {
    super.connectedCallback();
    this.defaultValue = this.getAttribute("value") ?? "";
  }

  protected get control() { return this.renderRoot?.querySelector("input") ?? null; }
  protected formValue() { return this.value || null; }
  protected resetValue() { this.value = this.defaultValue; }
  protected restoreValue(state: string) { this.value = state; }

  private onInput(e: Event) {
    this.value = (e.target as HTMLInputElement).value;
    emit(this, "input");
  }

  render() {
    const error = this.validationText;
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText,
      labelFor: "control",
      control: html`<input id="control" .value=${this.value} ?required=${this.required} ?disabled=${this.isDisabled}
        aria-describedby=${describedBy(this.fieldHint(this.hint), error) ?? ""} @input=${this.onInput}>`,
    });
  }
}
customElements.define("app-code-field", AppCodeField);

afterEach(() => (document.body.innerHTML = ""));

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const field = document.querySelector<AppCodeField>("app-code-field")!;
  await field.updateComplete;
  return { form: document.querySelector("form")!, field };
}

describe("kit", () => {
  it("lets an app build a form control: value, required, reset and the message of the field", async () => {
    const { form, field } = await mount(`<form><app-code-field name="code" label="Code" required value="A1"></app-code-field></form>`);
    field.value = "A1";
    await field.updateComplete;
    expect(new FormData(form).get("code")).toBe("A1");

    field.value = "";
    await field.updateComplete;
    expect(field.checkValidity()).toBe(false);
    expect(field.reportValidity()).toBe(false);
    await field.updateComplete;
    expect(field.shadowRoot!.getElementById("error")!.textContent).toBe("Enter a value.");
    expect(field.shadowRoot!.querySelector("input")!.getAttribute("aria-describedby")).toBe("error");
    expect(field.shadowRoot!.querySelector(".req .sr-only")!.textContent).toContain("required");

    form.reset();
    await field.updateComplete;
    expect(field.value).toBe("A1");
    expect(field.checkValidity()).toBe(true);
  });

  it("follows a disabled fieldset like a native control", async () => {
    const { field } = await mount(`<form><fieldset disabled><app-code-field name="code" label="Code"></app-code-field></fieldset></form>`);
    await field.updateComplete;
    expect(field.shadowRoot!.querySelector("input")!.disabled).toBe(true);
  });
});

describe("nameColors", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("gives the same colours as bk-avatar for the same name, in light and dark", async () => {
    expect(nameHue("Alex Rivera")).toBe(nameHue("Alex Rivera"));
    for (const scheme of ["light", "dark"]) {
      document.body.innerHTML = `<div style="color-scheme: ${scheme}"><bk-avatar name="Alex Rivera"></bk-avatar><div id="cover"></div></div>`;
      const avatar = document.querySelector("bk-avatar")!;
      await avatar.updateComplete;
      const cover = document.getElementById("cover")!;
      const { bg, fg } = nameColors("Alex Rivera");
      cover.style.background = bg;
      cover.style.color = fg;
      expect(getComputedStyle(cover).backgroundColor).toBe(getComputedStyle(avatar).backgroundColor);
      expect(getComputedStyle(cover).color).toBe(getComputedStyle(avatar).color);
    }
  });
});
