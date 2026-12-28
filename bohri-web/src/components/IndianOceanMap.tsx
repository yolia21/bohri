"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { geoGraticule, geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import indianOceanGeo from "@/data/indianOceanGeo.json";
import lexiconJson from "@/data/lexicon.json";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import type { EtymologyTag, LexiconData } from "@/types/language";

const lexicon = lexiconJson as LexiconData;
const worldGeo = indianOceanGeo as unknown as FeatureCollection<Geometry>;

interface CityPoint {
  name: string;
  lon: number;
  lat: number;
  dx?: number;
  dy?: number;
  anchor?: "start" | "middle" | "end";
  /** Secondary sub-labels stay hidden at 1x when inactive to avoid collisions, revealing on zoom/select/hover */
  secondary?: boolean;
}

interface MapHub {
  id: string;
  shortName: string;
  name: string;
  subtitle: string;
  era: string;
  routeType: "monsoon" | "caravan" | "coastal";
  etymologies: EtymologyTag[];
  cities: CityPoint[];
  /** Geographic [lon, lat] waypoints routed over open water or real overland corridors */
  routeWaypoints: [number, number][];
  color: string;
  summary: string;
  /** Optional preferred zoom scale when focusing this hub */
  focusScale?: number;
  /** Include Rander in focus framing for nearby Gujarat/coastal hubs */
  includeRanderInFocus?: boolean;
}

interface ViewTransform {
  scale: number;
  tx: number;
  ty: number;
}

const RANDER: CityPoint = {
  name: "Rander / Surat",
  lon: 72.8,
  lat: 21.2,
  dx: 10,
  dy: 3,
  anchor: "start",
};

