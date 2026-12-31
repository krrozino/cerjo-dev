/* eslint-disable @typescript-eslint/no-explicit-any */
// No-op adapters for Gemini AI, Sentry, PostHog, Remote Config & Telemetry in demo mode.
export class GoogleGenAI { constructor(_opts?: any) {} }
export const Type = { OBJECT: 'OBJECT', ARRAY: 'ARRAY', STRING: 'STRING', NUMBER: 'NUMBER', INTEGER: 'INTEGER', BOOLEAN: 'BOOLEAN' } as const;
export const getApiKey = (): string | null => null;
export const isGeminiConfigured = (): boolean => false;
export const generateNpc = async () => { throw new Error('Geração por IA desativada no modo demonstrativo (zero chamadas pagas).'); };
export const generateCompendiumItem = async () => { throw new Error('Geração por IA desativada no modo demonstrativo (zero chamadas pagas).'); };
export const generateMasterContent = async () => { throw new Error('Geração por IA desativada no modo demonstrativo (zero chamadas pagas).'); };

export type TelemetryRole = 'admin' | 'player';
export const captureApplicationError = () => undefined;
export const identifyErrorUser = () => undefined;
export const initializeFrontendObservability = () => undefined;
export const resetErrorUser = () => undefined;
export const captureProductEvent = () => undefined;
export const captureProductEventOnce = () => undefined;
export const identifyProductUser = () => undefined;
export const resetProductAnalytics = () => undefined;
export const initializeFirebaseTelemetry = () => undefined;
export const logAnalyticsEvent = () => undefined;
export const init = () => undefined;
export const captureException = () => undefined;
export const setUser = () => undefined;
export const capture = () => undefined;
export const identify = () => undefined;
export const reset = () => undefined;
export const REMOTE_CONFIG_DEFAULTS = {
  system_notice_active: false,
  system_notice_title: '',
  system_notice_text: '',
  maintenance_mode: false,
  donation_notice_active: false,
  donation_notice_version: '1',
  donation_notice_title: '',
  arrecadacao: '',
} as const;
export const getRemoteString = async (key: string): Promise<string> => String((REMOTE_CONFIG_DEFAULTS as Record<string, any>)[key] ?? '');
export const getRemoteBoolean = async (key: string): Promise<boolean> => Boolean((REMOTE_CONFIG_DEFAULTS as Record<string, any>)[key] ?? false);
export const getRemoteConfigValue = () => null;
export const initializeRemoteConfig = async () => undefined;
export const logErrorToFirestore = async () => undefined;
export default { init, captureException, setUser, capture, identify, reset };
