"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import lexiconJson from "@/data/lexicon.json";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import type { EtymologyTag, LexiconData } from "@/types/language";

const lexicon = lexiconJson as LexiconData;

interface MapHub {
  id: string;
  name: string;
  subtitle: string;
  era: string;
  routeType: "monsoon" | "caravan" | "coastal" | "origin";
  etymologies: EtymologyTag[];
  x: number;
  y: number;
  controlX: number;
  controlY: number;
  color: string;
  summary: string;
}

const RANDER = { x: 640, y: 245 };

const HUBS: MapHub[] = [
  {
    id: "kufa-basra",
    name: "Kufa & Basra (Iraq)",
    subtitle: "1225 Navayats & Ottoman Basra Dhows",
    era: "1225–1300s & 1600s–1700s",
    routeType: "monsoon",
    etymologies: ["Iraqi Ar 1225–1300s", "Basra Ar 1600s–1700s"],
    x: 245,
    y: 120,
    controlX: 430,
    controlY: 220,
    color: "#2D6A4F",
    summary:
      "1225 CE Kufan Navayat settlers founded medieval Muslim Rander with urban qeltu Iraqi Arabic (shifting post-1258 toward gelet /g/), followed in the late 1600s–1700s by Ottoman Basra būm dhow networks (e.g., Çelebi merchants).",
  },
  {
    id: "levant",
    name: "Aleppo & Damascus (Levant)",
    subtitle: "Indirect Ottoman Caravan & Hajj Corridor",
    era: "Late 1500s–mid-1700s",
    routeType: "caravan",
    etymologies: ["Levantine Ar 1500s–1750s"],
    x: 130,
    y: 95,
    controlX: 280,
    controlY: 50,
    color: "#A64B2A",
    summary:
      "Not a direct 1800s colony in Rander—Levantine mercantile and urban social vocabulary arrived indirectly via Ottoman Basra–Aleppo/Damascus desert caravans (bypassing Safavid Iran) and the Red Sea pilgrimage corridor.",
  },
  {
    id: "persia",
    name: "Persia & Gujarat Sultanate",
    subtitle: "Courtly Chancery & Literary Backbone",
    era: "1407–1750s",
    routeType: "caravan",
    etymologies: ["Farsi 1400s–1750s"],
    x: 410,
    y: 105,
    controlX: 540,
    controlY: 130,
    color: "#433878",
    summary:
      "Anchored by the Gujarat Sultanate (1407–1573) and Mughal Surat (annexed 1573), Persian supplied the izafat (-i-), high literature, administrative terms, and Urdu-style conjunct verbs alongside the rise of the Sunni Bohra community.",
  },
  {
    id: "yemen",
    name: "Mocha, Aden & Hadhramaut",
    subtitle: "Coffee Boom & al-Aydarus Scholars",
    era: "1500s–1720s (Peak: 1600s)",
    routeType: "monsoon",
    etymologies: ["Yemeni Ar 1500s–1720s"],
    x: 225,
    y: 310,
    controlX: 430,
    controlY: 365,
    color: "#C88A2E",
    summary:
      "Sustained Hadhrami scholar migration (e.g., the al-Aydarus sada in Ahmedabad and Surat) and the 1600s–c. 1725 Mocha–Surat coffee trade embedded voiced /g/ for ق, kinship terms, and maritime coffee/incense lexicon.",
  },
  {
    id: "portugal",
    name: "Daman & Diu (Portuguese Coast)",
    subtitle: "1530 Sack & Coastal Contact",
    era: "1510s–1600s",
    routeType: "coastal",
    etymologies: ["Port 1510s–1600s"],
    x: 605,
    y: 315,
    controlX: 615,
    controlY: 280,
    color: "#9B2C3B",
    summary:
      "Following Duarte Barbosa's c. 1516 account and António da Silveira's 1530 sack of Rander (which shifted major shipping to Surat, fort built 1546), coastal Portuguese contact left a very minor dusting of household nouns.",
  },
];