const HUBS: MapHub[] = [
  {
    id: "yemen",
    shortName: "Yemen & Hadhramaut",
    name: "Mocha, Aden & Hadhramaut",
    subtitle: "Coffee Boom & al-Aydarus Scholars",
    era: "1500s–1720s (Peak: 1600s)",
    routeType: "monsoon",
    etymologies: ["Yemeni Ar 1500s–1720s"],
    cities: [
      { name: "Mocha", lon: 43.3, lat: 13.3, dx: -10, dy: -6, anchor: "end" },
      { name: "Aden", lon: 45.0, lat: 12.8, dx: 0, dy: 15, anchor: "middle", secondary: true },
      { name: "Mukalla", lon: 49.1, lat: 14.5, dx: 8, dy: -7, anchor: "start", secondary: true },
    ],
    routeWaypoints: [
      [43.3, 13.3],
      [43.4, 12.5],
      [45.0, 12.6],
      [49.1, 14.2],
      [56.0, 16.0],
      [63.5, 18.0],
      [69.5, 19.6],
      [72.3, 20.6],
      [72.8, 21.2],
    ],
    color: "#C88A2E",
    summary:
      "Sustained Hadhrami scholar migration (e.g., the al-Aydarus sada in Ahmedabad and Surat) and the 1600s–c. 1725 Mocha–Surat coffee trade embedded voiced /g/ for ق, kinship terms, and Red Sea maritime vocabulary.",
    focusScale: 3.8,
  },
  {
    id: "kufa-basra",
    shortName: "Kufa & Basra",
    name: "Kufa & Basra (Iraq)",
    subtitle: "1225 Navayats & Ottoman Basra Dhows",
    era: "1225–1300s & 1600s–1700s",
    routeType: "monsoon",
    etymologies: ["Iraqi Ar 1225–1300s", "Basra Ar 1600s–1700s"],
    cities: [
      { name: "Kufa", lon: 44.4, lat: 32.0, dx: -8, dy: -8, anchor: "end" },
      { name: "Basra", lon: 47.8, lat: 30.5, dx: -8, dy: 14, anchor: "end", secondary: true },
    ],
    routeWaypoints: [
      [44.4, 32.0],
      [47.8, 30.5],
      [49.5, 28.8],
      [51.8, 26.7],
      [56.3, 26.4],
      [60.2, 24.1],
      [65.5, 22.0],
      [70.2, 20.2],
      [72.4, 20.8],
      [72.8, 21.2],
    ],
    color: "#2D6A4F",
    summary:
      "1225 CE Kufan Navayat settlers founded medieval Muslim Rander with urban qeltu Iraqi Arabic (shifting post-1258 toward gelet /g/), followed in the late 1600s–1700s by Ottoman Basra būm dhow networks (e.g., Çelebi merchants).",
    focusScale: 3.6,
  },
  {
    id: "levant",
    shortName: "Aleppo & Damascus",
    name: "Aleppo & Damascus (Levant)",
    subtitle: "Indirect Ottoman Caravan & Hajj Corridor",
    era: "Late 1500s–mid-1700s",
    routeType: "caravan",
    etymologies: ["Levantine Ar 1500s–1750s"],
    cities: [
      { name: "Aleppo", lon: 37.2, lat: 36.2, dx: 8, dy: -8, anchor: "start" },
      { name: "Damascus", lon: 36.3, lat: 33.5, dx: -9, dy: 4, anchor: "end", secondary: true },
    ],
    routeWaypoints: [
      [37.2, 36.2],
      [36.3, 33.5],
      [40.5, 32.8],
      [44.4, 32.0],
      [47.8, 30.5],
    ],
    color: "#A64B2A",
    summary:
      "Not a direct 1800s colony in Rander—Levantine urban and commercial vocabulary entered indirectly via Ottoman Aleppo/Damascus–Basra desert caravans (bypassing Safavid Iran) and the Red Sea pilgrimage corridor.",
    focusScale: 3.6,
  },
  {
    id: "persia",
    shortName: "Persia (Shiraz / Hormuz)",
    name: "Persia (Shiraz & Hormuz)",
    subtitle: "Literary, Poetic & Maritime Persian",
    era: "1407–1750s",
    routeType: "caravan",
    etymologies: ["Farsi 1400s–1750s"],
    cities: [
      { name: "Shiraz", lon: 52.5, lat: 29.6, dx: 8, dy: -8, anchor: "start" },
      { name: "Hormuz", lon: 56.5, lat: 27.1, dx: 10, dy: -4, anchor: "start", secondary: true },
    ],
    routeWaypoints: [
      [52.5, 29.6],
      [56.5, 27.1],
      [59.5, 24.8],
      [64.5, 23.0],
      [69.5, 21.0],
      [72.8, 21.2],
    ],
    color: "#6355A8",
    summary:
      "Persian courtly, literary, and maritime culture flowed between Shiraz, Hormuz, and the Gujarat ports—supplying the izafat (-i-), high poetry, administrative terms, and Urdu-style conjunct verbs.",
    focusScale: 3.4,
  },
  {
    id: "gujarat",
    shortName: "Gujarat Sultanate",
    name: "Gujarat Sultanate (Ahmedabad)",
    subtitle: "Sunni Bohra Spine & Sultanate Chancery",
    era: "1407–1573 & Mughal Surat",
    routeType: "caravan",
    etymologies: ["Guj", "Farsi 1400s–1750s"],
    cities: [
      { name: "Ahmedabad", lon: 72.6, lat: 23.0, dx: -10, dy: -7, anchor: "end" },
    ],
    routeWaypoints: [
      [72.6, 23.0],
      [72.9, 22.1],
      [72.8, 21.2],
    ],
    color: "#38A3B8",
    summary:
      "Under the Gujarat Sultanate (1407–1573) and Mughal Surat (1573), Persian served as court language while colloquial Gujarati formed the living grammatical spine of the Sunni Bohra community dominating Rander.",
    focusScale: 5.5,
    includeRanderInFocus: true,
  },
  {
    id: "portugal",
    shortName: "Daman & Diu",
    name: "Diu & Daman (Portuguese Coast)",
    subtitle: "1530 Sack & Coastal Contact",
    era: "1510s–1600s",
    routeType: "coastal",
    etymologies: ["Port 1510s–1600s"],
    cities: [
      { name: "Diu", lon: 70.9, lat: 20.7, dx: -10, dy: 12, anchor: "end", secondary: true },
      { name: "Daman", lon: 72.8, lat: 20.4, dx: 10, dy: 12, anchor: "start", secondary: true },
    ],
    routeWaypoints: [
      [70.9, 20.7],
      [71.9, 20.3],
      [72.8, 20.4],
      [72.8, 21.2],
    ],
    color: "#C44558",
    summary:
      "After Duarte Barbosa's c. 1516 account and António da Silveira's 1530 sack of Rander (shifting deep-water shipping to Surat, fort built 1546), coastal Portuguese Daman and Diu left a very minor dusting of household nouns.",
    focusScale: 6.2,
    includeRanderInFocus: true,
  },
];

