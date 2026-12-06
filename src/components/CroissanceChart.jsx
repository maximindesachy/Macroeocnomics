import React from 'react';
import { CROISSANCE_DEFAULTS, croissanceSolve, croissanceGDeS } from '../models/croissance.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const S_MAX = 0.55;

export default function CroissanceChart({ params, solve }) {
  const ghost = croissanceSolve({ ...CROISSANCE_DEFAULTS });

  const gVals = [];
  for (let i = 0; i <= 40; i++) {
    const s = 0.02 + (i / 40) * S_MAX;
    gVals.push(croissanceGDeS(params, s));
  }
  const gMax = Math.max(0.05, ...gVals) * 1.15;
  const gMin = Math.min(-0.03, ...gVals) * 1.15;

  const x = (s) => L + (s / S_MAX) * (W - L - R);
  const y = (g) => T + ((gMax - g) / (gMax - gMin)) * (H - T - B);

  const curve = (fn) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const s = 0.02 + (i / 40) * S_MAX;
      const g = fn(s);
      if (Number.isFinite(g)) pts.push(`${x(s).toFixed(1)},${y(g).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const sTicks = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const gGrid = [];
  for (let g = Math.ceil(gMin * 20) / 20; g <= gMax; g += 0.05) gGrid.push(+g.toFixed(2));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="croiss-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {sTicks.map((s) => (
        <g key={`x${s}`}>
          <line x1={x(s)} y1={T} x2={x(s)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(s)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{Math.round(s * 100)} %</text>
        </g>
      ))}
      {gGrid.filter((g) => Math.abs(g * 20 - Math.round(g * 20)) < 0.001 && (Math.round(g * 100) % 5 === 0)).map((g) => (
        <g key={`y${g}`}>
          <line x1={L} y1={y(g)} x2={W - R} y2={y(g)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(g) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{(g * 100).toFixed(0)}</text>
        </g>
      ))}

      <line x1={L} y1={y(0)} x2={W - R} y2={y(0)} stroke="#64748b" strokeWidth="1.5" />

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Taux d'épargne s</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Croissance g (%/an)</text>

      <g clipPath="url(#croiss-clip)">
        <polyline points={curve((s) => croissanceGDeS({ ...CROISSANCE_DEFAULTS }, s))} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={curve((s) => params.s * params.A - params.delta)} fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={x(0.38)} y={y(params.s * params.A - params.delta) + 14} fill="#fbbf24" fontSize="11" fontWeight="600">sans externalité (φ = 0)</text>

        <polyline points={curve((s) => croissanceGDeS(params, s))} fill="none" stroke="#34d399" strokeWidth="2.5" />
        <text x={x(0.24)} y={y(Math.max(croissanceGDeS(params, 0.24), params.s * params.A - params.delta)) - 10} fill="#34d399" fontSize="12.5" fontWeight="700">
          {`AK + externalités (φ = ${params.phi.toFixed(2)})`}
        </text>

        <circle cx={x(params.s)} cy={y(solve.g)} r="6" fill="#f8fafc" />
        <text x={x(params.s) + 9} y={y(solve.g) - 8} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`g = ${(solve.g * 100).toFixed(1)} %/an`}
        </text>
      </g>
    </svg>
  );
}
