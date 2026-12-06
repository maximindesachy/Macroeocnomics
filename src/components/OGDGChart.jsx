import React from 'react';
import { OGDG_DEFAULTS, ogdgSolve } from '../models/ogdg.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const Y_MIN = 1400, Y_MAX = 2600, P_MIN = 0.8, P_MAX = 1.8;

const x = (Y) => L + ((Y - Y_MIN) / (Y_MAX - Y_MIN)) * (W - L - R);
const y = (P) => T + ((P_MAX - P) / (P_MAX - P_MIN)) * (H - T - B);

function sampleP(fn) {
  const pts = [];
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const P = P_MIN + (i / n) * (P_MAX - P_MIN);
    const Y = fn(P);
    if (Number.isFinite(Y) && Y > Y_MIN && Y < Y_MAX) pts.push(`${x(Y).toFixed(1)},${y(P).toFixed(1)}`);
  }
  return pts.join(' ');
}
function sampleY(fn) {
  const pts = [];
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const Y = Y_MIN + (i / n) * (Y_MAX - Y_MIN);
    const P = fn(Y);
    if (Number.isFinite(P) && P > P_MIN && P < P_MAX) pts.push(`${x(Y).toFixed(1)},${y(P).toFixed(1)}`);
  }
  return pts.join(' ');
}

function Poly({ pts, color, dashed, width = 2.5 }) {
  if (!pts) return null;
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={dashed ? 1.5 : width}
    strokeDasharray={dashed ? '5 5' : undefined} opacity={dashed ? 0.5 : 1} />;
}

export default function OGDGChart({ params, solve }) {
  const ghost = ogdgSolve({ ...OGDG_DEFAULTS });
  const ghostPhi = 0.05 + 1.2 * (1 - OGDG_DEFAULTS.rigidity / 100);
  const ghostSRAS = (Y) => 1 * (1 + (ghostPhi * (Y - 2000)) / 2000);
  const ghostOG = (P) => (5 * 650 + (5 * 50 * 500) / (100 * P)) / (1 + (5 * 50 * 0.5) / 100);

  const ticksP = [0.8, 1.0, 1.2, 1.4, 1.6, 1.8];
  const ticksY = [1400, 1700, 2000, 2300, 2600];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="ogdg-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {ticksP.map((P) => (
        <g key={P}>
          <line x1={L} y1={y(P)} x2={W - R} y2={y(P)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(P) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{P.toFixed(1)}</text>
        </g>
      ))}
      {ticksY.map((Y) => (
        <g key={Y}>
          <line x1={x(Y)} y1={T} x2={x(Y)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(Y)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{Y}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Production Y</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Niveau des prix P</text>

      <g clipPath="url(#ogdg-clip)">
        <Poly pts={sampleP(ghostOG)} color="#475569" dashed />
        <Poly pts={sampleY(ghostSRAS)} color="#475569" dashed />
        <line x1={x(2000)} y1={T} x2={x(2000)} y2={H - B} stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <Poly pts={sampleP(solve.adY)} color="#38bdf8" />
        <Poly pts={sampleY(solve.srasP)} color="#f87171" />
        <line x1={x(solve.Ystar)} y1={T} x2={x(solve.Ystar)} y2={H - B} stroke="#f87171" strokeWidth="2.5" />
        <text x={x(solve.Ystar) + 5} y={T + 14} fill="#f87171" fontSize="12" fontWeight="700">OG LP (Y*)</text>
        <text x={x(2420)} y={y(solve.srasP(2420)) + 18} fill="#f87171" fontSize="13" fontWeight="700">DG CT</text>
        <text x={x(solve.adY(1.05)) - 44} y={y(1.05)} fill="#38bdf8" fontSize="13" fontWeight="700">OG</text>

        <circle cx={x(2000)} cy={y(1)} r="5" fill="#64748b" opacity="0.5" />
        <circle cx={x(solve.Ystar)} cy={y(solve.P_LT)} r="5" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="3 2" />
        <text x={x(solve.Ystar) + 8} y={y(solve.P_LT) - 6} fill="#34d399" fontSize="11" fontWeight="600">éq. moyen terme</text>
        <circle cx={x(solve.eq.Y)} cy={y(solve.eq.P)} r="6" fill="#f8fafc" />
        <text x={x(solve.eq.Y) + 9} y={y(solve.eq.P) + 14} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`éq. (${Math.round(solve.eq.Y)} ; ${solve.eq.P.toFixed(2)})`}
        </text>
      </g>
    </svg>
  );
}
