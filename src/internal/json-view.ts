import { isContainer, type JsonNode } from "./json.js";

/** The rows that one object or array shows at first, and that "Show more" adds. */
export const ROWS = 100;
/** The rows that the first levels and "Expand all" open together. More elements make the page slow. */
export const ROW_BUDGET = 1000;
/** The branches that "Only matches" opens. */
const OPEN_MATCHES = 200;

/**
 * The state of a JSON tree: the open nodes, the selected node and the search. `bk-json` renders it. `bk-json-browser`
 * makes one itself and gives it to its `bk-json`, so its toolbar and its tree use the same state.
 */
export class JsonView {
  readonly open = new Set<JsonNode>();
  selected: JsonNode | undefined;
  /** The text of the search, in lower case. "" shows no search. */
  query = "";
  matches: readonly JsonNode[] = [];
  /** The index of the current match, -1 without one. */
  current = -1;
  private filtering = false;
  /** The number of rows that a container shows, when it is not `ROWS`. */
  private limits = new Map<JsonNode, number>();
  /** The nodes that the filter keeps: the matches, the nodes above them and the content of a matching container. */
  private kept = new Set<JsonNode>();

  constructor(readonly root: JsonNode) {}

  /** The nodes of the first level: the content of the root, or the root alone when it has no content. */
  get top(): readonly JsonNode[] {
    return this.root.children.length ? this.root.children : [this.root];
  }

  get match(): JsonNode | undefined {
    return this.matches[this.current];
  }

  get onlyMatches() {
    return this.filtering;
  }

  set onlyMatches(on: boolean) {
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
      const next: JsonNode[] = [];
      for (const node of level) {
        if (!node.children.length) continue;
        const count = Math.min(node.children.length, ROWS);
        if (rows + count > ROW_BUDGET) return;
        rows += count;
        this.open.add(node);
        next.push(...node.children.slice(0, ROWS));
      }
      level = next;
    }
  }

  toggle(node: JsonNode, open: boolean) {
    if (open) this.open.add(node);
    else this.open.delete(node);
  }

  /** The rows below a node (undefined: the first level), and the number of nodes that "Show more" can add. */
  rows(parent?: JsonNode): { nodes: readonly JsonNode[]; more: number } {
    const all = parent ? parent.children : this.top;
    const list = this.filtering && this.query ? all.filter((n) => this.kept.has(n)) : all;
    const limit = this.limits.get(parent ?? this.root) ?? ROWS;
    return { nodes: list.length > limit ? list.slice(0, limit) : list, more: Math.max(0, list.length - limit) };
  }

  showMore(parent?: JsonNode) {
    const key = parent ?? this.root;
    this.limits.set(key, (this.limits.get(key) ?? ROWS) + ROWS);
  }

  /** Opens the nodes above `node`, and shows enough rows, so that its row is in the tree. */
  reveal(node: JsonNode) {
    for (let n: JsonNode | undefined = node; n?.parent; n = n.parent) {
      const parent: JsonNode = n.parent;
      if (parent.parent) this.open.add(parent);
      const at = parent.children.indexOf(n);
      const limit = this.limits.get(parent) ?? ROWS;
      if (at >= limit) this.limits.set(parent, Math.ceil((at + 1) / ROWS) * ROWS);
    }
  }

  /** Searches the keys and the values. Upper case and lower case are the same. The first match becomes the current one. */
  search(query: string) {
    this.query = query.toLowerCase();
    const found: JsonNode[] = [];
    const visit = (node: JsonNode) => {
      const key = typeof node.key === "string" && node.key.toLowerCase().includes(this.query);
      if (key || (!isContainer(node) && node.text.toLowerCase().includes(this.query))) found.push(node);
      node.children.forEach(visit);
    };
    if (this.query) visit(this.root);
    this.matches = found;
    this.current = -1;
    this.kept.clear();
    const keepAll = (node: JsonNode) => {
      if (this.kept.has(node) && !isContainer(node)) return;
      this.kept.add(node);
      node.children.forEach(keepAll);
    };
    for (const node of found) {
      for (let n = node.parent; n && !this.kept.has(n); n = n.parent) this.kept.add(n);
      keepAll(node);
    }
    this.openMatches();
  }

  /** Goes to the next (1) or the previous (-1) match, around the ends. Returns it. */
  step(by: 1 | -1): JsonNode | undefined {
    const n = this.matches.length;
    if (!n) return undefined;
    this.current = this.current < 0 ? (by > 0 ? 0 : n - 1) : (this.current + by + n) % n;
    this.reveal(this.matches[this.current]);
    return this.match;
  }

  private openMatches() {
    if (!this.filtering || !this.query) return;
    for (const node of this.matches.slice(0, OPEN_MATCHES)) for (let n = node.parent; n?.parent; n = n.parent) this.open.add(n);
  }
}
