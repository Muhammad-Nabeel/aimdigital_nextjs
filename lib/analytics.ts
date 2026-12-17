// Sends a Google Analytics event. Does nothing until the visitor has accepted
// analytics cookies, because the Google tag (and so window.gtag) is only loaded then.
export function trackEvent(
  name: string,
  params: Record<string, string | number | undefined> = {},
) {
  const gtag = (window as { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.("event", name, params);
}