const WIDTH = 780;
const HEIGHT = 430;
const MIN_SCALE = 1;
const MAX_SCALE = 10;

/**
 * MultiPoint bounding feature spanning only the trade hubs with tight breathing room
 * (34°E–75°E, 10°N–38°N). Using MultiPoint avoids d3-geo's spherical polygon winding-order
 * inversion (RFC 7946 counter-clockwise polygons invert to the complement of the globe in d3-geo).
 */
const FIT_BOUNDS: GeoJSON.Feature<GeoJSON.MultiPoint> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "MultiPoint",
    coordinates: [
      [34, 10],
      [75, 10],
      [75, 38],
      [34, 38],
    ],
  },
};

function clampTransform(scale: number, tx: number, ty: number): ViewTransform {
  const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
  if (s <= 1.001) {
    return { scale: 1, tx: 0, ty: 0 };
  }
  const minTx = WIDTH * (1 - s);
  const minTy = HEIGHT * (1 - s);
  return {
    scale: s,
    tx: Math.min(0, Math.max(minTx, tx)),
    ty: Math.min(0, Math.max(minTy, ty)),
  };
}

function smoothSvgPath(points: [number, number][]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i][0] + points[i + 1][0]) / 2;
    const yc = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q ${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

export function IndianOceanMap() {
  const [activeId, setActiveId] = useState<string>("yemen");
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [view, setView] = useState<ViewTransform>({ scale: 1, tx: 0, ty: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    tx: number;
    ty: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    scale: number;
    tx: number;
    ty: number;
    midX: number;
    midY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const activeHub = HUBS.find((h) => h.id === activeId) || HUBS[0];

  const { landPaths, graticulePath, project } = useMemo(() => {
    const projection = geoMercator()
      .fitExtent(
        [
          [18, 18],
          [WIDTH - 18, HEIGHT - 18],
        ],
        FIT_BOUNDS
      )
      .clipExtent([
        [-40, -40],
        [WIDTH + 40, HEIGHT + 40],
      ]);

    const pathGen = geoPath(projection);
    const grat = geoGraticule().step([10, 10])();

    const lands = worldGeo.features
      .map((f, i) => ({
        id: `${f.properties?.name || "c"}-${i}`,
        d: pathGen(f) || "",
      }))
      .filter((item) => item.d.length > 0);

    const proj = (lon: number, lat: number): [number, number] => {
      const pt = projection([lon, lat]);
      return pt ? [pt[0], pt[1]] : [0, 0];
    };

    return {
      landPaths: lands,
      graticulePath: pathGen(grat) || "",
      project: proj,
    };
  }, []);

  const sampleWords = useMemo(() => {
    return lexicon.entries
      .filter((e) => activeHub.etymologies.includes(e.etymology))
      .slice(0, 8);
  }, [activeHub]);

  const randerPt = project(RANDER.lon, RANDER.lat);

  const clientToSvg = useCallback((clientX: number, clientY: number): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [WIDTH / 2, HEIGHT / 2];
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return [WIDTH / 2, HEIGHT / 2];
    return [
      ((clientX - rect.left) / rect.width) * WIDTH,
      ((clientY - rect.top) / rect.height) * HEIGHT,
    ];
  }, []);

  const zoomAt = useCallback((nextScale: number, pivotX: number, pivotY: number) => {
    setView((prev) => {
      const clampedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
      const worldX = (pivotX - prev.tx) / prev.scale;
      const worldY = (pivotY - prev.ty) / prev.scale;
      const nextTx = pivotX - worldX * clampedScale;
      const nextTy = pivotY - worldY * clampedScale;
      return clampTransform(clampedScale, nextTx, nextTy);
    });
  }, []);

  const handleZoomIn = useCallback(() => {
    zoomAt(view.scale * 1.55, WIDTH / 2, HEIGHT / 2);
  }, [view.scale, zoomAt]);

  const handleZoomOut = useCallback(() => {
    zoomAt(view.scale / 1.55, WIDTH / 2, HEIGHT / 2);
  }, [view.scale, zoomAt]);

  const handleReset = useCallback(() => {
    setView({ scale: 1, tx: 0, ty: 0 });
  }, []);

  const zoomToHub = useCallback(
    (hub: MapHub) => {
      setActiveId(hub.id);
      const pts = hub.cities.map((c) => project(c.lon, c.lat));
      if (hub.includeRanderInFocus) {
        pts.push(project(RANDER.lon, RANDER.lat));
      }
      if (!pts.length) return;
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const spanX = Math.max(30, Math.max(...xs) - Math.min(...xs));
      const spanY = Math.max(30, Math.max(...ys) - Math.min(...ys));
      const fitScale = Math.min((WIDTH * 0.45) / spanX, (HEIGHT * 0.45) / spanY);
      const targetScale = Math.min(
        MAX_SCALE,
        Math.max(2.6, hub.focusScale ?? fitScale)
      );
      const tx = WIDTH / 2 - cx * targetScale;
      const ty = HEIGHT / 2 - cy * targetScale;
      setView(clampTransform(targetScale, tx, ty));
    },
    [project]
  );

  // Ctrl/Cmd + wheel zoom (leaves normal page scroll completely smooth)
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const [px, py] = clientToSvg(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.25 : 1 / 1.25;
      setView((prev) => {
        const clampedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
        const worldX = (px - prev.tx) / prev.scale;
        const worldY = (py - prev.ty) / prev.scale;
        return clampTransform(
          clampedScale,
          px - worldX * clampedScale,
          py - worldY * clampedScale
        );
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [clientToSvg]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const [midX, midY] = clientToSvg(
        (pts[0].x + pts[1].x) / 2,
        (pts[0].y + pts[1].y) / 2
      );
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        scale: view.scale,
        tx: view.tx,
        ty: view.ty,
        midX,
        midY,
      };
      dragStartRef.current = null;
      setIsDragging(true);
    } else if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        tx: view.tx,
        ty: view.ty,
        moved: false,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const start = pinchStartRef.current;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, start.scale * (dist / start.dist))
      );
      const worldX = (start.midX - start.tx) / start.scale;
      const worldY = (start.midY - start.ty) / start.scale;
      setView(
        clampTransform(
          nextScale,
          start.midX - worldX * nextScale,
          start.midY - worldY * nextScale
        )
      );
      return;
    }

    const drag = dragStartRef.current;
    if (!drag || !svgRef.current) return;
    const dxPx = e.clientX - drag.clientX;
    const dyPx = e.clientY - drag.clientY;
    if (!drag.moved && Math.hypot(dxPx, dyPx) < 4) return;

    drag.moved = true;
    suppressClickRef.current = true;
    setIsDragging(true);

    const rect = svgRef.current.getBoundingClientRect();
    const dxSvg = (dxPx / Math.max(1, rect.width)) * WIDTH;
    const dySvg = (dyPx / Math.max(1, rect.height)) * HEIGHT;
    setView((prev) => clampTransform(prev.scale, drag.tx + dxSvg, drag.ty + dySvg));
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setIsDragging(false);
      if (suppressClickRef.current) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const [px, py] = clientToSvg(e.clientX, e.clientY);
    const target = view.scale >= MAX_SCALE - 0.5 ? 1 : Math.min(MAX_SCALE, view.scale * 2);
    if (target === 1) {
      handleReset();
    } else {
      zoomAt(target, px, py);
    }
  };

  // Inverse zoom factor so pins, strokes, and labels stay crisp and separate at high zoom
  const inv = 1 / Math.pow(view.scale, 0.78);
  const isZoomedIn = view.scale > 1.02;
  const showAllSubLabels = view.scale >= 1.85;

  const seaLabels: { text: string; lon: number; lat: number; rotate?: number; minScale?: number }[] = [
    { text: "ARABIAN SEA", lon: 62.5, lat: 15.8 },
    { text: "GULF OF ADEN", lon: 48.2, lat: 12.2 },
    { text: "RED SEA", lon: 39.2, lat: 19.5, rotate: -58 },
    { text: "PERSIAN GULF", lon: 51.3, lat: 26.8, rotate: 28 },
    { text: "GULF OF KHAMBHAT", lon: 71.8, lat: 19.5, minScale: 2.2 },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
      <div className="border-b border-[var(--border-subtle)] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            Indian Ocean Monsoon &amp; Caravan Routes to Rander
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Real Natural Earth 50m coastlines (34°E–75°E, 10°N–38°N). Click any hub to trace its corridor, or zoom in to inspect coastal ports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-[#C88A2E]" /> Monsoon Sea Lane
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-[#A64B2A]" /> Overland Caravan / Court
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 border-t-2 border-dotted border-[#C44558]" /> Coastal Contact
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* Real Geographic Interactive SVG Map */}
        <div className="relative bg-[#0B1F27] p-3 sm:p-4 lg:col-span-7">
          <div className="relative overflow-hidden rounded-xl bg-[#0A1D25]">
            {/* Floating Zoom Controls (top-right, high contrast in both themes) */}
            <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1 rounded-lg border border-white/20 bg-[#0B1F27]/90 p-1 text-[#FBF8F3] shadow-md backdrop-blur-sm">
              {isZoomedIn && (
                <span className="px-1.5 font-mono text-[11px] font-semibold text-[#F5D7A1]">
                  {view.scale.toFixed(1)}×
                </span>
              )}
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={view.scale >= MAX_SCALE - 0.01}
                aria-label="Zoom in"
                title="Zoom in"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-sm font-bold text-[#FBF8F3] transition-colors hover:bg-[#F5D7A1] hover:text-[#0E1A1F] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={!isZoomedIn}
                aria-label="Zoom out"
                title="Zoom out"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-sm font-bold text-[#FBF8F3] transition-colors hover:bg-[#F5D7A1] hover:text-[#0E1A1F] disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>
              {isZoomedIn && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset map view"
                  title="Reset to full Arabian Sea view"
                  className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#FBF8F3] transition-colors hover:bg-[#F5D7A1] hover:text-[#0E1A1F]"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Subtle Interaction Hint (bottom-left) */}
            <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 rounded-md bg-[#0B1F27]/80 px-2 py-0.5 text-[10px] text-[#B5CCD4] backdrop-blur-sm">
              Drag to pan · +/−, double-click, or Ctrl+scroll to zoom
            </div>

            <svg
              ref={svgRef}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUpOrCancel}
              onPointerCancel={handlePointerUpOrCancel}
              onDoubleClick={handleDoubleClick}
              className={`block h-auto w-full select-none touch-none ${
                isDragging ? "cursor-grabbing" : isZoomedIn ? "cursor-grab" : "cursor-zoom-in"
              }`}
              role="img"
              aria-label="Interactive Mercator map of Northwest Indian Ocean trade routes converging on Rander, Gujarat"
            >
              <defs>
                <clipPath id="map-viewport-clip">
                  <rect x="0" y="0" width={WIDTH} height={HEIGHT} rx="12" />
                </clipPath>
                <filter id="coastal-glow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#1E5F74" floodOpacity="0.45" />
                </filter>
              </defs>

              <g clipPath="url(#map-viewport-clip)">
                <g
                  style={{
                    transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
                    transformOrigin: "0 0",
                    transition: isDragging ? "none" : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {/* Graticule lines */}
                  <path
                    d={graticulePath}
                    fill="none"
                    stroke="#163845"
                    strokeWidth={0.6 * inv}
                    strokeDasharray={`${2 * inv} ${3 * inv}`}
                  />

                  {/* Real Natural Earth 50m Landmasses */}
                  <g filter="url(#coastal-glow)">
                    {landPaths.map((land) => (
                      <path
                        key={land.id}
                        d={land.d}
                        fill="#1C343D"
                        stroke="#325D6B"
                        strokeWidth={0.85 * inv}
                      />
                    ))}
                  </g>

                  {/* Understated Sea Labels */}
                  {seaLabels.map((lbl) => {
                    if (lbl.minScale && view.scale < lbl.minScale) return null;
                    const [x, y] = project(lbl.lon, lbl.lat);
                    const baseSize = lbl.text === "ARABIAN SEA" ? 11 : 8.5;
                    return (
                      <text
                        key={lbl.text}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        fill="#5C8FA1"
                        fontSize={baseSize * inv}
                        letterSpacing={2 * inv}
                        fontStyle="italic"
                        opacity={0.78}
                        transform={lbl.rotate ? `rotate(${lbl.rotate} ${x} ${y})` : undefined}
                      >
                        {lbl.text}
                      </text>
                    );
                  })}

                  {/* Route Arcs (inactive first, active on top) */}
                  {[...HUBS]
                    .sort((a, b) => (a.id === activeId ? 1 : b.id === activeId ? -1 : 0))
                    .map((hub) => {
                      const isActive = hub.id === activeId;
                      const pts = hub.routeWaypoints.map(([lo, la]) => project(lo, la));
                      const d = smoothSvgPath(pts);
                      return (
                        <path
                          key={hub.id}
                          d={d}
                          fill="none"
                          stroke={hub.color}
                          strokeWidth={(isActive ? 2.8 : 1.35) * inv}
                          strokeLinecap="round"
                          strokeDasharray={
                            hub.routeType === "caravan"
                              ? `${6 * inv} ${4 * inv}`
                              : hub.routeType === "coastal"
                              ? `${2.5 * inv} ${3 * inv}`
                              : undefined
                          }
                          opacity={isActive ? 0.98 : 0.38}
                        />
                      );
                    })}

                  {/* City Dots & Zoom-Adaptive Labels */}
                  {HUBS.map((hub) => {
                    const isActive = hub.id === activeId;
                    const isHovered = hub.id === hoveredHubId;
                    return (
                      <g
                        key={hub.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          setActiveId(hub.id);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          zoomToHub(hub);
                        }}
                        onMouseEnter={() => setHoveredHubId(hub.id)}
                        onMouseLeave={() => setHoveredHubId((cur) => (cur === hub.id ? null : cur))}
                        className="cursor-pointer"
                      >
                        {hub.cities.map((c) => {
                          const [cx, cy] = project(c.lon, c.lat);
                          const showLabel = !c.secondary || isActive || isHovered || showAllSubLabels;
                          return (
                            <g key={c.name}>
                              {isActive && (
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r={10.5 * inv}
                                  fill={hub.color}
                                  opacity={0.28}
                                />
                              )}
                              <circle
                                cx={cx}
                                cy={cy}
                                r={(isActive ? 4.8 : 3.4) * inv}
                                fill={hub.color}
                                stroke="#FBF8F3"
                                strokeWidth={(isActive ? 1.6 : 1.0) * inv}
                              />
                              {showLabel && (
                                <text
                                  x={cx + (c.dx ?? 0) * inv}
                                  y={cy + (c.dy ?? -8) * inv}
                                  textAnchor={c.anchor ?? "middle"}
                                  fill={isActive ? "#FBF8F3" : "#B5CCD4"}
                                  fontSize={(isActive ? 10.5 : 8.8) * inv}
                                  fontWeight={isActive ? "700" : "500"}
                                  style={{
                                    paintOrder: "stroke",
                                    stroke: "#0A1D25",
                                    strokeWidth: 3 * inv,
                                  }}
                                >
                                  {c.name}
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Rander / Surat Destination Pin */}
                  <g
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      const gujHub = HUBS.find((h) => h.id === "portugal");
                      if (gujHub) zoomToHub(gujHub);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={randerPt[0]}
                      cy={randerPt[1]}
                      r={12 * inv}
                      fill="#F5D7A1"
                      opacity={0.22}
                    />
                    <circle
                      cx={randerPt[0]}
                      cy={randerPt[1]}
                      r={5.8 * inv}
                      fill="#F5D7A1"
                      stroke="#0F4C5C"
                      strokeWidth={1.8 * inv}
                    />
                    <text
                      x={randerPt[0] + (RANDER.dx ?? 10) * inv}
                      y={randerPt[1] + (RANDER.dy ?? 3) * inv}
                      textAnchor="start"
                      fill="#F5D7A1"
                      fontSize={11 * inv}
                      fontWeight="700"
                      style={{
                        paintOrder: "stroke",
                        stroke: "#0A1D25",
                        strokeWidth: 3.4 * inv,
                      }}
                    >
                      Rander / Surat
                    </text>
                  </g>
                </g>
              </g>
            </svg>
          </div>

          {/* Balanced 2x3 Hub Grid underneath (click selects, double-click zooms) */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {HUBS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setActiveId(h.id)}
                onDoubleClick={() => zoomToHub(h)}
                title="Click to select hub · Double-click to zoom in"
                className={`rounded-lg px-2.5 py-1.5 text-center text-xs font-medium transition-colors ${
                  activeId === h.id
                    ? "bg-[#F5D7A1] text-[#0E1A1F] font-semibold shadow-sm"
                    : "bg-white/10 text-[#D9E5E8] hover:bg-white/20"
                }`}
              >
                {h.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Hub Detail Panel */}
        <div className="flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {activeHub.etymologies.map((tag) => (
                  <EtymologyBadge key={tag} tag={tag} />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => zoomToHub(activeHub)}
                  className="rounded-lg border border-[var(--accent-teal)]/40 bg-[var(--accent-teal)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-teal)] transition-colors hover:bg-[var(--accent-teal)] hover:text-white"
                >
                  Zoom to Hub
                </button>
                {isZoomedIn && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    Full View
                  </button>
                )}
              </div>
            </div>

            <h3 className="font-display mt-3 text-xl font-semibold text-[var(--ink-primary)]">
              {activeHub.name}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
              {activeHub.era} · {activeHub.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              {activeHub.summary}
            </p>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Live Lexicon Examples from This Stratum
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {sampleWords.map((w) => (
                  <Link
                    key={w.romanization}
                    href={`/dictionary?q=${encodeURIComponent(w.romanization)}`}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 transition-colors hover:border-[var(--accent-teal)]"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {w.romanization}
                      </span>
                      <span className="font-naskh text-base shrink-0" dir="rtl">
                        {w.script}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                      {w.meaning}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
