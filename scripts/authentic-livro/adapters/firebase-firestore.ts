/* eslint-disable @typescript-eslint/no-explicit-any */
import { cloneVal, DemoTimestamp, genId, getFsCol, notifyFs, subscribeFs } from './demoRpgStore';

export type DocumentData = Record<string, any>;
export type CollectionReference = { __type: 'col'; name: string };
export type DocRef = { __type: 'doc'; col: string; id: string; path: string };
export type Query = { __type: 'query'; col: string; constraints: any[] };
export { DemoTimestamp as Timestamp };

export class DocumentSnapshot {
  id: string;
  ref: DocRef;
  metadata = { fromCache: false, hasPendingWrites: false };
  private _d: DocumentData | undefined;
  constructor(col: string, id: string, d: DocumentData | undefined) {
    this.id = id;
    this.ref = { __type: 'doc', col, id, path: `${col}/${id}` };
    this._d = d === undefined ? undefined : cloneVal(d);
  }
  exists() { return this._d !== undefined; }
  data() { return this._d === undefined ? undefined : cloneVal(this._d); }
}
export class QueryDocumentSnapshot extends DocumentSnapshot {}
export interface QuerySnapshot {
  docs: QueryDocumentSnapshot[];
  size: number;
  empty: boolean;
  metadata: { fromCache: boolean; hasPendingWrites: boolean };
  forEach: (cb: (d: QueryDocumentSnapshot) => void) => void;
  docChanges: () => any[];
}

export function getFirestore() { return { name: '[DEMO_FS]' }; }
export function connectFirestoreEmulator() {}
export function serverTimestamp() { return DemoTimestamp.now(); }
export function deleteField() { return { __demoDelete: true }; }
export function increment(n: number) { return { __demoInc: n }; }

export function collection(_db: any, name: string, ...rest: string[]): CollectionReference {
  return { __type: 'col', name: [name, ...rest].join('/') };
}
export function doc(parent: any, ...segs: string[]): DocRef {
  if (parent && parent.__type === 'col') {
    const id = segs[0] || genId(parent.name.slice(0, 4));
    return { __type: 'doc', col: parent.name, id, path: `${parent.name}/${id}` };
  }
  if (segs.length >= 2) {
    const id = segs[segs.length - 1];
    const col = segs.slice(0, -1).join('/');
    return { __type: 'doc', col, id, path: `${col}/${id}` };
  }
  const parts = (segs[0] || '').split('/').filter(Boolean);
  const id = parts.pop() || genId('doc');
  const col = parts.join('/') || 'misc';
  return { __type: 'doc', col, id, path: `${col}/${id}` };
}

export const where = (field: string, op: string, value: any) => ({ k: 'where', field, op, value });
export const orderBy = (field: string, dir: 'asc' | 'desc' = 'asc') => ({ k: 'orderBy', field, dir });
export const limit = (count: number) => ({ k: 'limit', count });
export const startAfter = (cursor: any) => ({ k: 'startAfter', cursor });
export function query(base: CollectionReference | Query, ...constraints: any[]): Query {
  const col = base.__type === 'col' ? base.name : base.col;
  const prev = base.__type === 'query' ? base.constraints : [];
  return { __type: 'query', col, constraints: [...prev, ...constraints] };
}

function getAt(d: any, f: string) { return f.split('.').reduce((a, k) => (a == null ? undefined : a[k]), d); }
function evalWhere(d: any, c: any): boolean {
  const lhs = getAt(d, c.field);
  const rhs = c.value;
  switch (c.op) {
    case '==': return lhs === rhs;
    case '!=': return lhs !== rhs;
    case 'in': return Array.isArray(rhs) && rhs.includes(lhs);
    case 'array-contains': return Array.isArray(lhs) && lhs.includes(rhs);
    case 'array-contains-any': return Array.isArray(lhs) && Array.isArray(rhs) && rhs.some((v) => lhs.includes(v));
    case '>': return lhs > rhs;
    case '>=': return lhs >= rhs;
    case '<': return lhs < rhs;
    case '<=': return lhs <= rhs;
    default: return true;
  }
}

