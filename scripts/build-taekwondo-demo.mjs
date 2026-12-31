import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXP_ROOT = path.resolve('D:/programations/cerjo-dev-expansion');
const SRC_ROOT = path.resolve('D:/programations/kukkiwon site');
const STAGE = path.resolve('D:/programations/_tmp/cerjo-expansion-build/taekwondo');
const ADAPTER = path.join(EXP_ROOT, 'scripts/authentic-taekwondo/adapters/catalog-api-demo.ts');
const OUT_DIR = path.join(EXP_ROOT, 'demos/taekwondo');

const SKIP_DIRS = new Set(['node_modules', '.astro', '.preview-build', '.local-validation', 'dist', '.git', '.github', 'tests', 'docs', 'review-output', 'test-results', 'supabase', 'workers', 'tools']);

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
    if (SKIP_DIRS.has(e.name) || e.name.startsWith('.env')) continue;
    const sp = path.join(src, e.name);
    const dp = path.join(dest, e.name);
    if (e.isDirectory()) copyFiltered(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

function run(cmd, args, cwd, env = {}) {
  console.log(`\n>>> [taekwondo] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit', shell: true });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
}

function patchTaekwondo() {
  // 1. Remove internal/research/provisional/school pages in staging (strict authorization boundary!)
  const rmPages = [
    'src/pages/pesquisa-local.astro',
    'src/pages/atlas-mao-local.astro',
    'src/pages/acervo.astro',
    'src/pages/escolas.astro',
    'src/pages/curriculo.astro',
    'src/pages/curriculos.astro',
    'src/pages/estudos.astro',
  ];
  for (const rp of rmPages) {
    const fp = path.join(STAGE, rp);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }

  // 2. Replace catalog-api.ts with static authorized public dataset adapter (ZERO Supabase!)
  fs.copyFileSync(ADAPTER, path.join(STAGE, 'src/lib/catalog-api.ts'));

  // 3. Replace school-api.ts with harmless empty stub (no Supabase)
  fs.writeFileSync(
    path.join(STAGE, 'src/lib/school-api.ts'),
    `export const schoolStorageEnabled = false;
export const schoolConfigured = () => false;
export const schoolClient = () => null;
export const mediaFields = "";
export const schoolError = () => "Área de escolas desativada no modo demonstrativo.";
export const saveSchoolCurriculum = async () => null;
export const publicSchoolCurriculum = async () => null;
export const publicTermMedia = async () => [];
export const isSchoolApiConfigured = () => false;
export const isSchoolsConfigured = () => false;
`,
    'utf8'
  );

  // 3b. Replace school-images.ts with harmless empty stub
  fs.writeFileSync(
    path.join(STAGE, 'src/lib/school-images.ts'),
    `export const isAllowedSchoolMediaUrl = () => false;\nexport const safeSchoolImageUrl = () => null;\nexport const safeSchoolMediaUrl = () => null;\nexport const isAuthorizedMediaUrl = () => false;\nexport const downloadSchoolImage = async () => null;\nexport const schoolImageUrl = () => null;\n`,
    'utf8'
  );

  // 4. Write clean authorized Base.astro with /demos/taekwondo/ base prefix + sessionStorage theme isolation + reset listener
  fs.writeFileSync(
    path.join(STAGE, 'src/layouts/Base.astro'),
    `---
import '../styles/global.css';
const { title = 'Taekwondo para Todos — Biblioteca Pública (Demo)' } = Astro.props;
const BASE = '/demos/taekwondo';
const links = [
  { label: 'Início', href: BASE + '/' },
  { label: 'Catálogo', href: BASE + '/catalogo/' },
  { label: 'Atlas corporal', href: BASE + '/atlas/' },
  { label: 'Fundamentos', href: BASE + '/fundamentos/alturas-e-direcoes/' },
  { label: 'Poomsae', href: BASE + '/poomsae/' },
  { label: 'Kyorugi', href: BASE + '/kyorugi/' },
  { label: 'Aprender', href: BASE + '/aprender/' },
  { label: 'Fontes', href: BASE + '/fontes/' },
];
const path = Astro.url.pathname.replace(/\\/$/, '') || '/';
---
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <meta name="description" content="Demonstração estática da biblioteca educacional independente Taekwondo para Todos."/>
  <title>{title}</title>
  <script is:inline>
    (() => {
      const KEY = 'cerjo_tkd_demo_theme';
      let selected = null;
      try {
        const saved = sessionStorage.getItem(KEY);
        if (saved === 'dark' || saved === 'light') selected = saved;
      } catch {}
      const apply = () => {
        const dark = (selected || 'light') === 'dark';
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
          btn.textContent = dark ? '☀ Tema claro' : '☾ Tema escuro';
          btn.setAttribute('aria-pressed', String(dark));
        });
      };
      apply();
      document.addEventListener('DOMContentLoaded', () => {
        apply();
        document.querySelectorAll('[data-theme-toggle]').forEach(btn =>
          btn.addEventListener('click', () => {
            selected = (selected || 'light') === 'dark' ? 'light' : 'dark';
            try { sessionStorage.setItem(KEY, selected); } catch {}
            apply();
          })
        );
      });
      window.addEventListener('message', (ev) => {
        if (ev.origin !== window.location.origin) return;
        if (ev.data && ev.data.type === 'CERJO_DEMO_RESET') {
          try { sessionStorage.removeItem(KEY); } catch {}
          window.location.href = '/demos/taekwondo/';
        }
      });
    })();
  </script>
</head>
<body>
<aside style="background:#0f172a;color:#e2e8f0;font-size:12px;padding:7px 16px;text-align:center;border-bottom:1px solid #334155;">
  <strong>Modo Demo Estático</strong> · Conteúdos públicos autorizados em memória (sem Supabase nem registros internos em revisão)
</aside>
<header class="site-header">
  <nav class="shell site-navigation" aria-label="Menu principal">
    <a class="logo" href={BASE + '/'} aria-label="Taekwondo para Todos — página inicial">
      <span class="logo-mark" aria-hidden="true">태</span>
      <span class="logo-name">Taekwondo <b>para Todos</b><small>Biblioteca educacional independente</small></span>
    </a>
    <div class="site-links">
      {links.map(link => <a href={link.href} class={path === link.href.replace(/\\/$/, '') ? 'active' : ''}>{link.label}</a>)}
    </div>
    <button type="button" class="theme-toggle" data-theme-toggle aria-label="Alternar tema" aria-pressed="false">☾ Tema escuro</button>
  </nav>
</header>
<main><slot /></main>
<footer class="shell"><p>Iniciativa educacional independente. Não afiliada nem homologada pela Kukkiwon. Demonstração pública offline com terminologia geral de referência.</p></footer>
</body>
</html>
`,
    'utf8'
  );

  // 5. Prefix internal links in staged pages & components to /demos/taekwondo/...
  const prefixes = ['/atlas', '/catalogo', '/glossario', '/fundamentos/alturas-e-direcoes', '/poomsae', '/kyorugi', '/aprender', '/tecnica', '/fontes', '/acervo', '/escolas', '/curriculos', '/estudos'];
  const rewriteLinks = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) rewriteLinks(p);
      else if (/\.(astro|tsx|ts)$/.test(e.name) && !e.name.endsWith('catalog-api.ts') && !e.name.endsWith('Base.astro')) {
        let s = fs.readFileSync(p, 'utf8');
        const orig = s;
        for (const pref of prefixes) {
          // Redirect removed pages to authorized equivalents
          const dest = ['/acervo', '/escolas', '/curriculos', '/estudos'].includes(pref) ? '/catalogo' : pref;
          s = s
            .replaceAll(`href="${pref}"`, `href="/demos/taekwondo${dest}/"`)
            .replaceAll(`href="${pref}?`, `href="/demos/taekwondo${dest}/?`)
            .replaceAll(`href={"${pref}?`, `href={"/demos/taekwondo${dest}/?`)
            .replaceAll(`href={'${pref}?`, `href={'/demos/taekwondo${dest}/?`);
        }
        if (s !== orig) fs.writeFileSync(p, s, 'utf8');
      }
    }
  };
  rewriteLinks(path.join(STAGE, 'src/pages'));
  rewriteLinks(path.join(STAGE, 'src/components'));

  // Clean public homepage text so it doesn't promote removed private pages
  const idxPath = path.join(STAGE, 'src/pages/index.astro');
  let idx = fs.readFileSync(idxPath, 'utf8');
  idx = idx
    .replaceAll('Acervo em revisão', 'Catálogo de técnicas')
    .replaceAll('Currículo da sua escola', 'Fundamentos e direções')
    .replaceAll('Organize o conhecimento da sua escola', 'Explore a terminologia técnica')
    .replaceAll('Acessar área do professor', 'Abrir catálogo técnico')
    .replaceAll('Meu espaço de estudos', 'Aprender e revisar');
  fs.writeFileSync(idxPath, idx, 'utf8');

  // Remove the provisional archive card from catalogo.astro (points to removed /acervo)
  const catPath = path.join(STAGE, 'src/pages/catalogo.astro');
  if (fs.existsSync(catPath)) {
    let cat = fs.readFileSync(catPath, 'utf8');
    cat = cat.replace(/<div class="card">[\s\S]*?acervo provisório[\s\S]*?<\/div>\s*/i, '');
    fs.writeFileSync(catPath, cat, 'utf8');
  }

  // 6. Simplify astro.config.mjs for clean isolated static export (no research/glossary preview banners, no source maps)
  fs.writeFileSync(
    path.join(STAGE, 'astro.config.mjs'),
    `import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({
  output: 'static',
  base: '/demos/taekwondo',
  trailingSlash: 'always',
  integrations: [react()],
  vite: {
    build: { sourcemap: false },
  },
});
`,
    'utf8'
  );
}

function stripMapsAndScan(dir) {
  const forbidden = [
    ['supabase.co', /supabase\.co/i],
    ['sb_publishable', /sb_publishable_/i],
    ['sb_secret', /sb_secret_/i],
    ['108 rascunhos', /108 rascunhos/i],
    ['pesquisa-local', /pesquisa-local/i],
  ];
  let files = 0, bytes = 0, maps = 0;
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        if (e.name.endsWith('.map')) { fs.unlinkSync(p); maps++; continue; }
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
  console.log(`[SCAN taekwondo] files=${files} bytes=${bytes} (${(bytes / 1024 / 1024).toFixed(2)} MB) mapsRemoved=${maps} hits=${hits.length}`);
  if (hits.length) { console.error(hits.slice(0, 20)); throw new Error('Taekwondo isolation scan failed!'); }
}

console.log('=== BUILDING AUTHENTIC TAEKWONDO DEMO ===');
if (!fs.existsSync(STAGE)) copyFiltered(SRC_ROOT, STAGE);
else {
  for (const e of fs.readdirSync(STAGE)) {
    if (e !== 'node_modules') fs.rmSync(path.join(STAGE, e), { recursive: true, force: true });
  }
  copyFiltered(SRC_ROOT, STAGE);
}
patchTaekwondo();
if (!fs.existsSync(path.join(STAGE, 'node_modules'))) {
  run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts'], STAGE, { CI: '1' });
}
run('npx', ['astro', 'build'], STAGE, { CI: '1' });
rmrf(OUT_DIR);
copyFiltered(path.join(STAGE, 'dist'), OUT_DIR);
stripMapsAndScan(OUT_DIR);
console.log('=== TAEKWONDO DEMO DONE ===');
