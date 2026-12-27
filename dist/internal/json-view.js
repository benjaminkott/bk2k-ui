import { isContainer } from "./json.js";
const ROWS = 100;
const ROW_BUDGET = 1e3;
const OPEN_MATCHES = 200;
class JsonView {
  root;
  open = /* @__PURE__ */ new Set();
  selected;
  /** The text of the search, in lower case. "" shows no search. */
  query = "";
  matches = [];
  /** The index of the current match, -1 without one. */
  current = -1;
  filtering = false;
  /** The number of rows that a container shows, when it is not `ROWS`. */
  limits = /* @__PURE__ */ new Map();
  /** The nodes that the filter keeps: the matches, the nodes above them and the content of a matching container. */
  kept = /* @__PURE__ */ new Set();
  constructor(root) {
    this.root = root;
  }
  /** The nodes of the first level: the content of the root, or the root alone when it has no content. */
  get top() {
    return this.root.children.length ? this.root.children : [this.root];
  }
  get match() {
    return this.matches[this.current];
  }
  get onlyMatches() {
    return this.filtering;
  }
  set onlyMatches(on) {
    this.filtering = on;
    this.openMatches();
  }
  /** Opens the first `levels` levels, until the rows reach the budget. The other nodes close. */
  openLevels(levels = Number.POSITIVE_INFINITY) {
    this.open.clear();
    this.limits.clear();
    let level = this.top;
    let rows = Math.min(level.length, ROWS);
    for (let depth = 1; depth < levels && level.length; depth++) {
      const next = [];
      for (const node of level) {
        if (!node.children.length)
          continue;
        const count = Math.min(node.children.length, ROWS);
        if (rows + count > ROW_BUDGET)
          return;
        rows += count;
        this.open.add(node);
        next.push(...node.children.slice(0, ROWS));
      }
      level = next;
    }
  }
  toggle(node, open) {
    if (open)
      this.open.add(node);
    else
      this.open.delete(node);
  }
  /** The rows below a node (undefined: the first level), and the number of nodes that "Show more" can add. */
  rows(parent) {
    const all = parent ? parent.children : this.top;
    const list = this.filtering && this.query ? all.filter((n) => this.kept.has(n)) : all;
    const limit = this.limits.get(parent ?? this.root) ?? ROWS;
    return { nodes: list.length > limit ? list.slice(0, limit) : list, more: Math.max(0, list.length - limit) };
  }
  showMore(parent) {
    const key = parent ?? this.root;
    this.limits.set(key, (this.limits.get(key) ?? ROWS) + ROWS);
  }
  /** Opens the nodes above `node`, and shows enough rows, so that its row is in the tree. */
  reveal(node) {
    for (let n = node; n?.parent; n = n.parent) {
      const parent = n.parent;
      if (parent.parent)
        this.open.add(parent);
      const at = parent.children.indexOf(n);
      const limit = this.limits.get(parent) ?? ROWS;
      if (at >= limit)
        this.limits.set(parent, Math.ceil((at + 1) / ROWS) * ROWS);
    }
  }
  /** Searches the keys and the values. Upper case and lower case are the same. The first match becomes the current one. */
  search(query) {
    this.query = query.toLowerCase();
    const found = [];
    const visit = (node) => {
      const key = typeof node.key === "string" && node.key.toLowerCase().includes(this.query);
      if (key || !isContainer(node) && node.text.toLowerCase().includes(this.query))
        found.push(node);
      node.children.forEach(visit);
    };
    if (this.query)
      visit(this.root);
    this.matches = found;
    this.current = -1;
    this.kept.clear();
    const keepAll = (node) => {
      if (this.kept.has(node) && !isContainer(node))
        return;
      this.kept.add(node);
      node.children.forEach(keepAll);
    };
    for (const node of found) {
      for (let n = node.parent; n && !this.kept.has(n); n = n.parent)
        this.kept.add(n);
      keepAll(node);
    }
    this.openMatches();
  }
  /** Goes to the next (1) or the previous (-1) match, around the ends. Returns it. */
  step(by) {
    const n = this.matches.length;
    if (!n)
      return void 0;
    this.current = this.current < 0 ? by > 0 ? 0 : n - 1 : (this.current + by + n) % n;
    this.reveal(this.matches[this.current]);
    return this.match;
  }
  openMatches() {
    if (!this.filtering || !this.query)
      return;
    for (const node of this.matches.slice(0, OPEN_MATCHES))
      for (let n = node.parent; n?.parent; n = n.parent)
        this.open.add(n);
  }
}
export {
  JsonView,
  ROWS,
  ROW_BUDGET
};
//# sourceMappingURL=json-view.js.map
