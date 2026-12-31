/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Intercepts /api/students HTTP calls in the static trainer demo build and
 * routes them directly to the in-memory demoStore (zero network requests).
 */
import { DEMO_TRAINER_UID, DemoTimestamp, genDemoId, getCol, persistStore } from './demoStore';

if (typeof window !== 'undefined' && !(window as any).__cerjoFetchGuarded) {
  (window as any).__cerjoFetchGuarded = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (urlStr.includes('/api/students')) {
      const method = (init?.method || 'GET').toUpperCase();
      let body: any = {};
      try {
        if (init?.body && typeof init.body === 'string') body = JSON.parse(init.body);
      } catch {
        body = {};
      }
      const users = getCol('users');
      if (method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase();
        const uid = genDemoId('demo-student');
        users[uid] = {
          uid,
          email: email || `${uid}@demo.academia.local`,
          name: body.name || 'Novo Aluno Demo',
          role: 'student',
          trainerId: DEMO_TRAINER_UID,
          status: 'Ativo',
          planName: body.planName || 'Mensal',
          planStartDate: body.planStartDate || new Date().toISOString().slice(0, 10),
          planEndDate: body.planEndDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
          authLinked: false,
          createdAt: DemoTimestamp.now(),
          lastActiveAt: null,
        };
        persistStore();
        return new Response(JSON.stringify({ ok: true, id: uid, uid }), { status: 201, headers: { 'Content-Type': 'application/json' } });
      }
      if (method === 'DELETE') {
        const ids: string[] = Array.isArray(body.studentIds) ? body.studentIds : body.studentId ? [body.studentId] : [];
        for (const id of ids) {
          for (const [k, v] of Object.entries(users)) {
            if (k === id || (v as any).email?.toLowerCase() === String(id).toLowerCase()) {
              delete users[k];
            }
          }
        }
        persistStore();
        return new Response(JSON.stringify({ ok: true, deleted: ids.length }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ ok: true, demo: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return origFetch(input, init);
  };
}

export function DemoFetchGuard() {
  return null;
}
