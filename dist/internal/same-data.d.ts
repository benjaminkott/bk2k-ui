import type { PropertyDeclaration } from "lit";
/** Whether two values have the same content. */
export declare function sameData(a: unknown, b: unknown): boolean;
/**
 * `hasChanged` for a property with data. A template of an app often makes a new list or object with the same content on
 * each render. The element then has nothing to do. It keeps the new object, but it does not render again.
 */
export declare const dataChanged: NonNullable<PropertyDeclaration["hasChanged"]>;
//# sourceMappingURL=same-data.d.ts.map