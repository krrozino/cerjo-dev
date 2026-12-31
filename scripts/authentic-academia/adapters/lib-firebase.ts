/* eslint-disable @typescript-eslint/no-explicit-any */
/* Build-time adapter replacing @/lib/firebase in both web-trainer and mobile-student. */
import { initializeApp, getApps } from './firebase-app';
import { getAuth } from './firebase-auth';
import { getFirestore } from './firebase-firestore';
import { getStorage } from './firebase-storage';

const app = getApps().length === 0 ? initializeApp() : getApps()[0];
export const auth = getAuth();
export const db = getFirestore();
export const storage = getStorage();
export default app;
