/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Self-contained synthetic demonstrativo data adapter for Pádua FloodSim.
 * - ZERO external requests, ZERO API server, ZERO official forecast claims.
 * - Generates 11 synthetic polygon stages (300..550 cm) along Rio Pomba
 *   centered on Santo Antônio de Pádua ([-42.18, -21.539]).
 * - Provides synthetic river observations & historical time series for
 *   real FloodDashboard, FloodMap (MapLibre GL), ScenarioAreaChart,
 *   ScenarioComparisonCard, AnaRiverCard and HistoricalSeriesPanel.
 */

import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

export const DEMO_LEVELS_CM = [300, 325, 350, 375, 400, 425, 450, 475, 500, 525, 550] as const;

// Meandering synthetic channel axis representing Rio Pomba through Santo Antônio de Pádua
const RIVER_AXIS: [number, number][] = [
  [-42.235, -21.558],
  [-42.218, -21.550],
  [-42.202, -21.545],
  [-42.190, -21.541],
  [-42.181, -21.538],
  [-42.172, -21.537],
  [-42.162, -21.539],
  [-42.150, -21.542],
  [-42.138, -21.540],
  [-42.126, -21.534],
];

function buildCorridorPolygon(halfWidthDeg: number): Polygon {
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i < RIVER_AXIS.length; i++) {
    const prev = RIVER_AXIS[Math.max(0, i - 1)];
    const next = RIVER_AXIS[Math.min(RIVER_AXIS.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Slight deterministic widening in the central urban valley
    const centerFactor = 1 + 0.55 * Math.exp(-Math.pow((i - 4.5) / 2.2, 2));
    const w = halfWidthDeg * centerFactor;
    left.push([Number((RIVER_AXIS[i][0] + nx * w).toFixed(6)), Number((RIVER_AXIS[i][1] + ny * w).toFixed(6))]);
    right.push([Number((RIVER_AXIS[i][0] - nx * w).toFixed(6)), Number((RIVER_AXIS[i][1] - ny * w).toFixed(6))]);
  }
  return {
    type: "Polygon",
    coordinates: [[...left, ...right.reverse(), left[0]]],
  };
}

export function buildSyntheticFloodGeoJSON(levelCm: number): FeatureCollection<Polygon | MultiPolygon> {
  const step = Math.max(0, (levelCm - 300) / 25);
  const halfWidth = 0.0014 + step * 0.00058;
  const mainPoly = buildCorridorPolygon(halfWidth);

  const features: FeatureCollection<Polygon | MultiPolygon>["features"] = [
    {
      type: "Feature",
      properties: {
        cota_cm: levelCm,
        layer: `COTA_${levelCm}cm`,
        synthetic_demo: true,
        disclaimer: "Polígono sintético demonstrativo — não representa mancha oficial SGB.",
      },
      geometry: mainPoly,
    },
  ];

  // Secondary tributary backwater expansion for higher synthetic stages (>= 400 cm)
  if (levelCm >= 400) {
    const ext = 0.002 + ((levelCm - 400) / 150) * 0.0055;
    features.push({
      type: "Feature",
      properties: { cota_cm: levelCm, zone: "tributary_synthetic", synthetic_demo: true },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-42.186, -21.538],
          [-42.182, -21.538],
          [-42.181, -21.538 + ext],
          [-42.185, -21.538 + ext * 0.9],
          [-42.186, -21.538],
        ]],
      },
    });
  }

  return { type: "FeatureCollection", features };
}

export function buildSyntheticBaseMapStyle(): any {
  // 100% self-contained offline MapLibre GL style (ZERO external tiles or glyph PBFs)
  const gridFeatures: any[] = [];
  for (let lon = -42.26; lon <= -42.10; lon += 0.02) {
    gridFeatures.push({
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[lon, -21.60], [lon, -21.48]] },
      properties: {},
    });
  }
  for (let lat = -21.60; lat <= -21.48; lat += 0.02) {
    gridFeatures.push({
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[-42.26, lat], [-42.10, lat]] },
      properties: {},
    });
  }

  // Stylized urban reference blocks around the synthetic central corridor
  const urbanBlocks: any[] = [
    [[-42.192, -21.535], [-42.183, -21.535], [-42.183, -21.531], [-42.192, -21.531]],
    [[-42.181, -21.534], [-42.170, -21.534], [-42.170, -21.529], [-42.181, -21.529]],
    [[-42.188, -21.547], [-42.176, -21.547], [-42.176, -21.542], [-42.188, -21.542]],
    [[-42.174, -21.546], [-42.164, -21.546], [-42.164, -21.541], [-42.174, -21.541]],
  ].map((ring) => ({
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [[...ring, ring[0]]] },
  }));

  return {
    version: 8,
    sources: {
      "demo-grid": { type: "geojson", data: { type: "FeatureCollection", features: gridFeatures } },
      "demo-urban": { type: "geojson", data: { type: "FeatureCollection", features: urbanBlocks } },
      "demo-river": {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: RIVER_AXIS } }],
        },
      },
    },
    layers: [
      { id: "demo-bg", type: "background", paint: { "background-color": "#eef3f7" } },
      { id: "demo-grid-line", type: "line", source: "demo-grid", paint: { "line-color": "#d5e1ea", "line-width": 1 } },
      { id: "demo-urban-fill", type: "fill", source: "demo-urban", paint: { "fill-color": "#dde5ec", "fill-opacity": 0.9 } },
      { id: "demo-urban-line", type: "line", source: "demo-urban", paint: { "line-color": "#c3d0dc", "line-width": 1 } },
      { id: "demo-river-casing", type: "line", source: "demo-river", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#90bddb", "line-width": 9, "line-opacity": 0.65 } },
      { id: "demo-river-line", type: "line", source: "demo-river", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#2563eb", "line-width": 4, "line-opacity": 0.85 } },
    ],
  };
}

export function buildSyntheticObservationsPayload() {
  const now = new Date();
  const rows: any[] = [];
  for (let i = 23; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * 3600_000);
    const wave = 2.65 + 0.42 * Math.sin(((23 - i) / 23) * Math.PI * 1.15);
    rows.push({
      timestamp: dt.toISOString(),
      observedAt: dt.toISOString(),
      levelM: Number(wave.toFixed(2)),
      levelCm: Math.round(wave * 100),
      rainMm: Number((i < 6 ? 1.4 : i < 12 ? 3.8 : 0.6).toFixed(1)),
      flowM3s: Math.round(180 + wave * 42),
    });
  }
  const latest = rows[rows.length - 1];
  return {
    provider: "ana",
    station: "58790002",
    stationId: "58790002",
    stationName: "Santo Antônio de Pádua (Demo Sintética)",
    classification: "synthetic",
    status: "available",
    source: "fixture_sintetica_demo",
    observedAt: latest.observedAt,
    fetchedAt: now.toISOString(),
    offsetConfirmed: false,
    latest: {
      observedAt: latest.observedAt,
      levelM: latest.levelM,
      levelCm: latest.levelCm,
      rainMm: latest.rainMm,
      flowM3s: latest.flowM3s,
    },
    snapshot: {
      stationId: "58790002",
      collectedAt: now.toISOString(),
      latestMeasuredAt: latest.observedAt,
      rows,
    },
  };
}