function execQuery(target: CollectionReference | Query): QuerySnapshot {
  const colName = target.__type === 'col' ? target.name : target.col;
  const col = getFsCol(colName);
  const cs = target.__type === 'query' ? target.constraints : [];
  let entries = Object.entries(col);
  for (const c of cs) if (c.k === 'where') entries = entries.filter(([, d]) => evalWhere(d, c));
  const ord = cs.filter((c) => c.k === 'orderBy');
  if (ord.length) {
    entries.sort(([, a], [, b]) => {
      for (const o of ord) {
        const va = getAt(a, o.field), vb = getAt(b, o.field);
        if (va === vb) continue;
        return va < vb ? (o.dir === 'asc' ? -1 : 1) : o.dir === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
  const lim = cs.find((c) => c.k === 'limit');
  if (lim) entries = entries.slice(0, lim.count);
  const docs = entries.map(([id, data]) => new QueryDocumentSnapshot(colName, id, data));
  return {
    docs,
    size: docs.length,
    empty: docs.length === 0,
    metadata: { fromCache: false, hasPendingWrites: false },
    forEach: (cb) => docs.forEach(cb),
    docChanges: () => docs.map((docSnap, i) => ({ type: 'added', doc: docSnap, oldIndex: -1, newIndex: i })),
  };
}

function applyPatch(target: any, data: any) {
  for (const [k, v] of Object.entries(data || {})) {
    const applyLeaf = (obj: any, key: string, val: any) => {
      if (val && typeof val === 'object' && val.__demoDelete) { delete obj[key]; return; }
      if (val && typeof val === 'object' && typeof val.__demoInc === 'number') { obj[key] = (Number(obj[key]) || 0) + val.__demoInc; return; }
      obj[key] = cloneVal(val);
    };
    if (k.includes('.')) {
      const parts = k.split('.');
      let cur = target;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      applyLeaf(cur, parts[parts.length - 1], v);
    } else applyLeaf(target, k, v);
  }
}

export async function getDoc(ref: DocRef) {
  const col = getFsCol(ref.col);
  return new DocumentSnapshot(ref.col, ref.id, Object.prototype.hasOwnProperty.call(col, ref.id) ? col[ref.id] : undefined);
}
export const getDocFromServer = getDoc;
export async function getDocs(target: CollectionReference | Query) { return execQuery(target); }

export async function addDoc(colRef: CollectionReference, data: DocumentData) {
  const id = genId(colRef.name.slice(0, 4));
  const col = getFsCol(colRef.name);
  col[id] = { ...cloneVal(data), id };
  notifyFs(colRef.name);
  return { __type: 'doc', col: colRef.name, id, path: `${colRef.name}/${id}` } as DocRef;
}
export async function setDoc(ref: DocRef, data: DocumentData, opts?: { merge?: boolean }) {
  const col = getFsCol(ref.col);
  if (opts?.merge && col[ref.id]) applyPatch(col[ref.id], data);
  else col[ref.id] = { ...cloneVal(data), id: data?.id || ref.id };
  notifyFs(ref.col);
}
export async function updateDoc(ref: DocRef, data: DocumentData) {
  const col = getFsCol(ref.col);
  if (!col[ref.id]) col[ref.id] = { id: ref.id };
  applyPatch(col[ref.id], data);
  notifyFs(ref.col);
}
export async function deleteDoc(ref: DocRef) {
  const col = getFsCol(ref.col);
  delete col[ref.id];
  notifyFs(ref.col);
}

export function onSnapshot(target: any, arg2: any, arg3?: any, _arg4?: any) {
  let cb: any = null;
  if (typeof arg2 === 'function') cb = arg2;
  else if (arg2 && typeof arg2.next === 'function') cb = arg2.next;
  else if (typeof arg3 === 'function') cb = arg3;
  else if (arg3 && typeof arg3.next === 'function') cb = arg3.next;
  const emit = () => {
    if (!cb) return;
    if (target.__type === 'doc') {
      const col = getFsCol(target.col);
      cb(new DocumentSnapshot(target.col, target.id, col[target.id]));
    } else {
      cb(execQuery(target));
    }
  };
  const t = setTimeout(emit, 0);
  const colName = target.col || target.name;
  const unsub = subscribeFs((changed) => { if (!changed || changed === colName) emit(); });
  return () => { clearTimeout(t); unsub(); };
}

export async function runTransaction(_db: any, fn: (tx: any) => Promise<any>) {
  const tx = {
    get: (ref: DocRef) => getDoc(ref),
    set: (ref: DocRef, data: any, opts?: any) => { void setDoc(ref, data, opts); return tx; },
    update: (ref: DocRef, data: any) => { void updateDoc(ref, data); return tx; },
    delete: (ref: DocRef) => { void deleteDoc(ref); return tx; },
  };
  return fn(tx);
}

export function writeBatch() {
  const ops: Array<() => Promise<void>> = [];
  const b = {
    set: (ref: DocRef, data: any, opts?: any) => { ops.push(() => setDoc(ref, data, opts)); return b; },
    update: (ref: DocRef, data: any) => { ops.push(() => updateDoc(ref, data)); return b; },
    delete: (ref: DocRef) => { ops.push(() => deleteDoc(ref)); return b; },
    commit: async () => { for (const op of ops) await op(); },
  };
  return b;
}
