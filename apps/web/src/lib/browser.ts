/** The visitor's browser, as far as the user agent tells. Call only in the browser (onMount). */
export type DetectedBrowser =
  'firefox' | 'chrome' | 'brave' | 'edge' | 'opera' | 'safari' | 'other';

export function detectBrowser(): DetectedBrowser {
  const ua = navigator.userAgent;
  // AppliCliq is desktop only for now: phones and tablets get no store highlighted.
  if (/Android|iPhone|iPad|iPod|Mobile/.test(ua)) return 'other';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Edg\//.test(ua)) return 'edge';
  if (/OPR\//.test(ua)) return 'opera';
  if ('brave' in navigator) return 'brave';
  if (/Chrome\/|Chromium\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua)) return 'safari';
  return 'other';
}
