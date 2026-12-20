export interface BrandToastOptions {
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

export function showBrandToast(message: string, toastOptions?: BrandToastOptions): void;
export function copyBrandText(value: string): Promise<boolean> | void;
export function syncRangeFill(range: HTMLInputElement | null): void;
export function openBrandModal(modal: Element | null): void;
export function closeBrandModal(modal: Element | null): void;
export function closeAllDropdowns(except?: Element | null): void;
export function animateBrandTicker(element: Element | null): void;
export function triggerBrandReveal(element: Element | null): void;
export function showBrandApproval(slotElement: Element | null, visible?: boolean, resetDecision?: boolean): void;
export function openBrandDrawer(drawerBackdrop: Element | null): void;
export function closeBrandDrawer(drawerBackdrop: Element | null): void;
export function openBrandCommandPalette(paletteBackdrop: Element | null): void;
export function closeBrandCommandPalette(paletteBackdrop: Element | null): void;
export function openBrandShortcuts(shortcutsBackdrop: Element | null): void;
export function closeBrandShortcuts(shortcutsBackdrop: Element | null): void;
export function setBrandRingProgress(ringElement: Element | null, percentValue: number): void;
export function triggerBrandBlurIn(container: Element | null): void;
export function initBrandSettings(settingsRoot: Element | null): void;
export function brandSelect(select: Element | null): void;
export function initBrandUI(root?: Document | Element): void;
