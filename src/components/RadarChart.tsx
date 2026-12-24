import { useState } from 'react';
import {
  formatDelta,
  formatScore,
  PREDICATE_INFO,
  SCORE_SCALE_MAX,
} from '@/src/lib/tkaUtils';
import type { SubjectComparison } from '@/src/types/tka';

interface RadarChartProps {
  items: SubjectComparison[];
  showSchoolAverage: boolean;
}

export function RadarChart({ items, showSchoolAverage }: RadarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const size = 340;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = 112;
  const levels = [200, 400, 600, 800];
  const count = items.length;

  function pointAt(index: number, value: number) {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const ratio = Math.max(0, Math.min(value / SCORE_SCALE_MAX, 1));
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  }

  function labelAt(index: number) {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = radius + 28;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    let anchor: 'middle' | 'start' | 'end' = 'middle';
    if (Math.cos(angle) > 0.25) anchor = 'start';
    else if (Math.cos(angle) < -0.25) anchor = 'end';
    return { x, y, anchor };
  }

  function polygonPoints(values: number[]) {
    return values
      .map((v, i) => {
        const pt = pointAt(i, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');
  }

  const studentValues = items.map((item) => item.nilai ?? 0);
  const avgValues = items.map((item) => item.schoolAvg);
  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[360px]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Grafik perbandingan profil nilai TKA siswa terhadap rata-rata sekolah"
        >
          {/* Reference web rings */}
          {levels.map((level) => {
            const pts = polygonPoints(Array(count).fill(level));
            return (
              <g key={level}>
                <polygon
                  points={pts}
                  fill={level === 800 ? '#F3F8F6' : 'none'}
                  stroke={level === 600 ? '#A7C4BC' : '#D4E2DD'}
                  strokeWidth={level === 600 ? 1.2 : 1}
                  strokeDasharray={
                    level === 400 || level === 600 ? '3 3' : undefined
                  }
                />
                <text
                  x={cx + 4}
                  y={cy - (radius * level) / SCORE_SCALE_MAX - 3}
                  className="fill-[#64827D] font-mono text-[9px]"
                >
                  {level}
                </text>
              </g>
            );
          })}

          {/* Axis spokes */}
          {items.map((item, idx) => {
            const outer = pointAt(idx, SCORE_SCALE_MAX);
            const lbl = labelAt(idx);
            const isHovered = hoveredIdx === idx;
            return (
              <g key={item.key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isHovered ? '#0F766E' : '#D4E2DD'}
                  strokeWidth={isHovered ? 1.5 : 1}
                />
                <text
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor={lbl.anchor}
                  dominantBaseline="middle"
                  className={`cursor-pointer text-[11px] font-semibold transition-colors ${
                    isHovered ? 'fill-[#0F766E]' : 'fill-[#284744]'
                  }`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {item.shortLabel}
                </text>
              </g>
            );
          })}

          {/* School / subject average polygon */}
          {showSchoolAverage && (
            <polygon
              points={polygonPoints(avgValues)}
              fill="rgba(217, 119, 6, 0.1)"
              stroke="#D97706"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          )}

          {/* Student score polygon */}
          <polygon
            points={polygonPoints(studentValues)}
            fill="rgba(15, 118, 110, 0.18)"
            stroke="#0F766E"
            strokeWidth={2.4}
          />

          {/* Interactive vertices */}
          {items.map((item, idx) => {
            const pt = pointAt(idx, item.nilai ?? 0);
            const isHovered = hoveredIdx === idx;
            const dotFill =
              item.predikat !== '-'
                ? PREDICATE_INFO[item.predikat].dotColor
                : '#78908C';
            return (
              <g
                key={item.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4.5}
                  fill={dotFill}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-[#4A6562]">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-0.5 w-4 bg-[#0F766E]"
            aria-hidden="true"
          />
          <span>Nilai siswa</span>
        </span>
        {showSchoolAverage && (
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#D97706]"
              aria-hidden="true"
            />
            <span>Rata-rata pembanding</span>
          </span>
        )}
      </div>

      {/* Active hover detail readout */}
      <div className="mt-4 min-h-[60px] w-full rounded-xl border border-[#D4E2DD] bg-[#F3F8F6] px-4 py-3 text-center">
        {activeItem ? (
          <div>
            <p className="text-xs font-medium text-[#4A6562]">
              {activeItem.category} · {activeItem.label}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#083234] tabular-nums">
              {formatScore(activeItem.nilai)} ({activeItem.predikat})
              {showSchoolAverage && activeItem.nilai !== null && (
                <span className="ml-2 font-sans text-xs font-medium text-[#4A6562]">
                  {formatDelta(activeItem.nilai - activeItem.schoolAvg)} vs{' '}
                  {activeItem.schoolAvg.toFixed(2)}
                </span>
              )}
            </p>
          </div>
        ) : (
          <p className="pt-2 text-xs text-[#4A6562]">
            Arahkan kursor ke titik pada grafik untuk melihat rincian nilai per
            mata pelajaran.
          </p>
        )}
      </div>
    </div>
  );
}
