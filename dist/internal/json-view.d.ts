import { type JsonNode } from "./json.js";
/** The rows that one object or array shows at first, and that "Show more" adds. */
export declare const ROWS = 100;
/** The rows that the first levels and "Expand all" open together. More elements make the page slow. */
export declare const ROW_BUDGET = 1000;
/**
 * The state of a JSON tree: the open nodes, the selected node and the search. `bk-json` renders it. `bk-json-browser`
 * makes one itself and gives it to its `bk-json`, so its toolbar and its tree use the same state.
 */
export declare class JsonView {
    readonly root: JsonNode;
    readonly open: Set<JsonNode>;
    selected: JsonNode | undefined;
    /** The text of the search, in lower case. "" shows no search. */
    query: string;
    matches: readonly JsonNode[];
    /** The index of the current match, -1 without one. */
    current: number;
    private filtering;
    /** The number of rows that a container shows, when it is not `ROWS`. */
    private limits;
    /** The nodes that the filter keeps: the matches, the nodes above them and the content of a matching container. */
    private kept;
    constructor(root: JsonNode);
    /** The nodes of the first level: the content of the root, or the root alone when it has no content. */
    get top(): readonly JsonNode[];
    get match(): JsonNode | undefined;
    get onlyMatches(): boolean;
    set onlyMatches(on: boolean);
    /** Opens the first `levels` levels, until the rows reach the budget. The other nodes close. */
    openLevels(levels?: number): void;
    toggle(node: JsonNode, open: boolean): void;
    /** The rows below a node (undefined: the first level), and the number of nodes that "Show more" can add. */
    rows(parent?: JsonNode): {
        nodes: readonly JsonNode[];
        more: number;
    };
    showMore(parent?: JsonNode): void;
    /** Opens the nodes above `node`, and shows enough rows, so that its row is in the tree. */
    reveal(node: JsonNode): void;
    /** Searches the keys and the values. Upper case and lower case are the same. The first match becomes the current one. */
    search(query: string): void;
    /** Goes to the next (1) or the previous (-1) match, around the ends. Returns it. */
    step(by: 1 | -1): JsonNode | undefined;
    private openMatches;
}
//# sourceMappingURL=json-view.d.ts.map