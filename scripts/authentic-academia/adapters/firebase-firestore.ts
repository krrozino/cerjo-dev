/* eslint-disable @typescript-eslint/no-explicit-any */
/* Build-time in-memory replacement for firebase/firestore (isolated demo mode). */
import { cloneValue, DemoTimestamp, genDemoId, getCol, persistStore } from './demoStore';

export type DocumentData = Record<string, any>;
export type Firestore = { name: string };
export { DemoTimestamp as Timestamp };

export interface CollectionRef {
  __type: 'collection';
  name: string;
}

export interface DocRef {
  __type: 'doc';
  col: string;
  id: string;
  path: string;
}

type Constraint =
  | { __kind: 'where'; field: string; op: string; value: any }
  | { __kind: 'orderBy'; field: string; dir: 'asc' | 'desc' }
  | { __kind: 'limit'; count: number }
  | { __kind: 'startAfter'; cursor: any };

export interface Query {
  __type: 'query';
  col: string;
  constraints: Constraint[];
}

export class QueryDocumentSnapshot {
  id: string;
  ref: DocRef;
  private _data: DocumentData | undefined;
  constructor(col: string, id: string, data: DocumentData | undefined) {
    this.id = id;
    this.ref = { __type: 'doc', col, id, path: `${col}/${id}` };
    this._data = data === undefined ? undefined : cloneValue(data);
  }
  exists(): boolean {
    return this._data !== undefined;
  }
  data(): DocumentData {
    return cloneValue(this._data ?? {});
  }
}

export function getFirestore(): Firestore {
  return { name: '[DEMO_FIRESTORE]' };
}
export function initializeFirestore(): Firestore {
  return { name: '[DEMO_FIRESTORE]' };
}
export function persistentLocalCache() {
  return {};
}
export function persistentMultipleTabManager() {
  return {};
}

export function documentId(): string {
  return '__name__';
}

export function serverTimestamp(): DemoTimestamp {
  return DemoTimestamp.now();
}

export function collection(_db: any, name: string, ...rest: string[]): CollectionRef {
  const full = [name, ...rest].join('/');
  return { __type: 'collection', name: full };
}

export function doc(parent: any, ...segments: string[]): DocRef {
  if (parent && parent.__type === 'collection') {
    const id = segments[0] || genDemoId(parent.name.slice(0, 4));
    return { __type: 'doc', col: parent.name, id, path: `${parent.name}/${id}` };
  }
  const col = segments[0] || 'misc';
  const id = segments[1] || genDemoId(col.slice(0, 4));
  return { __type: 'doc', col, id, path: `${col}/${id}` };
}

export function where(field: string, op: string, value: any): Constraint {
  return { __kind: 'where', field, op, value };
}
export function orderBy(field: string, dir: 'asc' | 'desc' = 'asc'): Constraint {
  return { __kind: 'orderBy', field, dir };
}
export function limit(count: number): Constraint {
  return { __kind: 'limit', count };
}
export function startAfter(cursor: any): Constraint {
  return { __kind: 'startAfter', cursor };
}

export function query(base: CollectionRef | Query, ...constraints: Constraint[]): Query {
  const col = base.__type === 'collection' ? base.name : base.col;
  const prev = base.__type === 'query' ? base.constraints : [];
  return { __type: 'query', col, constraints: [...prev, ...constraints] };
}

function getField(docId: string, data: any, field: string): any {
  if (field === '__name__') return docId;
  return field.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), data);
}

function toComparable(v: any): any {
  if (v instanceof DemoTimestamp) return v.toMillis();
  if (v && typeof v === 'object' && typeof v.toMillis === 'function') return v.toMillis();
  if (v && typeof v === 'object' && typeof v.toDate === 'function') return v.toDate().getTime();
  if (v instanceof Date) return v.getTime();
  return v;
}

function evalConstraint(docId: string, data: any, c: Extract<Constraint, { __kind: 'where' }>): boolean {
  const raw = getField(docId, data, c.field);
  const lhs = toComparable(raw);
  const rhs = Array.isArray(c.value) ? c.value.map(toComparable) : toComparable(c.value);
  switch (c.op) {
    case '==':
      return lhs === rhs || (typeof lhs === 'string' && typeof rhs === 'string' && c.field.toLowerCase().includes('email') && lhs.toLowerCase() === rhs.toLowerCase());
    case '!=':
      return lhs !== rhs;
    case 'in':
      return Array.isArray(rhs) && rhs.includes(lhs);
    case 'not-in':
      return Array.isArray(rhs) && !rhs.includes(lhs);
    case '>':
      return lhs != null && rhs != null && lhs > rhs;
    case '>=':
      return lhs != null && rhs != null && lhs >= rhs;
    case '<':
      return lhs != null && rhs != null && lhs < rhs;
    case '<=':
      return lhs != null && rhs != null && lhs <= rhs;
    default:
      return true;
  }
}

