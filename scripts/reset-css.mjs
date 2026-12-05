// Writes dist/reset.css from the tag list of the library (src/internal/cloak.ts), so a new element is in it at once.
// A global reset of an app (`*, ::before, ::after { margin: 0; padding: 0; border: 0 solid }`) is an outer-tree rule.
// An outer-tree rule beats every `:host` rule of a shadow root, whatever the layers. The rule below reverts the
// declarations of the reset on the elements of the library, so the `:host` rules apply again.
import { writeFileSync } from "node:fs";
const { cloakTags } = await import("../dist/internal/cloak.js");
const css = `/* @bk2k/ui: gives the elements of the library their margin, padding and border back after a global CSS reset.
   Import it after the reset, in the same layer. The layer name must be the layer of the reset (Tailwind 4: base).
   :where() adds no specificity: the rule wins over the reset by its order, and the utilities of later layers still win. */
@layer base {
  :where(${cloakTags.join(", ")}) {
    margin: revert-layer;
    padding: revert-layer;
    border: revert-layer;
  }
}
`;
writeFileSync("dist/reset.css", css);
console.log(`wrote dist/reset.css: ${cloakTags.length} elements`);
