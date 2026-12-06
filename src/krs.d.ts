/** Krs UI — Real Liquid Glass for the web. */

export interface Destroyable { destroy(): void }
export interface TabbarHandle extends Destroyable { select(index: number): void; readonly index: number }
export interface SegmentedHandle extends Destroyable { select(index: number): void; readonly index: number }
export interface SheetHandle extends Destroyable { open(): void; close(): void }
export interface AppbarHandle extends Destroyable { /** @deprecated use destroy() */ disconnect(): void }
export interface LensHandle extends Destroyable { rebuild(): void }

/**
 * Wire up every Krs UI component inside `root` (default: document), including `root` itself.
 * Safe to call again. Returns a function that tears down what this call set up.
 */
export function init(root?: ParentNode & Partial<Element>): () => void;
/** iOS 26 tab bar: springy bubble, drag between tabs, arrow keys. Fires `krs-change`. */
export function tabbar(el: HTMLElement): TabbarHandle | undefined;
/** Shows the inline title once the sibling `.krs-large-title` scrolls under the bar. */
export function appbar(el: HTMLElement): AppbarHandle | undefined;
/** Segmented control with a sliding thumb. Fires `krs-change`. */
export function segmented(el: HTMLElement): SegmentedHandle | undefined;
/** Bottom sheet on a <dialog class="krs-sheet">. Drag the grabber down to close. */
export function sheet(dialog: HTMLDialogElement): SheetHandle;
/** Edge refraction for one `.krs-glass` element. Chromium only; skipped elsewhere and on devices reporting < 4 GB RAM or < 4 cores. */
export function lens(el: HTMLElement): LensHandle | undefined;
export function reduceMotion(): boolean;

declare global {
  interface HTMLElementEventMap {
    "krs-change": CustomEvent<{ index: number; tab?: HTMLElement; segment?: HTMLElement }>;
  }
}
