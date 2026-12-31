/* eslint-disable @typescript-eslint/no-explicit-any */
/* Build-time replacement for firebase/auth (isolated demo mode, zero real auth). */
import {
  DEMO_STUDENT_EMAIL,
  DEMO_STUDENT_UID,
  DEMO_TRAINER_EMAIL,
  DEMO_TRAINER_UID,
} from './demoStore';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
}

function makeUser(role: 'trainer' | 'student'): User {
  if (role === 'student') {
    return {
      uid: DEMO_STUDENT_UID,
      email: DEMO_STUDENT_EMAIL,
      displayName: 'Clara Vale',
      emailVerified: true,
      isAnonymous: false,
      getIdToken: async () => 'demo-student-token',
    };
  }
  return {
    uid: DEMO_TRAINER_UID,
    email: DEMO_TRAINER_EMAIL,
    displayName: 'Treinador Demo',
    emailVerified: true,
    isAnonymous: false,
    getIdToken: async () => 'demo-trainer-token',
  };
}

const DEFAULT_ROLE: 'trainer' | 'student' = 'trainer';

const ROLE: 'trainer' | 'student' =
  typeof window !== 'undefined' && window.location.pathname.indexOf('academia-student') !== -1
    ? 'student'
    : DEFAULT_ROLE;

const demoUser = makeUser(ROLE);
const listeners = new Set<(u: User | null) => void>();

export const demoAuth: any = {
  name: '[DEMO_AUTH]',
  currentUser: demoUser,
};

export function getAuth() {
  return demoAuth;
}

export function onAuthStateChanged(_auth: any, cb: (u: User | null) => void) {
  listeners.add(cb);
  const timer = setTimeout(() => cb(demoAuth.currentUser), 0);
  return () => {
    clearTimeout(timer);
    listeners.delete(cb);
  };
}

export async function signInWithEmailAndPassword(_auth: any, _email: string, _pass: string) {
  demoAuth.currentUser = demoUser;
  listeners.forEach((fn) => fn(demoUser));
  return { user: demoUser };
}

export async function createUserWithEmailAndPassword(_auth: any, email: string, _pass: string) {
  return {
    user: {
      uid: `demo-created-${Date.now().toString(36)}`,
      email,
      displayName: email.split('@')[0],
      emailVerified: true,
      isAnonymous: false,
      getIdToken: async () => 'demo-created-token',
    },
  };
}

export async function sendPasswordResetEmail(_auth: any, _email: string) {
  // No-op in isolated demo mode
  return undefined;
}

export async function signOut() {
  // Keep user logged into demo session smoothly (avoid dead login trap in Showcase)
  demoAuth.currentUser = demoUser;
  listeners.forEach((fn) => fn(demoUser));
  return undefined;
}
