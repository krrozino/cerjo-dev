import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXP_ROOT = path.resolve('D:/programations/cerjo-dev-expansion');
const SRC_ROOT = path.resolve('D:/programations/siterpg-main/siterpg-main');
const STAGE = path.resolve('D:/programations/_tmp/cerjo-expansion-build/livro-vermelho');
const ADAPTERS = path.join(EXP_ROOT, 'scripts/authentic-livro/adapters');
const OUT_DIR = path.join(EXP_ROOT, 'demos/livro-vermelho');

const SKIP_DIRS = new Set(['node_modules', 'dist', 'dist-emulator', '.git', '.github', '.firebase', 'functions', 'tests', 'docs', 'migrated_prompt_history', 'firebase-export-178494708600636NdGc', 'scripts']);

function rmrf(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules') {
      try { if (fs.lstatSync(p).isSymbolicLink()) { fs.unlinkSync(p); continue; } } catch {}
    }
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

function copyFiltered(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || e.name.startsWith('.env') || /^migrate.*\.cjs$/i.test(e.name)) continue;
    const sp = path.join(src, e.name);
    const dp = path.join(dest, e.name);
    if (e.isDirectory()) copyFiltered(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

function run(cmd, args, cwd, env = {}) {
  console.log(`\n>>> [livro-vermelho] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit', shell: true });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
}

function patchLivro() {
  // Copy adapters inside staged demo-adapters/
  const adDest = path.join(STAGE, 'demo-adapters');
  copyFiltered(ADAPTERS, adDest);
  // Replace services/geminiService.ts directly in stage so relative imports never pull @google/genai
  fs.writeFileSync(
    path.join(STAGE, 'services/geminiService.ts'),
    `export * from '../demo-adapters/noop-services';\n`,
    'utf8'
  );

  // Replace firebaseAuth.ts and firebaseConfig.ts directly in stage
  fs.writeFileSync(
    path.join(STAGE, 'firebaseAuth.ts'),
    `import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
export const firebaseApp = initializeApp();
export const auth = getAuth(firebaseApp);
export const isUsingFirebaseEmulators = true;
export const emulatorHost = '127.0.0.1';
export const emulatorPorts = { auth: 0, firestore: 0, database: 0, functions: 0, storage: 0 };
`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(STAGE, 'firebaseConfig.ts'),
    `import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';
import { firebaseApp } from './firebaseAuth';
export const db = getFirestore(firebaseApp);
export const rtdb = getDatabase(firebaseApp);
export const functions = getFunctions(firebaseApp, 'southamerica-east1');
export const storage = getStorage(firebaseApp);
export { auth, firebaseApp, isUsingFirebaseEmulators } from './firebaseAuth';
`,
    'utf8'
  );

  // Patch App.tsx: BrowserRouter -> HashRouter (so #/character/sheet-lyra and #/campaign/camp-valen work statically)
  const appPath = path.join(STAGE, 'App.tsx');
  let app = fs.readFileSync(appPath, 'utf8');
  app = app
    .replace('import { BrowserRouter } from \'react-router\';', 'import { HashRouter } from \'react-router\';')
    .replaceAll('<BrowserRouter>', '<HashRouter>')
    .replaceAll('</BrowserRouter>', '</HashRouter>');
  fs.writeFileSync(appPath, app, 'utf8');

  // Patch hooks/useGlobalData.ts to seed immediately from demoRpgStore without slow server checks
  const gdPath = path.join(STAGE, 'hooks/useGlobalData.ts');
  let gd = fs.readFileSync(gdPath, 'utf8');
  gd = gd.replace(
    'const readCachedItems = <T,>(cacheKey: string, requireFresh: boolean): T[] | null => {',
    'const readCachedItems = <T,>(_cacheKey: string, _requireFresh: boolean): T[] | null => { return null; }; const _oldRead = <T,>(cacheKey: string, requireFresh: boolean): T[] | null => {'
  );
  fs.writeFileSync(gdPath, gd, 'utf8');

  // Patch components/GlobalModals.tsx so NoticeModal ("Aviso Importante") does not block the demo dashboard on load
  const gmPath = path.join(STAGE, 'components/GlobalModals.tsx');
  if (fs.existsSync(gmPath)) {
    let gm = fs.readFileSync(gmPath, 'utf8');
    gm = gm.replace(
      'useModalStore.getState().openNoticeModal();',
      '/* demo: skip blocking beta notice modal on initial load */'
    );
    fs.writeFileSync(gmPath, gm, 'utf8');
  }

  // Patch index.html: strip external CDN DOMPurify, Google Fonts, textures/fog/unsplash, manifest, and SW script
  const idxPath = path.join(STAGE, 'index.html');
  let idx = fs.readFileSync(idxPath, 'utf8');
  idx = idx
    .replace(/<script\s+src="https:\/\/cdn\.jsdelivr\.net[^"]*"[^>]*><\/script>/gi, `<script>window.DOMPurify={sanitize:function(s){return String(s||'').replace(/<script[\\s\\S]*?<\\/script>/gi,'').replace(/on\\w+\\s*=/gi,'data-blocked=');}};</script>`)
    .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/gi, '')
    .replace(/<link[^>]*fonts\.gstatic\.com[^>]*>/gi, '')
    .replace(/<link[^>]*rel="manifest"[^>]*>/gi, '')
    .replace(/url\(['"]?https?:\/\/(?:www\.)?transparenttextures\.com[^)'"]*['"]?\)/gi, 'none')
    .replace(/url\(['"]?https?:\/\/raw\.githubusercontent\.com\/danielstuart14[^)'"]*['"]?\)/gi, 'none')
    .replace(/if\s*\('serviceWorker' in navigator\)\s*\{[\s\S]*?\}\s*\)\s*;\s*\}/gi, '/* SW disabled in demo */');
  // Pre-seed notice flag defensively before React mounts
  idx = idx.replace(
    'window.__pwaInstallPrompt = null;',
    "window.__pwaInstallPrompt = null; try { localStorage.setItem('noticeModalShown_v1', 'true'); } catch {}"
  );
  // Add subtle demo indicator strip at bottom of body
  idx = idx.replace(
    '<div id="root"></div>',
    `<div style="position:fixed;bottom:10px;right:10px;z-index:99999;padding:4px 10px;border-radius:999px;background:rgba(42,5,5,0.92);border:1px solid rgba(212,175,55,0.45);color:#fde68a;font:600 11px system-ui,sans-serif;pointer-events:none;">Modo Demo · Dados Fictícios · Sem IA/Firebase</div><div id="root"></div>`
  );
  fs.writeFileSync(idxPath, idx, 'utf8');

  // Remove service worker & manifest from staged public/ so demo iframe never registers or ships a SW
  for (const f of ['sw.js', '_service-worker.js', 'manifest.json']) {
    const pf = path.join(STAGE, 'public', f);
    if (fs.existsSync(pf)) fs.unlinkSync(pf);
  }
  // Strip any external texture/fog/unsplash URLs across staged src/css/tsx files
  const extUrlRe = /https?:\/\/(?:(?:www\.)?transparenttextures\.com|raw\.githubusercontent\.com\/danielstuart14|images\.unsplash\.com)/i;
  const stripExtTex = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'node_modules' && e.name !== 'dist' && e.name !== 'demo-adapters') stripExtTex(p);
      } else if (/\.(css|ts|tsx|html|js)$/.test(e.name)) {
        let s = fs.readFileSync(p, 'utf8');
        if (extUrlRe.test(s)) {
          s = s
            .replace(/bg-\[url\(['"]?https?:\/\/(?:(?:www\.)?transparenttextures\.com|raw\.githubusercontent\.com\/danielstuart14|images\.unsplash\.com)[^)'"]*['"]?\)\]/gi, 'bg-none')
            .replace(/url\(['"]?https?:\/\/(?:(?:www\.)?transparenttextures\.com|raw\.githubusercontent\.com\/danielstuart14|images\.unsplash\.com)[^)'"]*['"]?\)/gi, 'none')
            .replace(/https?:\/\/(?:(?:www\.)?transparenttextures\.com|raw\.githubusercontent\.com\/danielstuart14|images\.unsplash\.com)[^\s'"`)]+/gi, '');
          fs.writeFileSync(p, s, 'utf8');
        }
      }
    }
  };
  stripExtTex(STAGE);

  // Write clean isolated vite.config.ts (NO Sentry plugin, NO sourcemaps, ALL services aliased!)
  fs.writeFileSync(
    path.join(STAGE, 'vite.config.ts'),
    `import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ad = path.resolve(__dirname, 'demo-adapters');
const noop = path.join(ad, 'noop-services.ts');

export default defineConfig({
  base: '/demos/livro-vermelho/',
  plugins: [react(), tailwindcss()],
  define: {
    'process.env.API_KEY': JSON.stringify(''),
    'process.env.GEMINI_API_KEY': JSON.stringify(''),
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 3000,
  },
  resolve: {
    alias: [
      { find: 'framer-motion', replacement: path.resolve(__dirname, 'node_modules/framer-motion') },
      { find: /^firebase\\/app-check$/, replacement: path.join(ad, 'firebase-app.ts') },
      { find: /^firebase\\/analytics$/, replacement: path.join(ad, 'firebase-app.ts') },
      { find: /^firebase\\/performance$/, replacement: path.join(ad, 'firebase-app.ts') },
      { find: /^firebase\\/app$/, replacement: path.join(ad, 'firebase-app.ts') },
      { find: /^firebase\\/auth$/, replacement: path.join(ad, 'firebase-auth.ts') },
      { find: /^firebase\\/firestore$/, replacement: path.join(ad, 'firebase-firestore.ts') },
      { find: /^firebase\\/database$/, replacement: path.join(ad, 'firebase-database.ts') },
      { find: /^firebase\\/functions$/, replacement: path.join(ad, 'firebase-database.ts') },
      { find: /^firebase\\/storage$/, replacement: path.join(ad, 'firebase-database.ts') },
      { find: /^@google\\/genai/, replacement: noop },
      { find: /^@sentry\\/react/, replacement: noop },
      { find: /^posthog-js/, replacement: noop },
      { find: /^@\\/services\\/geminiService/, replacement: noop },
      { find: /^@\\/services\\/observability/, replacement: noop },
      { find: /^@\\/services\\/firebaseTelemetry/, replacement: noop },
      { find: /^@\\/services\\/firebaseRemoteConfig/, replacement: noop },
      { find: /^@\\/utils\\/errorLogger/, replacement: noop },
      { find: '@', replacement: path.resolve(__dirname, '.') },
    ],
  },
});
`,
    'utf8'
  );
}

