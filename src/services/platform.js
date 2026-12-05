/**
 * Platform detection helper.
 * Returns false in browser previews (GitHub Pages) and true once
 * wrapped with Capacitor on Android.
 */
export function isNativePlatform() {
  return Boolean(
    typeof window !== 'undefined' &&
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === 'function' &&
    window.Capacitor.isNativePlatform()
  );
}

export function getPlatformName() {
  if (isNativePlatform() && window.Capacitor.getPlatform) {
    return window.Capacitor.getPlatform();
  }
  return 'web';
}
