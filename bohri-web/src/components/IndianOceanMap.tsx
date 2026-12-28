"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
      { name: "Aden", lon: 45.0, lat: 12.8, dx: 0, dy: 16, anchor: "middle" },
      { name: "Mukalla", lon: 49.1, lat: 14.5, dx: 8, dy: -8, anchor: "start" },
    ],
    // Open-water Red Sea -> Bab el-Mandeb -> Gulf of Aden -> Arabian Sea -> Gulf of Khambhat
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
      { name: "Basra", lon: 47.8, lat: 30.5, dx: -8, dy: 14, anchor: "end" },
    ],
    // Euphrates/Shatt al-Arab -> Persian Gulf -> Strait of Hormuz -> Gulf of Oman -> Arabian Sea -> Rander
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
      { name: "Aleppo", lon: 37.2, lat: 36.2, dx: 0, dy: -10, anchor: "middle" },
      { name: "Damascus", lon: 36.3, lat: 33.5, dx: -10, dy: 4, anchor: "end" },
    ],
    // Dashed overland desert caravan from Aleppo/Damascus to Basra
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
      { name: "Hormuz", lon: 56.5, lat: 27.1, dx: 10, dy: -4, anchor: "start" },
    ],
    // Shiraz -> Hormuz -> Gulf of Oman -> Makran sea lane -> Rander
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
      { name: "Ahmedabad", lon: 72.6, lat: 23.0, dx: 10, dy: -6, anchor: "start" },
    ],
    routeWaypoints: [
      [72.6, 23.0],
      [72.9, 22.1],
      [72.8, 21.2],
    ],
    color: "#38A3B8",
    summary:
      "Under the Gujarat Sultanate (1407–1573) and Mughal Surat (1573), Persian served as court language while colloquial Gujarati formed the living grammatical spine of the Sunni Bohra community dominating Rander.",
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
      { name: "Diu", lon: 70.9, lat: 20.7, dx: -10, dy: 12, anchor: "end" },
      { name: "Daman", lon: 72.8, lat: 20.4, dx: 10, dy: 12, anchor: "start" },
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
  },
];

const WIDTH = 780;
const HEIGHT = 430;