function stripMapsAndScan(dir) {
  const forbidden = [
    ['firebaseio.com', /firebaseio\.com/i],
    ['firestore.googleapis.com', /firestore\.googleapis\.com/i],
    ['identitytoolkit.googleapis.com', /identitytoolkit\.googleapis\.com/i],
    ['sentry.io', /sentry\.io/i],
    ['posthog.com', /posthog\.com/i],
    ['gen-lang-client', /gen-lang-client/i],
    ['transparenttextures', /transparenttextures\.com/i],
    ['danielstuart14-fog', /raw\.githubusercontent\.com\/danielstuart14/i],
    ['unsplash', /images\.unsplash\.com/i],
    ['cdn.jsdelivr.net', /cdn\.jsdelivr\.net/i],
    ['AIzaSy', /AIzaSy[0-9A-Za-z_-]{10,}/],
  ];
  let files = 0, bytes = 0, maps = 0;
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        if (e.name.endsWith('.map')) { fs.unlinkSync(p); maps++; continue; }
        if (/service-worker|sw\.js/i.test(e.name)) {
          hits.push({ file: path.relative(dir, p), rule: 'service-worker-file' });
        }
        const st = fs.statSync(p);
        files++; bytes += st.size;
        if (/\.(js|html|css|json|svg)$/i.test(e.name)) {
          const txt = fs.readFileSync(p, 'utf8');
          for (const [name, re] of forbidden) {
            if (re.test(txt)) hits.push({ file: path.relative(dir, p), rule: name });
          }
        }
      }
    }
  };
  walk(dir);
  console.log(`[SCAN livro-vermelho] files=${files} bytes=${bytes} (${(bytes / 1024 / 1024).toFixed(2)} MB) mapsRemoved=${maps} hits=${hits.length}`);
  if (hits.length) { console.error(hits.slice(0, 20)); throw new Error('Livro Vermelho isolation scan failed!'); }
}

console.log('=== BUILDING AUTHENTIC O LIVRO VERMELHO DEMO ===');
if (!fs.existsSync(STAGE)) copyFiltered(SRC_ROOT, STAGE);
else {
  for (const e of fs.readdirSync(STAGE)) {
    if (e !== 'node_modules') fs.rmSync(path.join(STAGE, e), { recursive: true, force: true });
  }
  copyFiltered(SRC_ROOT, STAGE);
}
patchLivro();
if (!fs.existsSync(path.join(STAGE, 'node_modules'))) {
  run('npm', ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], STAGE, { CI: '1', PUPPETEER_SKIP_DOWNLOAD: 'true' });
}
run('npx', ['vite', 'build'], STAGE, { CI: '1' });
rmrf(OUT_DIR);
copyFiltered(path.join(STAGE, 'dist'), OUT_DIR);
stripMapsAndScan(OUT_DIR);
console.log('=== O LIVRO VERMELHO DEMO DONE ===');
