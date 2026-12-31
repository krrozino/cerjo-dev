import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXP_ROOT = path.resolve('D:/programations/cerjo-dev-expansion');
const SRC_ROOT = path.resolve('D:/programations/winlab');
const STAGE = path.resolve('D:/programations/_tmp/cerjo-expansion-build/winlab');
const OUT_DIR = path.join(EXP_ROOT, 'demos/winlab');

const SKIP_DIRS = new Set(['node_modules', '.next', 'out', '.git', '.github', 'tests', 'docs']);

function rmrf(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules') {
      try {
        if (fs.lstatSync(p).isSymbolicLink()) { fs.unlinkSync(p); continue; }
      } catch {}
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
  console.log(`\n>>> [winlab] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit', shell: true });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
}

function sanitizeFiles() {
  // Replace institution name Microlins -> Horizonte across all staged src files
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx|css|js|mjs|json)$/.test(e.name)) {
        let s = fs.readFileSync(p, 'utf8');
        const orig = s;
        s = s
          .replaceAll('microlins.com.br', 'horizonte.edu.br')
          .replaceAll('MicrolinsAdmin', 'LabAdmin')
          .replaceAll('Microlins Lab', 'LAB-HORIZONTE-01')
          .replaceAll('Microlins', 'Escola Horizonte')
          .replaceAll('"microlins"', '"horizonte"')
          .replaceAll("'microlins'", "'horizonte'");
        if (s !== orig) fs.writeFileSync(p, s, 'utf8');
      }
    }
  };
  walk(path.join(STAGE, 'src'));

  // Intercept downloadBlob in staged src/app/page.tsx so visitors NEVER download/execute .ps1/.zip scripts
  const pagePath = path.join(STAGE, 'src/app/page.tsx');
  let page = fs.readFileSync(pagePath, 'utf8');
  page = page.replace(
    /function downloadBlob\(name: string, blob: Blob\) \{[\s\S]*?\n\}/,
    `function downloadBlob(name: string, blob: Blob) {
  if (typeof window !== "undefined") {
    const kb = Math.max(0.1, blob.size / 1024).toFixed(1);
    window.dispatchEvent(new CustomEvent("cerjo-winlab-demo-export", { detail: { name, kb } }));
  }
}`
  );

  // Add demo banner + simulated export toast + CERJO_DEMO_RESET listener
  const demoBannerCode = `
function DemoRuntimeBanner() {
  const [notice, setNotice] = useState<{ name: string; kb: string } | null>(null);
  useEffect(() => {
    const onExport = (ev: Event) => {
      const d = (ev as CustomEvent<{ name: string; kb: string }>).detail;
      setNotice(d);
    };
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data?.type === "CERJO_DEMO_RESET") window.location.reload();
    };
    window.addEventListener("cerjo-winlab-demo-export", onExport);
    window.addEventListener("message", onMsg);
    return () => {
      window.removeEventListener("cerjo-winlab-demo-export", onExport);
      window.removeEventListener("message", onMsg);
    };
  }, []);
  return (
    <div role="status" style={{ position: "sticky", top: 0, zIndex: 50, padding: "8px 16px", background: "#0f172a", borderBottom: "1px solid #334155", color: "#e2e8f0", fontSize: 12, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <span><strong style={{ color: "#38bdf8" }}>Modo Demo · LAB-HORIZONTE-01 (fictício)</strong> — Nenhum script PowerShell é executado ou gravado no seu dispositivo.</span>
      {notice && (
        <span style={{ background: "#064e3b", color: "#a7f3d0", padding: "3px 10px", borderRadius: 999, fontWeight: 600 }}>
          Exportação simulada: {notice.name} ({notice.kb} KB em memória)
        </span>
      )}
    </div>
  );
}
`;
  page = page.replace('import { useMemo, useState } from "react";', 'import { useEffect, useMemo, useState } from "react";');
  page = page.replace('export default function Home() {', demoBannerCode + '\nexport default function Home() {');
  page = page.replace('<main>', '<><DemoRuntimeBanner /><main>');
  page = page.replace('</main>\n  );\n}', '</main></>\n  );\n}');
  // Fallback if CRLF
  if (!page.includes('</main></>')) {
    page = page.replace('</main>\r\n  );\r\n}', '</main></>\r\n  );\r\n}');
  }
  fs.writeFileSync(pagePath, page, 'utf8');

  // Update metadata in layout.tsx
  const layoutPath = path.join(STAGE, 'src/app/layout.tsx');
  let layout = fs.readFileSync(layoutPath, 'utf8');
  layout = layout.replace('title: "WinLab Configurator"', 'title: "WinLab Configurator (Demo LAB-HORIZONTE-01)"');
  fs.writeFileSync(layoutPath, layout, 'utf8');

  // Static export next.config.ts
  fs.writeFileSync(
    path.join(STAGE, 'next.config.ts'),
    `import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/demos/winlab",
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
  typescript: { ignoreBuildErrors: true },
};
export default nextConfig;
`,
    'utf8'
  );
}

function mirrorNextPageTxt(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (/^__next\.(.+)$/.test(e.name)) {
      const pt = path.join(full, '__PAGE__.txt');
      if (fs.existsSync(pt)) fs.copyFileSync(pt, path.join(dir, `${e.name}.__PAGE__.txt`));
    }
    mirrorNextPageTxt(full);
  }
}

function stripMapsAndScan(dir) {
  const forbidden = [
    ['microlins', /microlins/i],
    ['firebaseio.com', /firebaseio\.com/i],
    ['supabase.co', /supabase\.co/i],
    ['sentry.io', /sentry\.io/i],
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
        const st = fs.statSync(p);
        files++; bytes += st.size;
        if (/\.(js|html|css|json|txt|svg)$/i.test(e.name)) {
          const txt = fs.readFileSync(p, 'utf8');
          for (const [name, re] of forbidden) {
            if (re.test(txt)) hits.push({ file: path.relative(dir, p), rule: name });
          }
        }
      }
    }
  };
  walk(dir);
  console.log(`[SCAN winlab] files=${files} bytes=${bytes} (${(bytes / 1024 / 1024).toFixed(2)} MB) mapsRemoved=${maps} hits=${hits.length}`);
  if (hits.length) { console.error(hits.slice(0, 20)); throw new Error('WinLab isolation scan failed!'); }
}

console.log('=== BUILDING AUTHENTIC WINLAB DEMO ===');
if (!fs.existsSync(STAGE)) copyFiltered(SRC_ROOT, STAGE);
else {
  for (const e of fs.readdirSync(STAGE)) {
    if (e !== 'node_modules') fs.rmSync(path.join(STAGE, e), { recursive: true, force: true });
  }
  copyFiltered(SRC_ROOT, STAGE);
}
sanitizeFiles();
if (!fs.existsSync(path.join(STAGE, 'node_modules'))) {
  run('npm', ['install', '--no-audit', '--no-fund', '--no-package-lock'], STAGE, { CI: '1' });
}
run('npx', ['next', 'build', '--webpack'], STAGE, { CI: '1' });
rmrf(OUT_DIR);
copyFiltered(path.join(STAGE, 'out'), OUT_DIR);
mirrorNextPageTxt(OUT_DIR);
stripMapsAndScan(OUT_DIR);
console.log('=== WINLAB DEMO DONE ===');