function runQuery(target: CollectionRef | Query): QueryDocumentSnapshot[] {
  const colName = target.__type === 'collection' ? target.name : target.col;
  const col = getCol(colName);
  const constraints = target.__type === 'query' ? target.constraints : [];

  let entries = Object.entries(col);
  for (const c of constraints) {
    if (c.__kind === 'where') {
      entries = entries.filter(([id, data]) => evalConstraint(id, data, c));
    }
  }
  const order = constraints.filter((c): c is Extract<Constraint, { __kind: 'orderBy' }> => c.__kind === 'orderBy');
  if (order.length) {
    entries.sort(([idA, a], [idB, b]) => {
      for (const o of order) {
        const va = toComparable(getField(idA, a, o.field));
        const vb = toComparable(getField(idB, b, o.field));
        if (va === vb) continue;
        if (va == null) return o.dir === 'asc' ? -1 : 1;
        if (vb == null) return o.dir === 'asc' ? 1 : -1;
        return va < vb ? (o.dir === 'asc' ? -1 : 1) : o.dir === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
  const sa = constraints.find((c): c is Extract<Constraint, { __kind: 'startAfter' }> => c.__kind === 'startAfter');
  if (sa?.cursor?.id) {
    const idx = entries.findIndex(([id]) => id === sa.cursor.id);
    if (idx !== -1) entries = entries.slice(idx + 1);
  }
  const lim = constraints.find((c): c is Extract<Constraint, { __kind: 'limit' }> => c.__kind === 'limit');
  if (lim) entries = entries.slice(0, lim.count);

  return entries.map(([id, data]) => new QueryDocumentSnapshot(colName, id, data));
}

function makeQuerySnap(docs: QueryDocumentSnapshot[]) {
  return {
    docs,
    size: docs.length,
    empty: docs.length === 0,
    forEach: (cb: (d: QueryDocumentSnapshot) => void) => docs.forEach(cb),
  };
}

export async function getDoc(ref: DocRef) {
  const col = getCol(ref.col);
  let data = Object.prototype.hasOwnProperty.call(col, ref.id) ? col[ref.id] : undefined;
  if (data === undefined && ref.col === 'users') {
    const targetEmail = ref.id.toLowerCase();
    data = Object.values(col).find(
      (v: any) => String(v?.email || '').toLowerCase() === targetEmail
    );
  }
  return new QueryDocumentSnapshot(ref.col, ref.id, data);
}
export const getDocFromServer = getDoc;

export async function getDocs(target: CollectionRef | Query) {
  return makeQuerySnap(runQuery(target));
}
export const getDocsFromServer = getDocs;

export async function getCountFromServer(target: CollectionRef | Query) {
  const docs = runQuery(target);
  return { data: () => ({ count: docs.length }) };
}

function normalizeDates(obj: any): any {
  if (obj instanceof DemoTimestamp) return obj;
  if (obj instanceof Date) return DemoTimestamp.fromDate(obj);
  if (Array.isArray(obj)) return obj.map(normalizeDates);
  if (obj && typeof obj === 'object') {
    const out: Record<string, any> = {};
    for (const k of Object.keys(obj)) {
      if (obj[k] !== undefined) out[k] = normalizeDates(obj[k]);
    }
    return out;
  }
  return obj;
}

export async function addDoc(colRef: CollectionRef, data: DocumentData) {
  const id = genDemoId(colRef.name.slice(0, 4));
  const col = getCol(colRef.name);
  col[id] = { ...normalizeDates(data), id };
  persistStore();
  return { __type: 'doc', col: colRef.name, id, path: `${colRef.name}/${id}` } as DocRef;
}

export async function setDoc(ref: DocRef, data: DocumentData, opts?: { merge?: boolean }) {
  const col = getCol(ref.col);
  const clean = normalizeDates(data);
  if (opts?.merge && col[ref.id]) {
    col[ref.id] = { ...col[ref.id], ...clean };
  } else {
    col[ref.id] = { ...clean };
  }
  persistStore();
}

export async function updateDoc(ref: DocRef, data: DocumentData) {
  const col = getCol(ref.col);
  if (!col[ref.id]) col[ref.id] = {};
  const clean = normalizeDates(data);
  for (const k of Object.keys(clean)) {
    if (k.includes('.')) {
      const parts = k.split('.');
      let cur = col[ref.id];
      for (let i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = clean[k];
    } else {
      col[ref.id][k] = clean[k];
    }
  }
  persistStore();
}

export async function deleteDoc(ref: DocRef) {
  const col = getCol(ref.col);
  delete col[ref.id];
  persistStore();
}
