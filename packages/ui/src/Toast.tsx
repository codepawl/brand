import { showBrandToast, type BrandToastOptions } from '@codepawlhq/theme/brand.js';

export type ToastOptions = BrandToastOptions;

export function showToast(message: string, options?: ToastOptions): void {
  showBrandToast(message, options);
}

export function ToastStack() {
  return <div className="brand-toast-stack" role="status" aria-live="polite" />;
}
