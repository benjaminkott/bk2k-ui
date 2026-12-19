export declare function registerIcons(map: Record<string, string>): void;
export declare function getIcon(name: string): string | undefined;
export declare function iconNames(): string[];
/** Called after registerIcons(), so icons rendered before their registration update. */
export declare function onIconsChanged(fn: () => void): () => boolean;
//# sourceMappingURL=registry.d.ts.map