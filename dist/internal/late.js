import { isServer } from "lit";
import { lateTags, warnedTags } from "./define.js";
class LateLoad {
  parts;
  /** True when the modules are loaded. The server never loads them: it renders no optional part. */
  loaded = isServer;
  promise;
  tags;
  constructor(parts, ...tags) {
    this.parts = parts;
    this.tags = tags;
    for (const tag of tags)
      if (parts[tag])
        lateTags.add(tag);
  }
  start() {
    if (this.loaded)
      return void 0;
    this.promise ??= Promise.all(this.tags.map((tag) => this.load(tag))).then(() => {
      this.loaded = true;
    }, (error) => {
      this.loaded = true;
      console.error(error);
    });
    return this.promise;
  }
  load(tag) {
    if (customElements.get(tag))
      return void 0;
    const load = this.parts[tag];
    if (load)
      return load();
    if (!warnedTags.has(tag)) {
      warnedTags.add(tag);
      console.warn(`@bk2k/ui: a feature needs <${tag}>, but no code defines it. Add: import "@bk2k/ui/${tag}.js";`);
    }
    return void 0;
  }
}
function lateLoads(...loads) {
  const running = loads.filter((l) => !!l);
  return running.length ? Promise.all(running) : void 0;
}
export {
  LateLoad,
  lateLoads
};
//# sourceMappingURL=late.js.map
