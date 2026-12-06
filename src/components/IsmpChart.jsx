import React from 'react';
import { ISMP_DEFAULTS, ismpSolve } from '../models/ismp.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const GAP_MIN = -8, GAP_MAX = 8, R_MIN = -6, R_MAX = 12;

export default function IsmpChart({ params, solve }) {
  const ghost = ismpSolve({ ...ISMP_DEFAULTS });

  const x = (gap) => L + ((gap - GAP_MIN) / (GAP_MAX - GAP_MIN)) * (W - L - R);
  const y = (r) => T + ((R_MAX - r) / (R_MAX - R_MIN)) * (H - T - B);

  const line = (fn) => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const gap = GAP_MIN + (i / 60) * (GAP_MAX - GAP_MIN);
      const v = fn(gap);
      if (Number.isFinite(v) && v > R_MIN && v < R_MAX) pts.push(`${x(gap).toFixed(1)},${y(v).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const ruleEff = (gap) => (params.zlb ? Math.max(solve.ruleR(gap), -params.pi) : solve.ruleR(gap));
  const gapTicks = [-8, -4, 0, 4, 8];
  const rTicks = [-4, 0, 2, 4, 6, 8, 10];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="ismp-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {params.zlb && (
        <rect x={L} y={y(-params.pi)} width={W - L - R} height={H - B - y(-params.pi)} fill="#f87171" opacity="0.08" />
      )}

      {gapTicks.map((g) => (
        <g key={`x${g}`}>
          <line x1={x(g)} y1={T} x2={x(g)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(g)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{g > 0 ? `+${g}` : g}</text>
        </g>
      ))}
      {rTicks.map((r) => (
        <g key={`y${r}`}>
          <line x1={L} y1={y(r)} x2={W - R} y2={y(r)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(r) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{r}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Écart de production (Y − Y_n)</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Taux d'intérêt réel r (%)</text>

      <g clipPath="url(#ismp-clip)">
        <polyline points={line((g) => ghost.ruleR(g, ghost.pi))} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />
        <polyline points={line(ghost.isR)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={line(solve.isR)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(-6)} y={y(solve.isR(-6)) + 16} fill="#38bdf8" fontSize="13" fontWeight="700">IS</text>

        <polyline points={line(ruleEff)} fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <text x={x(4.5)} y={y(Math.max(solve.ruleR(4.5), params.zlb ? -params.pi : -99)) - 8} fill="#fbbf24" fontSize="13" fontWeight="700">
          {params.zlb ? 'MP contrainte (ZLB)' : 'MP (règle)'}
        </text>

        {params.zlb && (
          <line x1={L} y1={y(-params.pi)} x2={W - R} y2={y(-params.pi)} stroke="#f87171" strokeWidth="1.5" strokeDasharray="6 4" />
        )}

        <circle cx={x(solve.gap)} cy={y(solve.r)} r="6" fill="#f8fafc" />
        <text x={x(solve.gap) + 9} y={y(solve.r) - 8} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`(${solve.gap.toFixed(1)} pt ; ${solve.r.toFixed(1)} %)`}
        </text>
        <line x1={x(0)} y1={T} x2={x(0)} y2={H - B} stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
        <text x={x(0) + 4} y={H - B - 6} fill="#34d399" fontSize="10.5" fontWeight="600">Y_n</text>
      </g>
    </svg>
  );
}