const CROP_BOX: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [31, 8],
        [78, 8],
        [78, 38],
        [31, 38],
        [31, 8],
      ],
    ],
  },
};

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
  const activeHub = HUBS.find((h) => h.id === activeId) || HUBS[0];

  const { landPaths, graticulePath, project } = useMemo(() => {
    const projection = geoMercator().fitExtent(
      [
        [14, 14],
        [WIDTH - 14, HEIGHT - 14],
      ],
      CROP_BOX
    );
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

  const seaLabels: { text: string; lon: number; lat: number; rotate?: number }[] = [
    { text: "ARABIAN SEA", lon: 62.5, lat: 15.8 },
    { text: "GULF OF ADEN", lon: 48.2, lat: 12.2 },
    { text: "RED SEA", lon: 39.2, lat: 19.5, rotate: -58 },
    { text: "PERSIAN GULF", lon: 51.3, lat: 26.8, rotate: 28 },
    { text: "GULF OF KHAMBHAT", lon: 72.1, lat: 19.3 },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
      <div className="border-b border-[var(--border-subtle)] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            Indian Ocean Monsoon &amp; Caravan Routes to Rander
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Real Natural Earth 50m coastlines (31°E–78°E, 8°N–38°N). Click any hub to trace its historical corridor and inspect live lexicon words.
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
        {/* Real Geographic SVG Map */}
        <div className="relative bg-[#0B1F27] p-3 sm:p-4 lg:col-span-7">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full select-none rounded-xl bg-[#0A1D25]"
            role="img"
            aria-label="Accurate Mercator map of Northwest Indian Ocean trade routes converging on Rander, Gujarat"
          >
            <defs>
              <clipPath id="map-viewport-clip">
                <rect x="0" y="0" width={WIDTH} height={HEIGHT} rx="12" />
              </clipPath>
              <filter id="coastal-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#1E5F74" floodOpacity="0.45" />
              </filter>
            </defs>

            <g clipPath="url(#map-viewport-clip)">
              {/* Graticule lines */}
              <path
                d={graticulePath}
                fill="none"
                stroke="#163845"
                strokeWidth="0.6"
                strokeDasharray="2 3"
              />

              {/* Real Natural Earth 50m Landmasses */}
              <g filter="url(#coastal-glow)">
                {landPaths.map((land) => (
                  <path
                    key={land.id}
                    d={land.d}
                    fill="#1C343D"
                    stroke="#325D6B"
                    strokeWidth="0.8"
                  />
                ))}
              </g>

              {/* Understated Sea Labels */}
              {seaLabels.map((lbl) => {
                const [x, y] = project(lbl.lon, lbl.lat);
                return (
                  <text
                    key={lbl.text}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    fill="#5C8FA1"
                    fontSize={lbl.text === "ARABIAN SEA" ? "11" : "8.5"}
                    letterSpacing="2"
                    fontStyle="italic"
                    opacity={0.8}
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
                      strokeWidth={isActive ? 3 : 1.35}
                      strokeLinecap="round"
                      strokeDasharray={
                        hub.routeType === "caravan"
                          ? "6 4"
                          : hub.routeType === "coastal"
                          ? "2.5 3"
                          : undefined
                      }
                      opacity={isActive ? 0.98 : 0.38}
                      className="transition-all duration-300"
                    />
                  );
                })}

              {/* City Dots & Collision-Free Labels */}
              {HUBS.map((hub) => {
                const isActive = hub.id === activeId;
                return (
                  <g
                    key={hub.id}
                    onClick={() => setActiveId(hub.id)}
                    className="cursor-pointer"
                  >
                    {hub.cities.map((c) => {
                      const [cx, cy] = project(c.lon, c.lat);
                      return (
                        <g key={c.name}>
                          {isActive && (
                            <circle cx={cx} cy={cy} r={11} fill={hub.color} opacity={0.28} />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isActive ? 5.2 : 3.8}
                            fill={hub.color}
                            stroke="#FBF8F3"
                            strokeWidth={isActive ? 1.8 : 1.1}
                          />
                          <text
                            x={cx + (c.dx ?? 0)}
                            y={cy + (c.dy ?? -8)}
                            textAnchor={c.anchor ?? "middle"}
                            fill={isActive ? "#FBF8F3" : "#B5CCD4"}
                            fontSize={isActive ? "10.5" : "9"}
                            fontWeight={isActive ? "700" : "500"}
                            style={{ paintOrder: "stroke", stroke: "#0A1D25", strokeWidth: 3 }}
                          >
                            {c.name}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Rander / Surat Destination Pin */}
              <g>
                <circle cx={randerPt[0]} cy={randerPt[1]} r={13} fill="#F5D7A1" opacity={0.22} />
                <circle
                  cx={randerPt[0]}
                  cy={randerPt[1]}
                  r={6.2}
                  fill="#F5D7A1"
                  stroke="#0F4C5C"
                  strokeWidth={2}
                />
                <text
                  x={randerPt[0] + (RANDER.dx ?? 10)}
                  y={randerPt[1] + (RANDER.dy ?? 3)}
                  textAnchor="start"
                  fill="#F5D7A1"
                  fontSize="11"
                  fontWeight="700"
                  style={{ paintOrder: "stroke", stroke: "#0A1D25", strokeWidth: 3.5 }}
                >
                  Rander / Surat
                </text>
              </g>
            </g>
          </svg>

          {/* Balanced 2x3 Hub Grid underneath */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {HUBS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setActiveId(h.id)}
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
            <div className="flex flex-wrap items-center gap-2">
              {activeHub.etymologies.map((tag) => (
                <EtymologyBadge key={tag} tag={tag} />
              ))}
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
