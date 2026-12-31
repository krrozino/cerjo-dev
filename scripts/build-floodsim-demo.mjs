import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXP_ROOT = path.resolve('D:/programations/cerjo-dev-expansion');
const SRC_ROOT = path.resolve('D:/programations/padua-floodsim');
const STAGE = path.resolve('D:/programations/_tmp/cerjo-expansion-build/padua-floodsim');
const ADAPTER = path.join(EXP_ROOT, 'scripts/authentic-floodsim/adapters/demo-flood-data.ts');
const OUT_DIR = path.join(EXP_ROOT, 'demos/padua-floodsim');

const SKIP_DIRS = new Set(['node_modules', '.next', '.worktrees', 'out', '.git', '.github', 'tests', 'docs', 'test-results', 'academic-test', '.agents']);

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

function makeJunction(linkPath, targetPath) {
  const res = spawnSync('cmd.exe', ['/c', 'mklink', '/J', linkPath, targetPath], { stdio: 'inherit' });
  if (res.status !== 0) throw new Error(`Failed junction ${linkPath}`);
}

function run(cmd, args, cwd, env = {}) {
  console.log(`\n>>> [floodsim] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit', shell: true });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
}

function patchFloodSim() {
  // Remove server API routes in staging
  rmrf(path.join(STAGE, 'app/api'));

  // Copy synthetic adapter
  const adDir = path.join(STAGE, 'lib/demo-adapters');
  fs.mkdirSync(adDir, { recursive: true });
  fs.copyFileSync(ADAPTER, path.join(adDir, 'demo-flood-data.ts'));

  // 1. Replace lib/sgb/useSgbFlood.ts to read synthetic polygons synchronously/in-memory
  fs.writeFileSync(
    path.join(STAGE, 'lib/sgb/useSgbFlood.ts'),
    `"use client";
import { useMemo } from "react";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { computeDerivedFloodArea, type DerivedFloodAreaResult } from "@/lib/sgb/area";
import { buildSyntheticFloodGeoJSON } from "@/lib/demo-adapters/demo-flood-data";

export type FloodGeometry = FeatureCollection<Polygon | MultiPolygon>;
export const EMPTY_FLOOD: FloodGeometry = { type: "FeatureCollection", features: [] };
export type FloodLayerStatus = {
  state: "loading" | "official" | "empty" | "error";
  levelCm: number;
  layerName?: string;
  message?: string;
};

export function useSgbFlood(level: number, retryToken: number, enabled = true) {
  const levelCm = Math.round(level * 100);
  const geojson = useMemo(
    () => (enabled ? buildSyntheticFloodGeoJSON(levelCm) : EMPTY_FLOOD),
    [enabled, levelCm, retryToken],
  );
  const status: FloodLayerStatus = useMemo(
    () =>
      enabled
        ? { state: "official", levelCm, layerName: \`SINTETICO_\${levelCm}cm\` }
        : { state: "loading", levelCm },
    [enabled, levelCm],
  );
  const derivedArea: DerivedFloodAreaResult | null = useMemo(() => {
    if (!enabled) return null;
    return computeDerivedFloodArea(geojson, levelCm);
  }, [enabled, geojson, levelCm]);

  return { status, geojson, retryToken, derivedArea };
}
`,
    'utf8'
  );

  // 2. Patch lib/hydro/useHydroMonitoring.ts to use synthetic readings (ZERO /api/hydro/* fetches)
  fs.writeFileSync(
    path.join(STAGE, 'lib/hydro/useHydroMonitoring.ts'),
    `"use client";
import { useMemo } from "react";
import {
  initialMonitoringState,
  measurementAgeMinutes,
  updateMonitoringState,
  type MonitoringState,
} from "./monitoringState";
import { buildSyntheticObservationsPayload } from "@/lib/demo-adapters/demo-flood-data";

export interface HydroMonitoringState extends MonitoringState {
  ageMinutes: number | null;
}

export function useHydroMonitoring(enabled: boolean): HydroMonitoringState {
  const payload = useMemo(() => (enabled ? buildSyntheticObservationsPayload() : null), [enabled]);
  const state = useMemo(() => {
    if (!enabled || !payload) return initialMonitoringState;
    try {
      return updateMonitoringState(initialMonitoringState, 200, payload, Date.now());
    } catch {
      return { ...initialMonitoringState };
    }
  }, [enabled, payload]);
  return { ...state, ageMinutes: measurementAgeMinutes(state.reading, Date.now()) };
}
`,
    'utf8'
  );

  // 3. Patch components/map/FloodMap.tsx: local worker URL + offline self-contained MapLibre style (NO remote tiles/glyphs!)
  const fmPath = path.join(STAGE, 'components/map/FloodMap.tsx');
  let fm = fs.readFileSync(fmPath, 'utf8');
  fm = fm.replace(
    'import { buildHydroStationsGeoJSON } from "@/lib/hydro/stations";',
    'import { buildHydroStationsGeoJSON } from "@/lib/hydro/stations";\nimport { buildSyntheticBaseMapStyle } from "@/lib/demo-adapters/demo-flood-data";'
  );
  fm = fm.replace(
    'maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");',
    'maplibregl.setWorkerUrl("/demos/padua-floodsim/maplibre/maplibre-gl-worker.mjs");'
  );
  const fmBeforeStyle = fm;
  fm = fm.replace(
    /const MAP_STYLE: maplibregl\.StyleSpecification = \{[\s\S]*?\r?\n\};/,
    'const MAP_STYLE: maplibregl.StyleSpecification = buildSyntheticBaseMapStyle();'
  );
  if (fm === fmBeforeStyle) {
    throw new Error('Failed to patch MAP_STYLE in FloodMap.tsx (check line endings / signature).');
  }
  // Remove symbol layers that request remote glyph PBFs (demotiles.maplibre.org)
  const fmBeforeLabels = fm;
  fm = fm.replace(
    /if \(!map\.getLayer\("hydro-stations-label"\)\) \{[\s\S]*?\r?\n  \}/,
    '/* hydro-stations-label skipped in offline demo to avoid external glyph PBF requests */'
  );
  if (fm === fmBeforeLabels) {
    throw new Error('Failed to remove hydro-stations-label in FloodMap.tsx (check line endings / signature).');
  }
  const fmBeforeToggle = fm;
  fm = fm.replace(
    '["hydro-stations-circle", "hydro-stations-label"]',
    '["hydro-stations-circle"]'
  );
  if (fm === fmBeforeToggle) {
    throw new Error('Failed to remove hydro-stations-label from visibility controller in FloodMap.tsx.');
  }
  // Improve offline resource notice text for the synthetic demo
  const fmBeforeErr = fm;
  fm = fm.replace(
    'Um recurso do mapa falhou. A base ou os rótulos podem estar incompletos; a consulta SGB é independente.',
    'Modo demonstrativo offline: base cartográfica simplificada sem tiles externos; os polígonos sintéticos e o aviso científico operam localmente.'
  );
  if (fm === fmBeforeErr) {
    throw new Error('Failed to update offline map error message in FloodMap.tsx.');
  }
  // Guard any remaining text-font symbol layers
  fm = fm.replaceAll('https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf', '');
  fm = fm.replaceAll('https://tile.openstreetmap.org/{z}/{x}/{y}.png', '');
  fs.writeFileSync(fmPath, fm, 'utf8');

  // 4. Patch AnaRiverCard.tsx fetch -> synthetic response
  const arcPath = path.join(STAGE, 'components/monitoring/AnaRiverCard.tsx');
  let arc = fs.readFileSync(arcPath, 'utf8');
  arc = arc.replace(
    /const response = await fetch\([\s\S]*?\);\s*if \(response\.status !== 200 && response\.status !== 503\) \{[\s\S]*?\}\s*const result: unknown = await response\.json\(\);/,
    `setArchiveReading(null);
        setRangeError("Consulta de arquivo histórico externo desativada no modo demonstrativo sintético.");
        return;`
  );
  fs.writeFileSync(arcPath, arc, 'utf8');

  // 5. Patch HistoricalSeriesPanel.tsx fetch -> clean offline message
  const hspPath = path.join(STAGE, 'components/history/HistoricalSeriesPanel.tsx');
  let hsp = fs.readFileSync(hspPath, 'utf8');
  hsp = hsp.replace(
    /const response = await fetch\("\/api\/history\/local-series\?"[\s\S]*?return;\s*\}/,
    `return inform("Série local privada indisponível na demonstração pública (dados sintéticos apenas)."); }`
  );
  hsp = hsp.replace(
    /const response = await fetch\(historyQueryPath\(query\)[\s\S]*?const data: unknown = await response\.json\(\);/,
    `return inform("Consulta remota de séries históricas desativada nesta demonstração offline. Use o mapa e a comparação de cenários acima.");`
  );
  fs.writeFileSync(hspPath, hsp, 'utf8');

  // 6. Disable PrivateIneaHistory local 127.0.0.1:3177 call completely
  const pihPath = path.join(STAGE, 'components/history/PrivateIneaHistory.tsx');
  if (fs.existsSync(pihPath)) {
    let pih = fs.readFileSync(pihPath, 'utf8');
    pih = pih.replace('if (window.location.origin !== "http://127.0.0.1:3177") return;', 'return; /* disabled in public demo */');
    fs.writeFileSync(pihPath, pih, 'utf8');
  }

  // 7. Wrap app/layout.tsx with prominent mandatory scientific disclaimer + CERJO_DEMO_RESET listener
  const resetScript = `
    (function(){
      window.addEventListener('message', function(ev){
        if (ev.origin !== window.location.origin) return;
        if (ev.data && ev.data.type === 'CERJO_DEMO_RESET') {
          try { sessionStorage.removeItem('cerjo_floodsim_demo_v1'); } catch (e) {}
          window.location.reload();
        }
      });
    })();
  `;
  fs.writeFileSync(
    path.join(STAGE, 'app/layout.tsx'),
    `import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pádua FloodSim — Demo Sintética (Experimental)",
  description: "Demonstração acadêmica isolada com cenários sintéticos. Não substitui alertas oficiais.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <div
          role="alert"
          style={{
            background: "#0b3a34",
            color: "#e6fffa",
            borderBottom: "2px solid #14b8a6",
            padding: "10px 16px",
            fontSize: "13px",
            lineHeight: 1.45,
            fontWeight: 600,
          }}
        >
          AVISO CIENTÍFICO OBRIGATÓRIO — Modo demonstrativo offline com polígonos e séries <strong>sintéticas</strong> (Rio Pomba, Santo Antônio de Pádua/RJ). Não representa mancha oficial SGB/CPRM, não constitui previsão oficial e não substitui alertas da Defesa Civil ou INEA-RJ.
        </div>
        {children}
        <script dangerouslySetInnerHTML={{ __html: ${JSON.stringify(resetScript)} }} />
      </body>
    </html>
  );
}
`,
    'utf8'
  );

  // 8. Static export next.config.ts
  fs.writeFileSync(
    path.join(STAGE, 'next.config.ts'),
    `import path from "node:path";
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/demos/padua-floodsim",
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
  typescript: { ignoreBuildErrors: true },
  webpack: (config, { webpack }) => {
    const stubPath = path.resolve(process.cwd(), "lib/history/localHistoricalLoaderHostedStub.ts");
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(
        /[/\\\\]lib[/\\\\]history[/\\\\]localHistoricalLoader(\\.ts)?$/,
        stubPath
      )
    );
    return config;
  },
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
    ['tile.openstreetmap.org', /tile\.openstreetmap\.org/i],
    ['demotiles.maplibre.org', /demotiles\.maplibre\.org/i],
    ['127.0.0.1:3177', /127\.0\.0\.1:3177/i],
    ['geoportal fetch', /fetch\([^)]*geoportal\.sgb\.gov\.br/i],
    ['postgres://', /postgres(?:ql)?:\/\//i],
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
  console.log(`[SCAN padua-floodsim] files=${files} bytes=${bytes} (${(bytes / 1024 / 1024).toFixed(2)} MB) mapsRemoved=${maps} hits=${hits.length}`);
  if (hits.length) { console.error(hits.slice(0, 20)); throw new Error('FloodSim isolation scan failed!'); }
}

console.log('=== BUILDING AUTHENTIC PADUA FLOODSIM DEMO ===');
rmrf(STAGE);
copyFiltered(SRC_ROOT, STAGE);
patchFloodSim();
makeJunction(path.join(STAGE, 'node_modules'), path.join(SRC_ROOT, 'node_modules'));
run('npx', ['next', 'build', '--webpack'], STAGE, { CI: '1' });
rmrf(OUT_DIR);
copyFiltered(path.join(STAGE, 'out'), OUT_DIR);
mirrorNextPageTxt(OUT_DIR);
stripMapsAndScan(OUT_DIR);
console.log('=== PADUA FLOODSIM DEMO DONE ===');
