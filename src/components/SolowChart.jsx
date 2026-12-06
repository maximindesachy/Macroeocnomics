import React from 'react';
import { SOLOW_DEFAULTS, solowSolve } from '../models/solow.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;

export default function SolowChart({ params, solve }) {
  const ghost = solowSolve({ ...SOLOW_DEFAULTS });

  const kMax = Math.min(40, Math.max(14, 1.3 * Math.max(solve.kStar, solve.kGold, ghost.kStar)) + 2);
  const yMax = solve.prod(kMax) * 1.08;

  const x = (k) => L + (k / kMax) * (W - L - R);
  const y = (v) => T + ((yMax - v) / yMax) * (H - T - B);

  const curvePts = (fn) => {
    const pts = [];
    for (let i = 1; i <= 80; i++) {
      const k = (i / 80) * kMax;
      pts.push(`${x(k).toFixed(1)},${y(fn(k)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const ticksK = Array.from({ length: 5 }, (_, i) => Math.round((i / 4) * kMax));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="solow-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0.25, 0.5, 0.75, 1].map((f) => {
        const v = f * yMax;
        return (
          <g key={f}>
            <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
            <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v.toFixed(1)}</text>
          </g>
        );
      })}
      {ticksK.map((k) => (
        <g key={k}>
          <line x1={x(k)} y1={T} x2={x(k)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(k)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{k}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Capital par tête k</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Niveaux par tête</text>

      <g clipPath="url(#solow-clip)">
        <polyline points={curvePts(ghost.inv)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={curvePts(solve.prod)} fill="none" stroke="#34d399" strokeWidth="2.5" />
        <text x={x(kMax * 0.55)} y={y(solve.prod(kMax * 0.55)) - 8} fill="#34d399" fontSize="13" fontWeight="700">f(k) = A·k^α</text>

        <polyline points={curvePts(solve.inv)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(kMax * 0.75)} y={y(solve.inv(kMax * 0.75)) - 8} fill="#38bdf8" fontSize="13" fontWeight="700">s·f(k)</text>

        <polyline points={curvePts(solve.breakeven)} fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <text x={x(kMax * 0.85)} y={y(solve.breakeven(kMax * 0.85)) - 8} fill="#fbbf24" fontSize="13" fontWeight="700">(n+δ)·k</text>

        <line x1={x(solve.kGold)} y1={T} x2={x(solve.kGold)} y2={H - B} stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x={x(solve.kGold) + 5} y={T + 30} fill="#a78bfa" fontSize="11.5" fontWeight="600">règle d'or</text>

        <circle cx={x(ghost.kStar)} cy={y(ghost.inv(ghost.kStar))} r="5" fill="#64748b" opacity="0.5" />
        <circle cx={x(solve.kStar)} cy={y(solve.inv(solve.kStar))} r="6" fill="#f8fafc" />
        <text x={x(solve.kStar) + 9} y={y(solve.inv(solve.kStar)) + 14} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`k* = ${solve.kStar.toFixed(1)}`}
        </text>
        <line x1={x(solve.kStar)} y1={y(solve.inv(solve.kStar))} x2={x(solve.kStar)} y2={y(solve.prod(solve.kStar))} stroke="#f8fafc" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
        <text x={x(solve.kStar) + 9} y={y(solve.prod(solve.kStar)) - 6} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`y* = ${solve.yStar.toFixed(2)}`}
        </text>
      </g>
    </svg>
  );
}
