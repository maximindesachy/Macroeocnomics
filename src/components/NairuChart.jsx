import React from 'react';
import { NAIRU_DEFAULTS, nairuSolve } from '../lib/nairu.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const U_MAX = 20, W_MIN = 0.5, W_MAX = 1.1;

export default function NairuChart({ params, solve }) {
  const ghost = nairuSolve({ ...NAIRU_DEFAULTS });
  const x = (u) => L + (u / U_MAX) * (W - L - R);
  const y = (w) => T + ((W_MAX - w) / (W_MAX - W_MIN)) * (H - T - B);
  const line = (fn, u0 = 0, u1 = U_MAX) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = u0 + (i / 40) * (u1 - u0);
      const w = fn(u);
      if (w > W_MIN && w < W_MAX) pts.push(`${x(u).toFixed(1)},${y(w).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const uN = Math.min(solve.uN, U_MAX);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="nairu-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 5, 10, 15, 20].map((u) => (
        <g key={`x${u}`}>
          <line x1={x(u)} y1={T} x2={x(u)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(u)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{u} %</text>
        </g>
      ))}
      {[0.6, 0.7, 0.8, 0.9, 1].map((w) => (
        <g key={`y${w}`}>
          <line x1={L} y1={y(w)} x2={W - R} y2={y(w)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(w) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{w.toFixed(1)}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Taux de chômage u</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Salaire réel W/P</text>

      <g clipPath="url(#nairu-clip)">
        <polyline points={line(ghost.ws)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />
        <line x1={L} y1={y(ghost.wPS)} x2={W - R} y2={y(ghost.wPS)} stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={line(solve.ws)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(16)} y={y(solve.ws(16)) - 8} fill="#38bdf8" fontSize="13" fontWeight="700">WS</text>

        <line x1={L} y1={y(solve.wPS)} x2={W - R} y2={y(solve.wPS)} stroke="#fbbf24" strokeWidth="2.5" />
        <text x={x(16.5)} y={y(solve.wPS) - 8} fill="#fbbf24" fontSize="13" fontWeight="700">PS</text>

        <line x1={x(uN)} y1={T} x2={x(uN)} y2={H - B} stroke="#f87171" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx={x(uN)} cy={y(solve.wPS)} r="6" fill="#f8fafc" />
        <text x={x(uN) + 9} y={y(solve.wPS) + 16} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`NAIRU = ${uN.toFixed(1)} %`}
        </text>
        <circle cx={x(ghost.uN)} cy={y(ghost.wPS)} r="5" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="2 2" />
      </g>
    </svg>
  );
}