export function IndianOceanMap() {
  const [activeId, setActiveId] = useState<string>("yemen");
  const activeHub = HUBS.find((h) => h.id === activeId) || HUBS[0];

  const sampleWords = useMemo(() => {
    return lexicon.entries
      .filter((e) => activeHub.etymologies.includes(e.etymology))
      .slice(0, 8);
  }, [activeHub]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
      <div className="border-b border-[var(--border-subtle)] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            Indian Ocean Monsoon & Caravan Routes to Rander
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Click any hub to highlight its sea or caravan arc and inspect live lexicon words from that stratum.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-[#C88A2E]" /> Monsoon Sea Route
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-[#A64B2A]" /> Indirect Caravan / Court
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* Stylized SVG Vector Map */}
        <div className="relative bg-[#0E242C] p-4 lg:col-span-7">
          <svg
            viewBox="0 0 760 400"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive Indian Ocean trade routes map converging on Rander, Gujarat"
          >
            {/* Subtle Ocean Grid */}
            <defs>
              <pattern
                id="ocean-grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#1E424F"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>
            <rect width="760" height="400" fill="url(#ocean-grid)" rx="12" />

            {/* Simplified stylized coastlines (Arabia, Iran, Levant, Gujarat/India) */}
            {/* Levant / Mesopotamia / Persia landmass */}
            <path
              d="M 40 20 L 540 20 L 560 150 L 490 175 L 430 165 L 350 190 L 290 155 L 235 145 L 180 185 L 105 160 L 40 150 Z"
              fill="#193742"
              stroke="#2C5866"
              strokeWidth="1.2"
            />
            {/* Arabian Peninsula */}
            <path
              d="M 105 160 L 235 145 L 315 215 L 345 275 L 250 345 L 180 335 L 125 255 Z"
              fill="#1B3C47"
              stroke="#2C5866"
              strokeWidth="1.2"
            />
            {/* Gujarat & Western India */}
            <path
              d="M 550 150 L 730 120 L 740 380 L 635 380 L 610 305 L 630 255 L 590 235 L 555 205 Z"
              fill="#1E414D"
              stroke="#336878"
              strokeWidth="1.4"
            />

            {/* Sea Labels */}
            <text
              x="420"
              y="295"
              fill="#558494"
              fontSize="12"
              letterSpacing="3"
              fontStyle="italic"
            >
              ARABIAN SEA
            </text>
            <text
              x="120"
              y="305"
              fill="#558494"
              fontSize="9"
              letterSpacing="1.5"
              transform="rotate(-55 120 305)"
            >
              RED SEA
            </text>

            {/* Route Arcs */}
            {HUBS.map((hub) => {
              const isActive = hub.id === activeId;
              const pathD = `M ${hub.x} ${hub.y} Q ${hub.controlX} ${hub.controlY} ${RANDER.x} ${RANDER.y}`;
              return (
                <path
                  key={hub.id}
                  d={pathD}
                  fill="none"
                  stroke={hub.color}
                  strokeWidth={isActive ? 3.5 : 1.6}
                  strokeDasharray={
                    hub.routeType === "caravan"
                      ? "7 5"
                      : hub.routeType === "coastal"
                      ? "3 3"
                      : undefined
                  }
                  opacity={isActive ? 1 : 0.45}
                  className="transition-all duration-300"
                />
              );
            })}

            {/* Hub Nodes */}
            {HUBS.map((hub) => {
              const isActive = hub.id === activeId;
              return (
                <g
                  key={hub.id}
                  onClick={() => setActiveId(hub.id)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={16}
                      fill={hub.color}
                      opacity={0.28}
                    />
                  )}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={isActive ? 8 : 6}
                    fill={hub.color}
                    stroke="#FBF8F3"
                    strokeWidth={isActive ? 2.5 : 1.5}
                  />
                  <text
                    x={hub.x}
                    y={hub.y - 14}
                    textAnchor="middle"
                    fill={isActive ? "#FBF8F3" : "#B6CCD3"}
                    fontSize={isActive ? "11.5" : "10"}
                    fontWeight={isActive ? "700" : "500"}
                  >
                    {hub.name.split(" (")[0]}
                  </text>
                </g>
              );
            })}

            {/* Rander / Surat Destination */}
            <g>
              <circle
                cx={RANDER.x}
                cy={RANDER.y}
                r={15}
                fill="#38A3B8"
                opacity={0.25}
              />
              <circle
                cx={RANDER.x}
                cy={RANDER.y}
                r={8}
                fill="#F5D7A1"
                stroke="#0F4C5C"
                strokeWidth={2.5}
              />
              <text
                x={RANDER.x + 12}
                y={RANDER.y - 6}
                fill="#F5D7A1"
                fontSize="12"
                fontWeight="700"
              >
                Rander / Surat
              </text>
              <text
                x={RANDER.x + 12}
                y={RANDER.y + 8}
                fill="#B6CCD3"
                fontSize="9.5"
              >
                Tapi River Estuary
              </text>
            </g>
          </svg>

          {/* Hub Selector Pills below map for easy mobile tapping */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {HUBS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setActiveId(h.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeId === h.id
                    ? "bg-[#F5D7A1] text-[#0E1A1F]"
                    : "bg-white/10 text-[#D9E5E8] hover:bg-white/20"
                }`}
              >
                {h.name.split(" (")[0]}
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
              <div className="mt-2.5 grid grid-cols-2 gap-2">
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
                      <span className="font-naskh text-base" dir="rtl">
                        {w.script}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-[var(--ink-muted)]">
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
