/* eslint-disable @typescript-eslint/no-explicit-any */
import { DEMO_USER_EMAIL, DEMO_USER_NAME, DEMO_USER_UID } from './demoRpgStore';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  getIdToken: (force?: boolean) => Promise<string>;
  getIdTokenResult: () => Promise<{ claims: Record<string, any> }>;
}

const demoUser: User = {
  uid: DEMO_USER_UID,
  email: DEMO_USER_EMAIL,
  displayName: DEMO_USER_NAME,
  photoURL: null,
  emailVerified: true,
  isAnonymous: false,
  getIdToken: async () => 'demo-rpg-token',
  getIdTokenResult: async () => ({ claims: { role: 'user', banned: false } }),
};

export const demoAuth: any = { name: '[DEMO_AUTH]', currentUser: demoUser };
const listeners = new Set<(u: User | null) => void>();

export function getAuth() { return demoAuth; }
export function connectAuthEmulator() {}
export class GoogleAuthProvider {}
export function onAuthStateChanged(_a: any, cb: (u: User | null) => void) {
  listeners.add(cb);
  const t = setTimeout(() => cb(demoAuth.currentUser), 0);
  return () => { clearTimeout(t); listeners.delete(cb); };
}
export async function signInWithEmailAndPassword() { demoAuth.currentUser = demoUser; listeners.forEach((f) => f(demoUser)); return { user: demoUser }; }
export async function signInWithPopup() { return signInWithEmailAndPassword(); }
export async function signOut() { demoAuth.currentUser = demoUser; listeners.forEach((f) => f(demoUser)); }
export async function updateProfile(u: any, p: { displayName?: string | null }) { if (p?.displayName !== undefined) u.displayName = p.displayName; }
