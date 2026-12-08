/** `holder` asks for the lock. Asking again does nothing. */
export declare function lockScroll(holder: object): void;
/**
 * `holder` gives the lock back. The page scrolls again when no holder is left. The position stays where it is
 * (also where the app scrolled while the modal was open): scroll anchoring does not apply what changed meanwhile.
 */
export declare function unlockScroll(holder: object): void;
//# sourceMappingURL=scroll-lock.d.ts.map