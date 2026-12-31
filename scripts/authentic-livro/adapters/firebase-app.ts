/* eslint-disable @typescript-eslint/no-explicit-any */
export const demoApp = { name: '[DEMO_RPG_APP]', options: { projectId: 'demo-livro-vermelho' } };
export function initializeApp() { return demoApp; }
export function getApps() { return [demoApp]; }
export function getApp() { return demoApp; }
export function initializeAppCheck() { return {}; }
export class ReCaptchaV3Provider { constructor(_key?: string) {} }
export function getAnalytics() { return null; }
export async function isSupported() { return false; }
export function logEvent() {}
export function getPerformance() { return null; }
