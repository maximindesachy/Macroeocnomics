import React from 'react';
import { DETTE_DEFAULTS, detteSolve } from '../models/dette.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;

export default function DetteChart({ params, solve }) {
  const ghost = detteSolve({ ...DETTE_DEFAULTS });

  const bVals = [...solve.path.map((d) => d.b), ...ghost.path.map((d) => d.b), 60];
  const yMax = Math.max(60, ...bVals) * 1.08;
  const yMin = Math.min(0, ...bVals) * 1.1;

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const y = (v) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);

  const pts = (path) => path.map((d) => `${x(d.step).toFixed(1)},${y(d.b).toFixed(1)}`).join(' ');
  const last = solve.path[solve.T];

  const gridVals = [0, 50, 60, 100, 150, 200, 250].filter((v) => v > yMin && v < yMax);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="dette-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 5, 10, 15, 20, 25].map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{t}</text>
        </g>
      ))}
      {gridVals.map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Années</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Dette / PIB b (%)</text>

      <g clipPath="url(#dette-clip)">
        <polyline points={pts(ghost.path)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <line x1={L} y1={y(60)} x2={W - R} y2={y(60)} stroke="#f87171" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.8" />
        <text x={x(24.6)} y={y(60) - 6} fill="#f87171" fontSize="10.5" fontWeight="600">Maastricht (60 %)</text>

        <polyline points={pts(solve.path)} fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <circle cx={x(solve.T)} cy={y(last.b)} r="5" fill="#fbbf24" />
        <text x={x(solve.T) - 8} y={y(last.b) - 10} fill="#fbbf24" fontSize="12.5" fontWeight="700" textAnchor="end">
          {`b₂₅ ≈ ${Math.round(last.b)} %`}
        </text>

        <text x={x(1)} y={T + 14} fill="#94a3b8" fontSize="11">
          {`r − g = ${(params.r - params.g).toFixed(2).replace('.', ',')} pt · s_p* = ${solve.spStar.toFixed(2).replace('.', ',')} %`}
        </text>
      </g>
    </svg>
  );
}
