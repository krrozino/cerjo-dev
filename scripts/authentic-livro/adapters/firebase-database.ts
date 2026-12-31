/* eslint-disable @typescript-eslint/no-explicit-any */
import { cloneVal, genId, getRtdbAt, setRtdbAt, subscribeRtdb } from './demoRpgStore';

type RtdbRef = { __type: 'rtdb'; path: string; limitLast?: number; orderKey?: string };

export function getDatabase() { return { name: '[DEMO_RTDB]' }; }
export function connectDatabaseEmulator() {}
export function serverTimestamp() { return Date.now(); }

export function ref(_dbOrRef: any, path = ''): RtdbRef {
  return { __type: 'rtdb', path: String(path || '').replace(/^\/+|\/+$/g, '') };
}
export const orderByChild = (key: string) => ({ k: 'orderByChild', key });
export const limitToLast = (n: number) => ({ k: 'limitToLast', n });
export function query(r: RtdbRef, ...cs: any[]): RtdbRef {
  let limitLast = r.limitLast;
  let orderKey = r.orderKey;
  for (const c of cs) {
    if (c?.k === 'limitToLast') limitLast = c.n;
    if (c?.k === 'orderByChild') orderKey = c.key;
  }
  return { ...r, limitLast, orderKey };
}

function makeSnap(r: RtdbRef) {
  let val = cloneVal(getRtdbAt(r.path));
  if (val && typeof val === 'object' && !Array.isArray(val) && r.limitLast) {
    const entries = Object.entries(val);
    const sliced = entries.slice(-r.limitLast);
    val = Object.fromEntries(sliced);
  }
  return {
    key: r.path.split('/').pop() || null,
    exists: () => val !== undefined && val !== null,
    val: () => (val === undefined ? null : val),
    forEach: (cb: (child: any) => void) => {
      if (val && typeof val === 'object') {
        for (const [k, v] of Object.entries(val)) cb({ key: k, val: () => v, exists: () => true });
      }
    },
  };
}

export async function get(r: RtdbRef) { return makeSnap(r); }
export async function set(r: RtdbRef, val: any) { setRtdbAt(r.path, val); }
export async function update(r: RtdbRef, patch: Record<string, any>) {
  const cur = cloneVal(getRtdbAt(r.path)) || {};
  for (const [k, v] of Object.entries(patch || {})) {
    if (k.includes('/')) setRtdbAt(`${r.path}/${k}`.replace(/^\/+/, ''), v);
    else if (v === null) delete cur[k];
    else cur[k] = cloneVal(v);
  }
  if (!Object.keys(patch || {}).some((k) => k.includes('/'))) setRtdbAt(r.path, cur);
}
export async function remove(r: RtdbRef) { setRtdbAt(r.path, null); }
export function push(r: RtdbRef, val?: any) {
  const key = genId('rtdb');
  const childPath = r.path ? `${r.path}/${key}` : key;
  if (val !== undefined) setRtdbAt(childPath, val);
  return { __type: 'rtdb', path: childPath, key };
}

const activeOff = new Map<string, Set<() => void>>();
export function onValue(r: RtdbRef, cb: (snap: any) => void, _err?: any) {
  const emit = () => cb(makeSnap(r));
  const t = setTimeout(emit, 0);
  const unsub = subscribeRtdb((changed) => {
    if (!changed || changed.startsWith(r.path) || r.path.startsWith(changed)) emit();
  });
  const stop = () => { clearTimeout(t); unsub(); };
  if (!activeOff.has(r.path)) activeOff.set(r.path, new Set());
  activeOff.get(r.path)!.add(stop);
  return stop;
}
export function off(r?: RtdbRef) {
  if (!r) return;
  const setFns = activeOff.get(r.path);
  if (setFns) { setFns.forEach((f) => f()); setFns.clear(); }
}
export function onDisconnect() {
  return {
    set: async () => undefined,
    update: async () => undefined,
    remove: async () => undefined,
    cancel: async () => undefined,
  };
}

export function getFunctions() { return { name: '[DEMO_FUNCTIONS]' }; }
export function connectFunctionsEmulator() {}
export function httpsCallable(_fn: any, name: string) {
  return async (_data?: any) => ({
    data: { demo: true, fn: name, message: 'Função remota desativada no modo demonstrativo.' },
  });
}

export function getStorage() { return { name: '[DEMO_STORAGE]' }; }
export function connectStorageEmulator() {}
export function deleteObject() { return Promise.resolve(); }
export function getBlob() { return Promise.resolve(new Blob()); }
export function getDownloadURL() { return Promise.resolve(''); }
export function listAll() { return Promise.resolve({ items: [], prefixes: [] }); }
export function uploadBytes() { return Promise.resolve({ metadata: {} }); }
