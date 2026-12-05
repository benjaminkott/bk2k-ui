import { isServer } from "lit";
import { adoptTokens } from "../tokens.js";
import { renderOverServerHtml } from "./server.js";
function define(tag, ctor) {
  adoptTokens();
  if (customElements.get(tag))
    return;
  if (!isServer)
    renderOverServerHtml(ctor);
  customElements.define(tag, ctor);
}
export {
  define
};
//# sourceMappingURL=define.js.map
