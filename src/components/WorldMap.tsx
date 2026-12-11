"use client";
import { useState } from "react";

export type MapPoint = { id: string; label: string; lat: number; lon: number; count: number; detail?: string; href?: string };

const W = 1000, H = 500;
const proj = (lon: number, lat: number) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H] as const;
// Schematic continents (very coarse lon/lat outlines) — a backdrop only, not geographic data.
const LAND: [number, number][][] = [
  [[-168, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-55, 47], [-70, 43], [-81, 25], [-97, 18], [-105, 20], [-117, 32], [-125, 48], [-150, 60]],
  [[-80, 10], [-60, 8], [-35, -7], [-40, -22], [-58, -38], [-70, -54], [-75, -40], [-72, -18], [-81, -5]],
  [[-10, 36], [-9, 43], [-2, 48], [-5, 58], [10, 64], [25, 71], [45, 68], [70, 73], [110, 77], [140, 72], [180, 68], [160, 60], [140, 52], [130, 42], [122, 30], [120, 22], [108, 18], [100, 8], [93, 20], [80, 8], [72, 20], [60, 25], [50, 30], [35, 35], [27, 37], [20, 40], [12, 44], [3, 43]],
  [[-17, 21], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [33, -27], [20, -35], [12, -18], [9, 4], [-8, 5], [-17, 14]],
  [[113, -22], [122, -18], [136, -12], [146, -18], [153, -28], [147, -38], [135, -35], [115, -34]],
];

export function WorldMap({ points, onSelect, selected, unit = "выпускников" }: { points: MapPoint[]; onSelect?: (id: string) => void; selected?: string | null; unit?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(1, ...points.map((p) => p.count));
  const cur = points.find((p) => p.id === (hover ?? selected));
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full bg-[#0d1f33]" role="img" aria-label={`Схематичная карта мира: ${points.length} точек. Текстовая версия — в таблице ниже.`}>
        {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={H} stroke="#ffffff" strokeOpacity=".05" />)}
        {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 100 + 50} x2={W} y2={i * 100 + 50} stroke="#ffffff" strokeOpacity=".05" />)}
        {LAND.map((poly, i) => <polygon key={i} points={poly.map(([lo, la]) => proj(lo, la).join(",")).join(" ")} fill="#1c3a5a" stroke="#2c5179" strokeWidth="1" strokeLinejoin="round" />)}
        {points.map((p) => {
          const [x, y] = proj(p.lon, p.lat);
          const r = 5 + Math.sqrt(p.count / max) * 20;
          const on = p.id === selected || p.id === hover;
          return (
            <g key={p.id} className="cursor-pointer" tabIndex={0} role="button" aria-label={`${p.label}: ${p.count} ${unit}`} aria-pressed={p.id === selected}
              onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.id)} onBlur={() => setHover(null)}
              onClick={() => onSelect?.(p.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect?.(p.id))}>
              <circle cx={x} cy={y} r={r} fill="#c5a46d" fillOpacity={on ? 0.95 : 0.55} stroke="#f5f2eb" strokeWidth={on ? 2 : 0.8} className="transition-[fill-opacity] duration-200" />
              {p.count > 1 && r > 11 && <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#10243b" pointerEvents="none">{p.count}</text>}
            </g>
          );
        })}
      </svg>
      {cur && <div className="pointer-events-none absolute left-3 top-3 bg-white px-3 py-2 text-sm shadow-lg" aria-hidden><b>{cur.label}</b> — {cur.count} {unit}{cur.detail && <span className="block t-caption text-muted">{cur.detail}</span>}</div>}
    </div>
  );
}
