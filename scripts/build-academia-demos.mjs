import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const AUTH_ROOT = path.resolve('D:/programations/cerjo-dev-authentic');
const ACAD_ROOT = path.resolve('D:/programations/academia');
const STAGE_ROOT = path.resolve('D:/programations/_tmp/cerjo-demo-build');
const ADAPTERS_SRC = path.join(AUTH_ROOT, 'scripts/authentic-academia/adapters');
const OUT_TRAINER = path.join(AUTH_ROOT, 'demos/academia-trainer');
const OUT_STUDENT = path.join(AUTH_ROOT, 'demos/academia-student');

const DEMO_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#121212" stroke="#303030" stroke-width="2"/>
  <path d="M16 40L24 22H29L37 40H32.2L30.6 36H22.4L20.8 40H16ZM23.9 32H29.1L26.5 25.6L23.9 32Z" fill="#ffffff"/>
  <path d="M40 22H44.5V29H49V33H44.5V40H40V22Z" fill="#ffffff" fill-opacity="0.82"/>
</svg>`;

const SKIP_DIRS = new Set(['node_modules', '.next', '.expo', 'dist', 'out', '.git', '.sonar', 'android', 'ios']);

function rmrf(dir) {
  if (!fs.existsSync(dir)) return;
  // Remove junction inside dir first without following target!
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules') {
      try {
        const st = fs.lstatSync(p);
        if (st.isSymbolicLink()) {
          fs.unlinkSync(p);
          continue;
        }
      } catch {}
    }
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

function copyFiltered(src, dest, extraSkip = new Set()) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || extraSkip.has(e.name)) continue;
    if (e.name.startsWith('.env')) continue;
    const sp = path.join(src, e.name);
    const dp = path.join(dest, e.name);
    if (e.isDirectory()) copyFiltered(sp, dp, extraSkip);
    else fs.copyFileSync(sp, dp);
  }
}

function makeJunction(linkPath, targetPath) {
  const res = spawnSync('cmd.exe', ['/c', 'mklink', '/J', linkPath, targetPath], { stdio: 'inherit' });
  if (res.status !== 0) throw new Error(`Failed to create junction ${linkPath} -> ${targetPath}`);
}

function run(cmd, args, cwd, env = {}) {
  console.log(`\n>>> [${path.basename(cwd)}] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: 'inherit',
    shell: true,
  });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
}

function scanBundle(dir, label) {
  const forbidden = [
    ['firebaseio.com', /firebaseio\.com/i],
    ['identitytoolkit.googleapis.com', /identitytoolkit\.googleapis\.com/i],
    ['firestore.googleapis.com', /firestore\.googleapis\.com/i],
    ['securetoken.googleapis.com', /securetoken\.googleapis\.com/i],
    ['sentry.io', /sentry\.io/i],
    ['pelicano', /pelicano/i],
    ['vitor barros', /vitor[\s_-]*barros/i],
    ['AIzaSy', /AIzaSy[0-9A-Za-z_-]{10,}/],
    ['CREF', /CREF/i],
    ['vitobarro', /vitobarro/i],
    ['powerprof', /powerprof/i],
    ['pelicanos-gym', /pelicanos-gym/i],
    ['academia-treinos-app-2026', /academia-treinos-app-2026/i],
  ];
  const hits = [];
  let totalBytes = 0;
  let fileCount = 0;
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const st = fs.statSync(p);
        totalBytes += st.size;
        fileCount += 1;
        if (/\.(js|html|css|json|svg)$/i.test(e.name)) {
          const txt = fs.readFileSync(p, 'utf8');
          for (const [name, re] of forbidden) {
            if (re.test(txt)) {
              hits.push({ file: path.relative(dir, p), rule: name });
            }
          }
        }
      }
    }
  };
  walk(dir);
  console.log(`[SCAN ${label}] files=${fileCount} bytes=${totalBytes} (${(totalBytes / 1024 / 1024).toFixed(2)} MB) hits=${hits.length}`);
  if (hits.length) {
    console.error(hits.slice(0, 20));
    throw new Error(`Isolation/branding scan failed for ${label}!`);
  }
}

