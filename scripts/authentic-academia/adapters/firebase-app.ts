/* Build-time no-op replacement for firebase/app in isolated demo builds. */
const DEMO_APP = { name: '[DEMO]', options: {} };
export function initializeApp() {
  return DEMO_APP;
}
export function getApps() {
  return [DEMO_APP];
}
export function getApp() {
  return DEMO_APP;
}
