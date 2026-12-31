/* Build-time no-op replacement for @sentry/nextjs and @sentry/react-native. */
export function init() {}
export function captureException() {}
export function captureMessage() {}
export function captureRequestError() {}
export function setUser() {}
export function addBreadcrumb() {}
export function withScope(cb?: (scope: { setTag: () => void; setExtra: () => void; setContext: () => void; setLevel: () => void }) => void) {
  if (typeof cb === 'function') cb({ setTag() {}, setExtra() {}, setContext() {}, setLevel() {} });
}
export function withSentryConfig<T>(cfg: T): T {
  return cfg;
}
export function wrap<T>(comp: T): T {
  return comp;
}