function buildTrainer() {
  const stage = path.join(STAGE_ROOT, 'web-trainer');
  console.log('=== STAGING web-trainer ===');
  rmrf(stage);
  copyFiltered(path.join(ACAD_ROOT, 'web-trainer'), stage, new Set(['api']));
  // Remove client branding logos in public/
  for (const img of ['logo_trainer.png', 'pelicanos-gym-logo.jpg', 'vitor-barros-logo.png']) {
    const p = path.join(stage, 'public', img);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  fs.writeFileSync(path.join(stage, 'public/logo_demo.svg'), DEMO_LOGO_SVG, 'utf8');
  // Remove sentry configs
  for (const sf of ['sentry.client.config.ts', 'sentry.edge.config.ts', 'sentry.server.config.ts']) {
    const p = path.join(stage, sf);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  // Remove src/app/api if present
  rmrf(path.join(stage, 'src/app/api'));
  // Copy adapters inside staged src/demo-adapters
  const adaptersDest = path.join(stage, 'src/demo-adapters');
  copyFiltered(ADAPTERS_SRC, adaptersDest);

  // Replace src/lib/firebase.ts and src/lib/prescriptionClient.ts directly in stage
  fs.writeFileSync(
    path.join(stage, 'src/lib/firebase.ts'),
    `export { auth, db, storage, default } from "@/demo-adapters/lib-firebase";\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(stage, 'src/lib/prescriptionClient.ts'),
    `export * from "@/demo-adapters/prescription-client-demo";\n`,
    'utf8'
  );

  // Replace BuildInfoBadge with clean demo pill
  fs.writeFileSync(
    path.join(stage, 'src/components/BuildInfoBadge.tsx'),
    `export function BuildInfoBadge() {
  return (
    <div style={{position:'fixed',bottom:10,right:10,zIndex:9999,padding:'4px 10px',borderRadius:999,background:'rgba(18,18,18,0.88)',border:'1px solid rgba(255,255,255,0.16)',color:'#e5e7eb',fontSize:11,fontWeight:600,pointerEvents:'none'}}>
      Modo Demo · Dados Fictícios
    </div>
  );
}
`,
    'utf8'
  );

  // Patch branding in layout.tsx, page.tsx, login/page.tsx (ONLY inside stage!)
  const layoutPath = path.join(stage, 'src/app/layout.tsx');
  let layout = fs.readFileSync(layoutPath, 'utf8');
  layout = layout
    .replaceAll('/logo_trainer.png', '/demos/academia-trainer/logo_demo.svg')
    .replaceAll('Academia Treinos - Treinador', 'Academia Horizonte (Demo) — Treinador')
    .replace(
      'import { BuildInfoBadge } from "@/components/BuildInfoBadge";',
      'import { BuildInfoBadge } from "@/components/BuildInfoBadge";\nimport { DemoFetchGuard } from "@/demo-adapters/demo-fetch-guard";'
    )
    .replace('<AuthProvider>', '<DemoFetchGuard />\n        <AuthProvider>');
  fs.writeFileSync(layoutPath, layout, 'utf8');

  for (const rel of ['src/app/page.tsx', 'src/app/login/page.tsx']) {
    const fp = path.join(stage, rel);
    if (!fs.existsSync(fp)) continue;
    let s = fs.readFileSync(fp, 'utf8');
    s = s
      .replaceAll('/logo_trainer.png', '/demos/academia-trainer/logo_demo.svg')
      .replaceAll('Vitor Barros Brand Logo', 'Academia Horizonte Demo')
      .replaceAll('Vitor Barros Logo', 'Academia Horizonte Demo')
      .replaceAll('Vitor Barros', 'Academia Horizonte')
      .replaceAll('Pelicanos Gym', 'Academia Horizonte')
      .replaceAll('REGISTRO PROFISSIONAL', 'AMBIENTE DEMONSTRATIVO')
      .replaceAll('CREF1-059291', 'DEMO-000000')
      .replaceAll('https://instagram.com/powerprof.vitobarro.40', '#demo-info')
      .replaceAll('@powerprof.vitobarro.40', '@academia.horizonte.demo')
      .replaceAll('target="_blank" ', '');
    fs.writeFileSync(fp, s, 'utf8');
  }

  // Write static export next.config.ts with build-time webpack aliases
  const nextCfg = `import type { NextConfig } from "next";
import path from "node:path";

const adapters = path.resolve(process.cwd(), "src/demo-adapters");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/demos/academia-trainer",
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },
  env: {
    NEXT_PUBLIC_DEMO_ROLE: "trainer",
    NEXT_PUBLIC_DEMO_MODE: "true",
    NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA: "demo",
  },
  webpack(config) {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "firebase/app$": path.join(adapters, "firebase-app.ts"),
      "firebase/auth$": path.join(adapters, "firebase-auth.ts"),
      "firebase/firestore$": path.join(adapters, "firebase-firestore.ts"),
      "firebase/storage$": path.join(adapters, "firebase-storage.ts"),
      "@sentry/nextjs$": path.join(adapters, "sentry-noop.ts"),
      "@/lib/firebase$": path.join(adapters, "lib-firebase.ts"),
      "@/lib/prescriptionClient$": path.join(adapters, "prescription-client-demo.ts"),
    };
    return config;
  },
};

export default nextConfig;
`;
  fs.writeFileSync(path.join(stage, 'next.config.ts'), nextCfg, 'utf8');

  makeJunction(path.join(stage, 'node_modules'), path.join(ACAD_ROOT, 'web-trainer/node_modules'));

  run('npx', ['next', 'build', '--webpack'], stage, {
    NEXT_PUBLIC_DEMO_ROLE: 'trainer',
    NEXT_PUBLIC_DEMO_MODE: 'true',
    NEXT_PUBLIC_SENTRY_DSN: '',
    SENTRY_SUPPRESS_GLOBAL_ERROR_HANDLER_FILE_WARNING: '1',
    CI: '1',
  });

  rmrf(OUT_TRAINER);
  copyFiltered(path.join(stage, 'out'), OUT_TRAINER);
  // Mirror Next.js 16 App Router static export prefetch paths (__next.<seg>/__PAGE__.txt -> __next.<seg>.__PAGE__.txt)
  const mirrorNextPageTxt = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const full = path.join(dir, e.name);
      if (/^__next\.(.+)$/.test(e.name)) {
        const pageTxt = path.join(full, '__PAGE__.txt');
        if (fs.existsSync(pageTxt)) {
          fs.copyFileSync(pageTxt, path.join(dir, `${e.name}.__PAGE__.txt`));
        }
      }
      mirrorNextPageTxt(full);
    }
  };
  mirrorNextPageTxt(OUT_TRAINER);
  scanBundle(OUT_TRAINER, 'academia-trainer');
}

function buildStudent() {
  const stage = path.join(STAGE_ROOT, 'mobile-student');
  console.log('\n=== STAGING mobile-student ===');
  rmrf(stage);
  copyFiltered(path.join(ACAD_ROOT, 'mobile-student'), stage);
  // Copy adapters inside staged src/demo-adapters
  const adaptersDest = path.join(stage, 'src/demo-adapters');
  copyFiltered(ADAPTERS_SRC, adaptersDest);
  // Hard-pin default role to student inside staged adapter
  const stagedAuthPath = path.join(adaptersDest, 'firebase-auth.ts');
  let stagedAuth = fs.readFileSync(stagedAuthPath, 'utf8');
  stagedAuth = stagedAuth.replace(
    "const DEFAULT_ROLE: 'trainer' | 'student' = 'trainer';",
    "const DEFAULT_ROLE: 'trainer' | 'student' = 'student';"
  );
  fs.writeFileSync(stagedAuthPath, stagedAuth, 'utf8');

  // Replace src/lib/firebase.ts directly in stage
  fs.writeFileSync(
    path.join(stage, 'src/lib/firebase.ts'),
    `globalThis.__CERJO_DEMO_ROLE__ = 'student';\nexport { auth, db, storage, default } from "@/demo-adapters/lib-firebase";\n`,
    'utf8'
  );

  // Local entry file so Expo Router resolves cleanly without following junction outside projectRoot
  fs.writeFileSync(
    path.join(stage, 'entry.js'),
    `globalThis.__CERJO_DEMO_ROLE__ = 'student';\nimport 'expo-router/entry';\n`,
    'utf8'
  );
  const pkgPath = path.join(stage, 'package.json');
  const pkgJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkgJson.main = './entry.js';
  fs.writeFileSync(pkgPath, JSON.stringify(pkgJson, null, 2), 'utf8');

  // Set global role before any import inside _layout.tsx and disable PWA install banner inside demo
  const layoutPath = path.join(stage, 'src/app/_layout.tsx');
  let layout = fs.readFileSync(layoutPath, 'utf8');
  layout = `globalThis.__CERJO_DEMO_ROLE__ = 'student';\n` + layout;
  layout = layout.replace('setShowInstallBanner(true);', 'setShowInstallBanner(false);');
  layout = layout.replace('setShowInstallBanner(true);', 'setShowInstallBanner(false);');
  fs.writeFileSync(layoutPath, layout, 'utf8');

  // Remove client branding logos & service worker/manifest in staged public/ (never register SW in demo iframe!)
  const studentPub = path.join(stage, 'public');
  if (fs.existsSync(studentPub)) {
    for (const f of ['sw.js', 'manifest.json', 'pelicanos-gym-logo.jpg', 'vitor-barros-logo.png', 'logo_trainer.png']) {
      const fp = path.join(studentPub, f);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
  }
  const htmlPath = path.join(stage, 'src/app/+html.tsx');
  if (fs.existsSync(htmlPath)) {
    let h = fs.readFileSync(htmlPath, 'utf8');
    h = h
      .replace(/pelicano'?s?\s*gym/gi, 'Academia Horizonte Demo')
      .replace(/pelicano/gi, 'Horizonte')
      .replace(/<link[^>]*rel="manifest"[^>]*\/?>/gi, '')
      .replace(/<link[^>]*rel="apple-touch-icon"[^>]*\/?>/gi, '')
      .replace(/<script\b[^>]*dangerouslySetInnerHTML=\{\{\s*__html:\s*`[\s\S]*?serviceWorker[\s\S]*?`\s*\}\}\s*\/>/gi, '');
    fs.writeFileSync(htmlPath, h, 'utf8');
  }
  // Remove client logo file from staged assets & replace LoginScreen cleanly
  for (const img of ['pelicanos-gym-logo.jpg', 'vitor-barros-logo.png', 'logo_trainer.png']) {
    const ip = path.join(stage, 'assets/images', img);
    if (fs.existsSync(ip)) fs.unlinkSync(ip);
  }
  const loginPath = path.join(stage, 'src/components/LoginScreen.tsx');
  if (fs.existsSync(loginPath)) {
    let l = fs.readFileSync(loginPath, 'utf8');
    l = l
      .replace(/<Image\s+source=\{require\([^)]+\)\}\s+style=\{styles\.logoImage\}\s+resizeMode="cover"\s*\/>/, '<View style={[styles.logoImage, { backgroundColor: "#18181b", alignItems: "center", justifyContent: "center" }]}><Text style={{ color: "#ffffff", fontWeight: "800", fontSize: 28 }}>AH</Text></View>')
      .replace(/pelicanos?\s*gym/gi, 'Academia Horizonte')
      .replace(/pelicano/gi, 'Horizonte');
    fs.writeFileSync(loginPath, l, 'utf8');
  }

  // Update app.json to remove sentry plugin & configure static web baseUrl
  const appJsonPath = path.join(stage, 'app.json');
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  appJson.expo.name = 'Academia Horizonte Demo';
  appJson.expo.web = { ...(appJson.expo.web || {}), output: 'static' };
  appJson.expo.experiments = { ...(appJson.expo.experiments || {}), baseUrl: '/demos/academia-student' };
  appJson.expo.plugins = (appJson.expo.plugins || []).filter((p) => {
    const n = Array.isArray(p) ? p[0] : p;
    return !String(n).includes('sentry');
  });
  fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2), 'utf8');

  // Custom metro.config.js redirecting Firebase/Sentry imports to build-time adapters
  const metroCfg = `const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const adapters = path.resolve(__dirname, 'src/demo-adapters');
config.watchFolders = [path.resolve('D:/programations/academia/mobile-student/node_modules')];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules'), path.resolve('D:/programations/academia/mobile-student/node_modules')];

const EXACT_MAP = {
  'firebase/app': path.join(adapters, 'firebase-app.ts'),
  'firebase/auth': path.join(adapters, 'firebase-auth.ts'),
  'firebase/firestore': path.join(adapters, 'firebase-firestore.ts'),
  'firebase/storage': path.join(adapters, 'firebase-storage.ts'),
  '@sentry/react-native': path.join(adapters, 'sentry-noop.ts'),
  '@/lib/firebase': path.join(adapters, 'lib-firebase.ts'),
};

const origResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (Object.prototype.hasOwnProperty.call(EXACT_MAP, moduleName)) {
    return { type: 'sourceFile', filePath: EXACT_MAP[moduleName] };
  }
  if (moduleName.endsWith('/lib/firebase') || moduleName === './firebase' && context.originModulePath.includes('src' + path.sep + 'lib')) {
    return { type: 'sourceFile', filePath: EXACT_MAP['@/lib/firebase'] };
  }
  if (origResolve) return origResolve(context, moduleName, platform);
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
`;
  fs.writeFileSync(path.join(stage, 'metro.config.js'), metroCfg, 'utf8');

  makeJunction(path.join(stage, 'node_modules'), path.join(ACAD_ROOT, 'mobile-student/node_modules'));

  const metroRuntimeParent = path.join(ACAD_ROOT, 'mobile-student/node_modules/react-native/node_modules');
  run('npx', ['expo', 'export', '-p', 'web', '--clear'], stage, {
    EXPO_PUBLIC_DEMO_ROLE: 'student',
    EXPO_PUBLIC_DEMO_MODE: 'true',
    EXPO_PUBLIC_SENTRY_DSN: '',
    NODE_PATH: metroRuntimeParent,
    CI: '1',
  });

  rmrf(OUT_STUDENT);
  copyFiltered(path.join(stage, 'dist'), OUT_STUDENT);
  scanBundle(OUT_STUDENT, 'academia-student');
}

const target = process.argv[2] || 'all';
if (target === 'all' || target === 'trainer') buildTrainer();
if (target === 'all' || target === 'student') buildStudent();
console.log('\n=== DONE BUILDING AUTHENTIC ACADEMIA DEMOS ===');
