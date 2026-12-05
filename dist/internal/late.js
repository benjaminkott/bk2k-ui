import { isServer } from "lit";
class LateLoad {
  load;
  /** True when the modules are loaded. The server never loads them: it renders no optional part. */
  loaded = isServer;
  promise;
  constructor(load) {
    this.load = load;
  }
  start() {
    if (this.loaded)
      return void 0;
    this.promise ??= this.load().then(() => {
      this.loaded = true;
    }, (error) => {
      this.loaded = true;
      console.error(error);
    });
    return this.promise;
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
